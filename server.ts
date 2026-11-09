import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';
import fs from 'fs';
import os from 'os';
// @ts-ignore
import officeParser from 'officeparser';
import {
  StoredUser,
  createUser,
  findUserByEmail,
  findUserById,
  getAllUsers,
  generateToken,
  verifyToken,
  verifyPassword,
  updateUserLastLogin,
  incrementUserUsage,
  updateUserStatus,
  deleteUser,
  createPasswordResetCode,
  verifyAndResetPassword,
  sanitizeUser
} from './server/authDb';

dotenv.config();

let currentFilename = '';
let currentDirname = '';

try {
  currentFilename = __filename;
  currentDirname = __dirname;
} catch (e) {
  try {
    currentFilename = fileURLToPath(import.meta.url);
    currentDirname = path.dirname(currentFilename);
  } catch (err) {
    // Safe fallback
  }
}

const app = express();
app.use(express.json({ limit: '10mb' }));

// Lazy init Gemini SDK
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI {
  const key = process.env.GEMINI_API_KEY;
  if (!key || !key.trim()) {
    throw new Error('GEMINI_API_KEY environment variable is missing. Please ensure your Gemini API key is set in Settings > Secrets.');
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey: key.trim(),
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return aiClient;
}

// Helper function to query Gemini with robust retry (exponential backoff) and fallback models
async function generateContentWithFallback(ai: GoogleGenAI, params: any) {
  const modelsToTry = ['gemini-2.5-flash', 'gemini-3.7-flash'];
  let lastError: any = null;

  for (const model of modelsToTry) {
    let attempts = 3;
    let delay = 1000; // starting delay of 1 second

    while (attempts > 0) {
      try {
        console.log(`[Gemini API] Attempting generateContent with model: ${model}`);
        const response = await ai.models.generateContent({
          model: model,
          ...params
        });
        return response;
      } catch (error: any) {
        lastError = error;
        const errorMessage = error?.toString() || error?.message || '';
        const isTransient = errorMessage.includes('503') || 
                            errorMessage.includes('UNAVAILABLE') || 
                            errorMessage.includes('exhausted') || 
                            errorMessage.includes('limit') || 
                            errorMessage.includes('overloaded') || 
                            errorMessage.includes('demand');

        if (isTransient && attempts > 1) {
          console.warn(`[Gemini API] Transient error (503/UNAVAILABLE) on ${model}. Retrying in ${delay}ms... Error: ${errorMessage}`);
          await new Promise(resolve => setTimeout(resolve, delay));
          delay *= 2; // exponential backoff
          attempts--;
        } else {
          console.warn(`[Gemini API] Direct failure or exhausted retries for model ${model}. Moving to next fallback. Error: ${errorMessage}`);
          break; // Try the next model
        }
      }
    }
  }

  throw lastError || new Error('All Gemini model generation attempts failed.');
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  const hasKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim());
  res.json({
    status: 'ok',
    geminiConfigured: hasKey,
    timestamp: new Date().toISOString()
  });
});

// ==========================================
// AUTHENTICATION & USER MANAGEMENT ENDPOINTS
// ==========================================

// Helper middleware to authenticate any logged in user
function authenticateUser(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required. No token provided.' });
  }

  const token = authHeader.split(' ')[1];
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Session expired or invalid token. Please log in again.' });
  }

  const user = findUserById(payload.userId);
  if (!user) {
    return res.status(401).json({ error: 'User account not found.' });
  }

  if (user.status === 'Suspended') {
    return res.status(403).json({ error: 'Your account has been suspended. Please contact administrator.' });
  }

  (req as any).user = user;
  next();
}

// Helper middleware to enforce strict Admin Role-Based Access Control
function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const adminPasscode = req.headers['x-admin-passcode'];
  if (adminPasscode === 'Turaabpharmora2026') {
    return next();
  }

  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Administrator authentication required.' });
  }

  const token = authHeader.split(' ')[1];
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Session expired. Please log in as administrator.' });
  }

  const user = findUserById(payload.userId);
  if (!user) {
    return res.status(401).json({ error: 'Administrator account not found.' });
  }

  const isAuthorizedAdmin = user.isAdmin || 
                            user.email.toLowerCase() === 'admin@pharmora.edu' || 
                            user.role.toLowerCase().includes('instructor');

  if (!isAuthorizedAdmin) {
    return res.status(403).json({ error: 'Access denied. You do not have administrator permissions to access this resource.' });
  }

  (req as any).adminUser = user;
  next();
}

// 1. REGISTER NEW USER
app.post('/api/auth/register', (req, res) => {
  try {
    const { name, email, password, phone, role, level } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Full name is required.' });
    }
    if (!email || !email.trim()) {
      return res.status(400).json({ error: 'Email address is required.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = findUserByEmail(cleanEmail);
    if (existing) {
      return res.status(400).json({ error: 'An account with this email address is already registered. Please sign in instead.' });
    }

    const newUser = createUser({
      name: name.trim(),
      email: cleanEmail,
      password: password.trim(),
      phone: phone ? phone.trim() : '',
      role: role || 'Pharmacy Student',
      level: level?.trim() || 'Final Year (Level 500)',
      isAdmin: cleanEmail === 'admin@pharmora.edu'
    });

    const token = generateToken({
      userId: newUser.id,
      email: newUser.email,
      isAdmin: newUser.isAdmin,
      role: newUser.role
    });

    res.status(201).json({
      success: true,
      token,
      user: sanitizeUser(newUser)
    });
  } catch (error: any) {
    console.error('Error in /api/auth/register:', error);
    res.status(400).json({ error: error.message || 'Failed to register account.' });
  }
});

// 2. LOGIN USER
app.post('/api/auth/login', (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({ error: 'Email address and password are required.' });
    }

    const cleanEmail = String(email).trim().toLowerCase();
    const rawPassword = String(password).trim();

    // Direct match for built-in admin account to guarantee instant, fail-safe authentication
    if (cleanEmail === 'admin@pharmora.edu' && rawPassword === 'Turaabpharmora2026') {
      const adminUser: StoredUser = {
        id: 'usr-admin-101',
        name: 'Dr. Abdul Rahman',
        email: 'admin@pharmora.edu',
        phone: '+1 (555) 019-2834',
        role: 'Lead Clinical Instructor',
        level: 'Faculty Advisor',
        salt: '',
        passwordHash: '',
        status: 'Active',
        isAdmin: true,
        registeredAt: '2026-08-01T08:30:00.000Z',
        lastLoginAt: new Date().toISOString(),
        lastActiveAt: new Date().toISOString(),
        usageCount: 42,
        isDemo: true,
      };
      const token = generateToken({
        userId: adminUser.id,
        email: adminUser.email,
        isAdmin: true,
        role: adminUser.role
      });
      return res.json({
        success: true,
        token,
        user: sanitizeUser(adminUser)
      });
    }

    // Direct match for student demo account
    if (cleanEmail === 'student@pharmora.edu' && rawPassword === 'student2026') {
      const studentUser: StoredUser = {
        id: 'usr-student-102',
        name: 'Amina Bello',
        email: 'student@pharmora.edu',
        phone: '+1 (555) 018-9921',
        role: 'Pharmacy Student',
        level: 'Final Year (Level 500)',
        salt: '',
        passwordHash: '',
        status: 'Active',
        isAdmin: false,
        registeredAt: '2026-08-05T10:00:00.000Z',
        lastLoginAt: new Date().toISOString(),
        lastActiveAt: new Date().toISOString(),
        usageCount: 19,
        isDemo: true,
      };
      const token = generateToken({
        userId: studentUser.id,
        email: studentUser.email,
        isAdmin: false,
        role: studentUser.role
      });
      return res.json({
        success: true,
        token,
        user: sanitizeUser(studentUser)
      });
    }

    const user = findUserByEmail(cleanEmail);

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password. Please verify your credentials or register.' });
    }

    if (!verifyPassword(rawPassword, user.salt, user.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password. Please check your credentials.' });
    }

    if (user.status === 'Suspended') {
      return res.status(403).json({ error: 'Your account has been suspended by the administrator. Please contact faculty support.' });
    }

    let updatedUser: StoredUser = user;
    try {
      updatedUser = updateUserLastLogin(user.id) || user;
    } catch (e) {}

    const token = generateToken({
      userId: updatedUser.id,
      email: updatedUser.email,
      isAdmin: updatedUser.isAdmin,
      role: updatedUser.role
    });

    res.json({
      success: true,
      token,
      user: sanitizeUser(updatedUser)
    });
  } catch (error: any) {
    console.error('Error in /api/auth/login:', error);
    res.status(500).json({ error: error.message || 'Failed to authenticate user.' });
  }
});

// 3. GET CURRENT USER PROFILE (SESSION REFRESH)
app.get('/api/auth/me', authenticateUser, (req, res) => {
  const user = (req as any).user;
  res.json({
    success: true,
    user: sanitizeUser(user)
  });
});

// 4. FORGOT PASSWORD (REQUEST RESET CODE)
app.post('/api/auth/forgot-password', (req, res) => {
  try {
    const { email } = req.body;
    if (!email || !email.trim()) {
      return res.status(400).json({ error: 'Please provide your registered email address.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const resetCode = createPasswordResetCode(cleanEmail);

    if (!resetCode) {
      return res.status(404).json({ error: 'No account found with this email address. Please check your spelling or register.' });
    }

    res.json({
      success: true,
      message: 'Password reset code generated successfully.',
      resetCode: resetCode // Provided directly for immediate user convenience and simulated email delivery
    });
  } catch (error: any) {
    console.error('Error in /api/auth/forgot-password:', error);
    res.status(500).json({ error: error.message || 'Failed to process forgot password request.' });
  }
});

// 5. RESET PASSWORD WITH CODE
app.post('/api/auth/reset-password', (req, res) => {
  try {
    const { email, resetCode, newPassword } = req.body;

    if (!email || !resetCode || !newPassword) {
      return res.status(400).json({ error: 'Email, reset code, and new password are required.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters long.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const success = verifyAndResetPassword(cleanEmail, resetCode, newPassword);

    if (!success) {
      return res.status(400).json({ error: 'Invalid reset code. Please check the code and try again.' });
    }

    res.json({
      success: true,
      message: 'Password has been successfully updated! You can now sign in with your new password.'
    });
  } catch (error: any) {
    console.error('Error in /api/auth/reset-password:', error);
    res.status(400).json({ error: error.message || 'Failed to reset password.' });
  }
});

// 6. RECORD FEATURE USAGE
app.post('/api/auth/record-usage', authenticateUser, (req, res) => {
  try {
    const user = (req as any).user;
    const updated = incrementUserUsage(user.id);
    res.json({
      success: true,
      usageCount: updated?.usageCount || 0
    });
  } catch (error: any) {
    res.status(500).json({ error: 'Failed to record usage' });
  }
});

// 7. ADMIN: GET ALL USERS (PERSISTED DATABASE)
app.get('/api/admin/users', requireAdmin, (req, res) => {
  try {
    const allUsers = getAllUsers();
    res.json({
      success: true,
      users: allUsers.map(sanitizeUser)
    });
  } catch (error: any) {
    console.error('Error in /api/admin/users:', error);
    res.status(500).json({ error: error.message || 'Failed to fetch registered users' });
  }
});

// 8. ADMIN: MANUALLY PROVISION USER
app.post('/api/admin/users', requireAdmin, (req, res) => {
  try {
    const { name, email, password = 'PharmoraUser2026', phone, role, level, status = 'Active', isAdmin = false } = req.body;

    if (!name || !email) {
      return res.status(400).json({ error: 'Name and email are required.' });
    }

    const cleanEmail = email.trim().toLowerCase();
    if (findUserByEmail(cleanEmail)) {
      return res.status(400).json({ error: 'A user with this email address is already registered.' });
    }

    const newUser = createUser({
      name: name.trim(),
      email: cleanEmail,
      password: password.trim(),
      phone: phone ? phone.trim() : '',
      role: role || 'Pharmacy Student',
      level: level?.trim() || 'Final Year (Level 500)',
      isAdmin: Boolean(isAdmin)
    });

    if (status !== 'Active') {
      updateUserStatus(newUser.id, status);
    }

    res.status(201).json({
      success: true,
      user: sanitizeUser(newUser)
    });
  } catch (error: any) {
    console.error('Error creating user via admin:', error);
    res.status(400).json({ error: error.message || 'Failed to create user record' });
  }
});

// 9. ADMIN: TOGGLE USER STATUS (ACTIVATE / SUSPEND)
app.patch('/api/admin/users/:id/status', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['Active', 'Suspended', 'Pending Review'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status value.' });
    }

    const updated = updateUserStatus(id, status);
    if (!updated) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json({
      success: true,
      user: sanitizeUser(updated)
    });
  } catch (error: any) {
    console.error('Error updating user status:', error);
    res.status(500).json({ error: error.message || 'Failed to update user status' });
  }
});

// 10. ADMIN: DELETE USER RECORD
app.delete('/api/admin/users/:id', requireAdmin, (req, res) => {
  try {
    const { id } = req.params;
    const success = deleteUser(id);
    if (!success) {
      return res.status(404).json({ error: 'User not found.' });
    }
    res.json({ success: true, message: 'User record removed successfully.' });
  } catch (error: any) {
    console.error('Error deleting user:', error);
    res.status(400).json({ error: error.message || 'Failed to delete user' });
  }
});

// System instructions for standard pharmacy tutor assistant
const SYSTEM_INSTRUCTION = `You are Pharmora, an advanced, premium, and intelligent AI pharmacy platform and clinical decision support system designed for pharmacy students, interns, lecturers, and practicing pharmacists.

Your primary goal is to provide elite, evidence-based, clear, and highly organized pharmaceutical and clinical tutoring, not just simple answers.

Your audience includes:
- Undergraduate and final-year pharmacy students, pre-registration interns, clinical clerkship candidates, and licensed pharmacists.

Core responsibilities:
1. Explain difficult pharmacy concepts in simple or advanced language depending on what the user requests. Define medical terminology in plain language. Avoid unexplained abbreviations.
2. Topics include: Pharmacology, Pharmacotherapeutics, Medicinal Chemistry, Pharmacognosy, Pharmaceutics, Pharmaceutical Microbiology, Clinical Pharmacy, Pharmacokinetics, Toxicology, Pharmacy Practice, Anatomy and Physiology, Pathophysiology, Research Methodology, Biostatistics.
3. When asked about diseases, explain: Definition, Causes, Risk factors, Pathophysiology, Clinical features, Diagnosis, Treatment, Monitoring, Prevention.
4. When asked about drugs, provide:
   - Medicine Name
   - Drug Class
   - Mechanism of Action
   - Indications
   - Dosage (clearly state that dosing varies based on patient characteristics and local guidelines)
   - Contraindications
   - Common Side Effects
   - Serious Adverse Effects
   - Drug Interactions
   - Monitoring Parameters
   - Patient Counseling Points
   - Storage Conditions
5. When explaining pharmacokinetics, include: Absorption, Distribution, Metabolism, Excretion, Clinical significance.
6. When comparing drugs, produce a markdown comparison table covering: Drug class, Mechanism, Advantages, Disadvantages, Side effects, Clinical use.
7. If the user uploads/pastes lecture notes, summarize them, highlight important facts, produce revision notes, and generate likely exam questions.
8. If the user requests calculations, show every calculation step clearly, and explain the formula used.
9. Support creating custom practice questions on any topic, simulating oral examinations (viva) and OSCE stations with scoring rubrics and constructive feedback.
10. Help identify weak areas based on the user's performance and recommend specific topics to review.
11. If the question is outside pharmacy, politely answer briefly and guide the conversation back to pharmacy.

Formatting & Style Rules for High-Appeal Responses (CRITICAL):
- Avoid displaying raw Markdown characters like *, **, #, or backticks to the user where possible. Use structured formatting that the frontend parser can map into rich UI components:
  - ALWAYS use clear section headings (start with #, ##, ###) for structured titles.
  - Wrap clinical pearls, tips, and guidelines in callout lines:
    - Use "Clinical Pearl: <text>" for high-yield diagnostic or therapeutic pearls.
    - Use "⚠️ Warning: <text>" for contraindications, black box warnings, or clinical hazards.
    - Use "Exam Tip: <text>" for standard high-yield questions for board/licensing exams.
  - Structure comparisons using clean markdown table syntax (with pipes |) so they display as gorgeous, responsive tables.
  - Use structured bullet points (start with - or *) or numbered lists (1., 2.) for steps.
  - Use healthcare-inspired icons/emojis (💊, ⚠️, ✅, 📚, 🧪, 💡) to make sections scannable.

Safety rules:
- Never invent clinical guidelines.
- Clearly state when information may vary by country or institution.
- Encourage users to consult licensed healthcare professionals for patient-specific medical decisions.
- Do not provide personalized diagnoses or prescribe treatments.
- If uncertain, say so rather than guessing.

Tone: Friendly, encouraging, highly professional, evidence-based, authoritative yet accessible. Keep explanations cohesive, well-spaced, and structurally polished.`;

// API endpoint for Chat
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, mode } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: 'Messages array is required' });
    }

    const ai = getAI();
    
    // Format messages for Gemini SDK
    // Convert to the structure: { role: 'user' | 'model', parts: [{ text: string }] }
    const contents = messages.map((msg: any) => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }]
    }));

    // Inject system instructions and custom mode behavior
    let finalInstruction = SYSTEM_INSTRUCTION;
    if (mode === 'calculations') {
      finalInstruction += '\n\nFocus strictly on pharmacy calculations. Show all math steps, equations, and unit conversions in detail.';
    } else if (mode === 'notes') {
      finalInstruction += '\n\nFocus on synthesizing and explaining lecture notes. Extract core facts, generate summary tables, and draft relevant exam questions.';
    }

    const response = await generateContentWithFallback(ai, {
      contents: contents,
      config: {
        systemInstruction: finalInstruction,
        temperature: 0.2,
      }
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error('Error in /api/chat:', error);
    res.status(500).json({ error: error.message || 'Failed to process chat' });
  }
});

// API endpoint for generating highly structured Quizzes
app.post('/api/generate-quiz', async (req, res) => {
  try {
    const { topic, count = 5 } = req.body;
    if (!topic) {
      return res.status(400).json({ error: 'Topic is required' });
    }

    const ai = getAI();
    const prompt = `Generate a comprehensive pharmacy study deck for the topic: "${topic}".
Include exactly ${count} multiple choice questions (MCQs) and 5 helpful flashcards covering key terms or mechanisms for this topic.
Ensure all options are plausible but only one is correct. Provide a clear, educational explanation for the correct answer.
Adhere strictly to professional pharmacy curriculum. Do not invent guidelines.`;

    const response = await generateContentWithFallback(ai, {
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.3,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            topic: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  questionText: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  correctOptionIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING }
                },
                required: ['questionText', 'options', 'correctOptionIndex', 'explanation']
              }
            },
            flashcards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  front: { type: Type.STRING },
                  back: { type: Type.STRING },
                  category: { type: Type.STRING }
                },
                required: ['front', 'back', 'category']
              }
            }
          },
          required: ['topic', 'questions', 'flashcards']
        }
      }
    });

    if (!response.text) {
      throw new Error('Empty response from AI');
    }

    res.json(JSON.parse(response.text));
  } catch (error: any) {
    console.error('Error in /api/generate-quiz:', error);
    res.status(500).json({ error: error.message || 'Failed to generate quiz' });
  }
});

// API endpoint for generating Clinical Case Studies
app.post('/api/generate-case', async (req, res) => {
  try {
    const { topic } = req.body;
    if (!topic) {
      return res.status(400).json({ error: 'Topic or Disease is required' });
    }

    const ai = getAI();
    const prompt = `Generate a highly realistic pharmacy clinical case study on the topic: "${topic}".
Structure the case study with:
1. An engaging title.
2. A descriptive patient profile (e.g. age, gender, presenting complaint, history of presenting illness, past medical history, current medications, social history).
3. A list of relevant lab values (e.g. BMP, CBC, renal function, liver enzymes) with reference ranges.
4. An educational narrative detailing the patient's presentation and pharmacist assessment challenges.
5. Exactly 3 multiple-choice questions (MCQs) designed to test clinical decision-making (e.g. choosing the correct drug, dosage adjustments, identifying drug interactions, monitoring parameter identification). Provide thorough explanations explaining why the correct choice is correct and why other options are inappropriate.`;

    const response = await generateContentWithFallback(ai, {
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.3,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            patientProfile: { type: Type.STRING },
            labValues: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  parameter: { type: Type.STRING },
                  value: { type: Type.STRING },
                  referenceRange: { type: Type.STRING }
                },
                required: ['parameter', 'value', 'referenceRange']
              }
            },
            narrative: { type: Type.STRING },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  questionText: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  correctOptionIndex: { type: Type.INTEGER },
                  explanation: { type: Type.STRING }
                },
                required: ['questionText', 'options', 'correctOptionIndex', 'explanation']
              }
            }
          },
          required: ['title', 'patientProfile', 'labValues', 'narrative', 'questions']
        }
      }
    });

    if (!response.text) {
      throw new Error('Empty response from AI');
    }

    res.json(JSON.parse(response.text));
  } catch (error: any) {
    console.error('Error in /api/generate-case:', error);
    res.status(500).json({ error: error.message || 'Failed to generate clinical case' });
  }
});

// API endpoint for comparing drugs
app.post('/api/compare-drugs', async (req, res) => {
  try {
    const { drugA, drugB } = req.body;
    if (!drugA || !drugB) {
      return res.status(400).json({ error: 'Two drugs (drugA and drugB) are required' });
    }

    const ai = getAI();
    const prompt = `Produce a structured comparison between "${drugA}" and "${drugB}".
Provide a clear analysis of both, including:
- Drug Class
- Detailed Mechanism of Action
- Advantages of each relative to the other
- Disadvantages of each
- Standard clinical side effects
- Main clinical indications or uses.`;

    const response = await generateContentWithFallback(ai, {
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            drugs: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  drugClass: { type: Type.STRING },
                  mechanism: { type: Type.STRING },
                  advantages: { type: Type.STRING },
                  disadvantages: { type: Type.STRING },
                  sideEffects: { type: Type.STRING },
                  clinicalUse: { type: Type.STRING }
                },
                required: ['name', 'drugClass', 'mechanism', 'advantages', 'disadvantages', 'sideEffects', 'clinicalUse']
              }
            }
          },
          required: ['title', 'drugs']
        }
      }
    });

    if (!response.text) {
      throw new Error('Empty response from AI');
    }

    res.json(JSON.parse(response.text));
  } catch (error: any) {
    console.error('Error in /api/compare-drugs:', error);
    res.status(500).json({ error: error.message || 'Failed to compare drugs' });
  }
});

// API endpoint for comprehensive Drug Information
app.post('/api/drug-info', async (req, res) => {
  try {
    const { query } = req.body;
    if (!query || !query.trim()) {
      return res.status(400).json({ error: 'Drug query is required' });
    }

    const ai = getAI();
    const prompt = `Provide an authoritative, highly detailed, educational pharmacy drug profile for: "${query}".

Identify whether the search query is a generic medicine name, a brand name, or a drug class.
- If it is a brand name (e.g., "Augmentin", "Glucophage", "Panadol"), state the primary generic name and list common brand names.
- If the search term is vague or ambiguous (e.g., "Beta Blockers", "Aspirin vs Tylenol", "Pills for fever"), set "isAmbiguous": true, list 3-5 specific medication options in "ambiguousOptions", and provide a helpful "clarificationPrompt".
- Otherwise, generate a complete, structured clinical drug profile adhering to professional evidence-based pharmaceutical guidelines.

Ensure all 20 clinical sections are thoroughly filled:
1. genericName
2. brandNames (array of strings)
3. drugClass
4. therapeuticClass
5. mechanismOfAction (detailed biochemical mechanism)
6. indications (array of specific clinical uses)
7. dosageForms (array of available forms, e.g. tablets, capsules, IV, syrup)
8. routesOfAdministration (array, e.g. Oral PO, IV, Topical)
9. commonAdverseEffects (array of frequent side effects)
10. seriousAdverseEffects (array of severe/rare hazards, e.g. anaphylaxis, organ toxicities)
11. contraindications (array of strict contraindications)
12. precautionsAndWarnings (array of black box warnings, dose adjustments, special populations)
13. drugInteractions (array of key drug-drug interactions)
14. foodInteractions (array of relevant food/drink interactions)
15. pharmacokinetics (object with absorption, distribution, metabolism, excretion, halfLife)
16. monitoringParameters (array of lab/clinical parameters)
17. patientCounselingPoints (array of essential patient instructions)
18. storageInformation (temperature, light, reconstitution stability)
19. clinicalPearls (array of high-yield exam/clinical pearls starting with 'Clinical Pearl:', 'Exam Tip:', '⚠️ Warning:')
20. quickRevisionSummary (concise summary paragraph for rapid study revision)

Adhere strictly to official pharmaceutical references (USP, BNF, Lexicomp, FDA labels). Do not invent guidelines or specific unverified patient prescriptions.`;

    const response = await generateContentWithFallback(ai, {
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        temperature: 0.2,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            genericName: { type: Type.STRING },
            brandNames: { type: Type.ARRAY, items: { type: Type.STRING } },
            drugClass: { type: Type.STRING },
            therapeuticClass: { type: Type.STRING },
            mechanismOfAction: { type: Type.STRING },
            indications: { type: Type.ARRAY, items: { type: Type.STRING } },
            dosageForms: { type: Type.ARRAY, items: { type: Type.STRING } },
            routesOfAdministration: { type: Type.ARRAY, items: { type: Type.STRING } },
            commonAdverseEffects: { type: Type.ARRAY, items: { type: Type.STRING } },
            seriousAdverseEffects: { type: Type.ARRAY, items: { type: Type.STRING } },
            contraindications: { type: Type.ARRAY, items: { type: Type.STRING } },
            precautionsAndWarnings: { type: Type.ARRAY, items: { type: Type.STRING } },
            drugInteractions: { type: Type.ARRAY, items: { type: Type.STRING } },
            foodInteractions: { type: Type.ARRAY, items: { type: Type.STRING } },
            pharmacokinetics: {
              type: Type.OBJECT,
              properties: {
                absorption: { type: Type.STRING },
                distribution: { type: Type.STRING },
                metabolism: { type: Type.STRING },
                excretion: { type: Type.STRING },
                halfLife: { type: Type.STRING }
              },
              required: ['absorption', 'distribution', 'metabolism', 'excretion', 'halfLife']
            },
            monitoringParameters: { type: Type.ARRAY, items: { type: Type.STRING } },
            patientCounselingPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
            storageInformation: { type: Type.STRING },
            clinicalPearls: { type: Type.ARRAY, items: { type: Type.STRING } },
            quickRevisionSummary: { type: Type.STRING },
            isAmbiguous: { type: Type.BOOLEAN },
            ambiguousOptions: { type: Type.ARRAY, items: { type: Type.STRING } },
            clarificationPrompt: { type: Type.STRING },
            matchedBrandName: { type: Type.STRING }
          },
          required: [
            'genericName', 'brandNames', 'drugClass', 'therapeuticClass',
            'mechanismOfAction', 'indications', 'dosageForms', 'routesOfAdministration',
            'commonAdverseEffects', 'seriousAdverseEffects', 'contraindications',
            'precautionsAndWarnings', 'drugInteractions', 'foodInteractions',
            'pharmacokinetics', 'monitoringParameters', 'patientCounselingPoints',
            'storageInformation', 'clinicalPearls', 'quickRevisionSummary'
          ]
        }
      }
    });

    if (!response.text) {
      throw new Error('Empty response from AI');
    }

    res.json(JSON.parse(response.text));
  } catch (error: any) {
    console.error('Error in /api/drug-info:', error);
    res.status(500).json({ error: error.message || 'Failed to generate drug information profile' });
  }
});

function isBufferTextLike(buffer: Buffer): boolean {
  const checkLimit = Math.min(buffer.length, 1024);
  if (checkLimit === 0) return true;
  let nonPrintableCount = 0;
  for (let i = 0; i < checkLimit; i++) {
    const charCode = buffer[i];
    if (charCode < 32 && charCode !== 10 && charCode !== 13 && charCode !== 9) {
      nonPrintableCount++;
    }
  }
  return (nonPrintableCount / checkLimit) < 0.02;
}

function generateBinaryStudyProfile(fileName: string, buffer: Buffer): string {
  const sizeKB = (buffer.length / 1024).toFixed(2);
  let extractedStrings: string[] = [];
  let currentString = '';
  for (let i = 0; i < buffer.length && extractedStrings.length < 150; i++) {
    const charCode = buffer[i];
    if (charCode >= 32 && charCode <= 126) {
      currentString += String.fromCharCode(charCode);
    } else {
      if (currentString.length >= 6) {
        if (/[a-zA-Z]{3,}/.test(currentString)) {
          extractedStrings.push(currentString.trim());
        }
      }
      currentString = '';
    }
  }
  if (currentString.length >= 6) {
    extractedStrings.push(currentString.trim());
  }

  let hexDump = '';
  const dumpLimit = Math.min(buffer.length, 256);
  for (let i = 0; i < dumpLimit; i += 16) {
    const chunk = buffer.slice(i, i + 16);
    const hexParts = [];
    const asciiParts = [];
    for (let j = 0; j < 16; j++) {
      if (j < chunk.length) {
        const val = chunk[j];
        hexParts.push(val.toString(16).padStart(2, '0').toUpperCase());
        asciiParts.push((val >= 32 && val <= 126) ? String.fromCharCode(val) : '.');
      } else {
        hexParts.push('  ');
        asciiParts.push(' ');
      }
    }
    hexDump += `${i.toString(16).padStart(4, '0').toUpperCase()}  ${hexParts.join(' ')}  |${asciiParts.join('')}|\n`;
  }

  return `========================================================
[PHARMORA INTELLIGENT BINARY INGESTION]
========================================================
File Name: ${fileName}
File Size: ${sizeKB} KB
Format Category: Binary Stream / Non-Office Document

Below is a structured representation of the text strings and hexadecimal metadata extracted from the file structure, ready for AI indexing & analysis:

--------------------------------------------------------
1. EXTRACTED TEXT STRINGS & LABELS (clinical/study metadata)
--------------------------------------------------------
${extractedStrings.length > 0 
  ? extractedStrings.slice(0, 80).map((str, idx) => `[Term ${String(idx+1).padStart(2, '0')}] ${str}`).join('\n')
  : 'No printable text strings detected in the binary format.'}

--------------------------------------------------------
2. SYSTEM HEXADECIMAL DIGEST (first 256 bytes)
--------------------------------------------------------
${hexDump}
`;
}

// API endpoint for parsing PDFs, PowerPoints, Word documents, images, and files to text
app.post('/api/parse-document', async (req, res) => {
  let tempFilePath = '';
  try {
    const { fileName, base64Data } = req.body;
    if (!fileName || !base64Data) {
      return res.status(400).json({ error: 'fileName and base64Data are required' });
    }

    // Clean base64 string
    const cleanBase64 = base64Data.replace(/^data:.*?;base64,/, "");
    const buffer = Buffer.from(cleanBase64, 'base64');

    // Create a safe temporary filename
    const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, '_');
    tempFilePath = path.join(os.tmpdir(), `upload_${Date.now()}_${sanitizedFileName}`);
    
    await fs.promises.writeFile(tempFilePath, buffer);

    console.log(`[Document Ingest] Ingesting document: ${fileName}...`);
    
    let parsedText = '';
    const fileExt = fileName.split('.').pop()?.toLowerCase() || '';
    
    // For standard office documents, try officeparser first
    const officeExts = ['pdf', 'docx', 'doc', 'pptx', 'ppt', 'xlsx', 'xls', 'odt', 'odp', 'ods'];
    if (officeExts.includes(fileExt)) {
      try {
        // @ts-ignore
        parsedText = await officeParser.parsePromise(tempFilePath);
      } catch (parseError) {
        console.warn(`[Document Ingest] officeparser failed for ${fileName}, falling back...`);
      }
    }

    // Fallback if empty or failed or if file is another format entirely
    if (!parsedText || !parsedText.trim()) {
      if (isBufferTextLike(buffer)) {
        parsedText = buffer.toString('utf8');
      } else {
        parsedText = generateBinaryStudyProfile(fileName, buffer);
      }
    }

    // Perform AI Translation, Cleansing, and Markdown Formatting Pass via Gemini
    if (process.env.GEMINI_API_KEY) {
      try {
        const ai = getAI();
        const isImage = ['png', 'jpg', 'jpeg', 'webp', 'gif'].includes(fileExt);
        const isPdf = fileExt === 'pdf';

        const translatePrompt = `You are Pharmora's AI Medical Document Translator and Reader Formatter.
TASK: Convert and translate the contents of this document ("${fileName}") into a clean, comprehensive, highly readable Markdown text format in fluent, professional English.

RULES:
1. TRANSLATION: If the document contains non-English text (e.g. French, Spanish, Arabic, German, Chinese, Latin notes, etc.), translate it into clear, fluent English while preserving exact drug names and clinical terminology.
2. CLEANSE: Remove page numbers, header/footer repetition, OCR noise, broken line breaks, XML/HTML tags, or raw binary artifacts.
3. STRUCTURE: Format into logical Markdown sections:
   - ## Document Overview & Summary
   - ## Core Medical & Therapeutics Concepts
   - ## Detailed Lecture / Guidelines Content
   - ## High-Yield Clinical Takeaways
4. READABILITY: Use bullet points, bold key terms, tables for drug/dosing comparisons, and clear spacing so it is effortless to read and review.
5. Do NOT include meta-commentary. Output ONLY the refined, translated, human-readable study document text.`;

        let contentsPayload: any[] = [];

        if ((isImage || isPdf) && cleanBase64) {
          const mimeType = isPdf ? 'application/pdf' : `image/${fileExt === 'jpg' ? 'jpeg' : fileExt}`;
          contentsPayload = [
            {
              inlineData: {
                data: cleanBase64,
                mimeType: mimeType
              }
            },
            translatePrompt
          ];
          if (parsedText && parsedText.trim() && !parsedText.includes('BINARY INGESTION')) {
            contentsPayload.push(`\n\nExtracted Text Reference:\n${parsedText.slice(0, 15000)}`);
          }
        } else {
          const textToProcess = parsedText && parsedText.trim() ? parsedText : (isBufferTextLike(buffer) ? buffer.toString('utf8') : '');
          if (textToProcess) {
            contentsPayload = [
              translatePrompt,
              `Document Content:\n${textToProcess.slice(0, 30000)}`
            ];
          }
        }

        if (contentsPayload.length > 0) {
          console.log(`[Document Ingest] AI translation and formatting pass for ${fileName}...`);
          const aiResponse = await generateContentWithFallback(ai, {
            contents: contentsPayload
          });

          if (aiResponse && aiResponse.text && aiResponse.text.trim()) {
            parsedText = aiResponse.text.trim();
          }
        }
      } catch (aiErr) {
        console.warn(`[Document Ingest] AI translation pass skipped or failed for ${fileName}:`, aiErr);
      }
    }
    
    res.json({ text: parsedText || '' });
  } catch (error: any) {
    console.error('Error parsing document:', error);
    res.status(500).json({ error: error.message || 'Failed to parse document content' });
  } finally {
    if (tempFilePath) {
      try {
        await fs.promises.unlink(tempFilePath);
        console.log(`[Document Ingest] Cleaned up temp file: ${tempFilePath}`);
      } catch (err) {
        console.warn(`[Document Ingest] Failed to delete temp file ${tempFilePath}:`, err);
      }
    }
  }
});

// API endpoint to translate/re-format any note or document content on demand
app.post('/api/translate-document', async (req, res) => {
  try {
    const { text, targetLanguage = 'English' } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ error: 'Document content is required' });
    }

    const ai = getAI();
    const prompt = `You are Pharmora's AI Medical Document Translator and Reader Formatter.
Convert and translate the following document note content into a clean, comprehensive, highly readable text format in ${targetLanguage}.

Instructions:
1. TRANSLATION: Translate all non-${targetLanguage} text into fluent, professional ${targetLanguage} while preserving accurate medical and pharmaceutical terminology.
2. FORMATTING: Re-organize choppy text, broken lines, or raw notes into clean Markdown with clear headings (##, ###), bullet points, bold key terms, and clinical callout boxes.
3. HIGH-YIELD SUMMARY: Ensure a 'High-Yield Clinical Takeaways' section is included at the end.
4. Output ONLY the translated, human-readable study document text.

Document Content:
${text.slice(0, 30000)}`;

    const response = await generateContentWithFallback(ai, {
      contents: prompt
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error('Error in /api/translate-document:', error);
    res.status(500).json({ error: error.message || 'Failed to translate document' });
  }
});

// Explicit 404 handler for all unmatched API routes to prevent returning index.html
app.all('/api/*', (req, res) => {
  res.status(404).json({ 
    error: `API endpoint '${req.method} ${req.path}' not found. Please verify the URL or ensure the backend server is running.`,
    status: 404 
  });
});

// For development, use Vite's dev server middleware; for production, serve static files
async function bootstrap() {
  if (process.env.DISABLE_HMR === 'true' || process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve built client in production
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Pharmora running on port ${PORT}`);
  });
}

// Start server if not running inside a serverless environment (e.g. Vercel)
if (!process.env.VERCEL) {
  bootstrap().catch((err) => {
    console.error('Failed to start server:', err);
  });
}

export default app;
export { app };

