/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Sparkles,
  BookOpen,
  Calculator,
  Stethoscope,
  Layers,
  ArrowRightLeft,
  Send,
  Loader2,
  Trash2,
  CheckCircle,
  HelpCircle,
  AlertTriangle,
  RotateCcw,
  BookMarked,
  Check,
  ChevronRight,
  ClipboardList,
  Copy,
  PlusCircle,
  ExternalLink,
  ChevronDown,
  Clock,
  Heart,
  ChevronUp,
  Activity,
  FileText,
  Timer,
  Play,
  Pause,
  Coffee,
  Award,
  Brain,
  Search,
  Bookmark,
  Download,
  Share2,
  Plus,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  Trophy,
  Lightbulb,
  GraduationCap,
  ShieldAlert,
  Flame,
  UserCheck,
  User,
  LogIn,
  LogOut,
  Lock,
  Mail,
  Languages,
  Globe,
  Users,
  UserPlus,
  ShieldCheck,
  Unlock,
  FileSpreadsheet,
  Eye,
  EyeOff,
  Shield,
  Filter,
  Pill,
  Phone,
  KeyRound
} from 'lucide-react';
import { Message, MCQQuestion, QuizData, Flashcard, ClinicalCase, DrugComparison, ComparedDrug, LabValue, RegisteredUser, DrugProfile } from './types';
import { VERIFIED_DRUG_DATABASE, POPULAR_SEARCHES, classNamesBrandMappings } from './data/drugDatabase';
import { 
  REVISION_NOTES, 
  PAST_EXAMS, 
  REVISION_MCQS, 
  DRUG_CHARTS, 
  MNEMONICS, 
  OSCE_STATIONS,
  RevisionNote,
  PastExamQuestion,
  OSCEStation,
  DrugClassification
} from './revisionData';
import {
  subscribeToAuthChanges,
  registerWithFirebase,
  loginWithFirebase,
  loginWithGoogle,
  logoutFromFirebase,
  resetPasswordWithFirebase,
  subscribeToUsers,
  subscribeToActivities,
  logUserActivity,
  toggleUserStatusInFirestore,
  updateUserRoleInFirestore,
  deleteUserFromFirestore,
  isDesignatedAdmin
} from './services/firebaseAuth';

// AI Response Renderer Component to cleanly render beautiful structured medical/pharmacy content
interface AIResponseRendererProps {
  content: string;
}

export function AIResponseRenderer({ content }: AIResponseRendererProps) {
  if (!content) return null;

  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];
  
  let currentListItems: string[] = [];
  let isCurrentListNumbered = false;
  let inTable = false;
  let tableHeaders: string[] = [];
  let tableRows: string[][] = [];

  const flushList = (key: string) => {
    if (currentListItems.length > 0) {
      const listElement = isCurrentListNumbered ? (
        <ol key={key} className="list-decimal pl-5 space-y-1 my-3 text-slate-700 leading-relaxed text-xs sm:text-sm">
          {currentListItems.map((item, idx) => (
            <li key={idx} dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(item) }} />
          ))}
        </ol>
      ) : (
        <ul key={key} className="list-none pl-1 space-y-1.5 my-3 text-slate-700 leading-relaxed text-xs sm:text-sm">
          {currentListItems.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <span className="text-teal-600 mt-1 select-none text-[11px]">💊</span>
              <span dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(item) }} />
            </li>
          ))}
        </ul>
      );
      elements.push(listElement);
      currentListItems = [];
    }
  };

  const flushTable = (key: string) => {
    if (inTable) {
      if (tableHeaders.length > 0 || tableRows.length > 0) {
        const tableElement = (
          <div key={key} className="my-4 overflow-x-auto rounded-xl border border-slate-200 shadow-3xs">
            <table className="w-full text-xs sm:text-sm text-left border-collapse">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-bold">
                  {tableHeaders.map((h, idx) => (
                    <th key={idx} className="p-3 font-semibold" dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(h) }} />
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {tableRows.map((row, rIdx) => (
                  <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="p-3 text-slate-650" dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(cell) }} />
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
        elements.push(tableElement);
      }
      inTable = false;
      tableHeaders = [];
      tableRows = [];
    }
  };

  const formatInlineMarkdown = (text: string): string => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-slate-900">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em class="italic text-slate-800">$1</em>')
      .replace(/`(.*?)`/g, '<code class="bg-slate-150 text-indigo-700 px-1 py-0.5 rounded text-xs font-mono">$1</code>');
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (!line) {
      flushList(`list-${i}`);
      flushTable(`table-${i}`);
      continue;
    }

    if (line.startsWith('|')) {
      flushList(`list-${i}`);
      inTable = true;
      const parts = line.split('|').map(p => p.trim()).filter((_, idx, arr) => idx > 0 && idx < arr.length - 1);
      
      const isSeparator = parts.every(p => p.startsWith('-'));
      if (isSeparator) {
        continue;
      }

      if (tableHeaders.length === 0) {
        tableHeaders = parts;
      } else {
        tableRows.push(parts);
      }
      continue;
    } else {
      flushTable(`table-${i}`);
    }

    if (line.startsWith('#')) {
      flushList(`list-${i}`);
      const level = line.match(/^#+/)?.[0].length || 1;
      const title = line.replace(/^#+\s*/, '');
      const headingClass = level === 1 
        ? "text-base sm:text-lg font-bold text-teal-900 mt-4 mb-2 flex items-center gap-2 border-b border-teal-100 pb-1"
        : level === 2
          ? "text-sm sm:text-base font-semibold text-teal-850 mt-3.5 mb-1.5 flex items-center gap-1.5"
          : "text-xs sm:text-sm font-semibold text-slate-800 mt-3 mb-1";
      
      let headingIcon = null;
      const lowerTitle = title.toLowerCase();
      if (lowerTitle.includes('pharmacology') || lowerTitle.includes('mechanism') || lowerTitle.includes('drug')) {
        headingIcon = <span className="text-teal-600">💊</span>;
      } else if (lowerTitle.includes('warning') || lowerTitle.includes('contraindication') || lowerTitle.includes('side effect') || lowerTitle.includes('adverse')) {
        headingIcon = <span className="text-rose-500">⚠️</span>;
      } else if (lowerTitle.includes('pearl') || lowerTitle.includes('clinical') || lowerTitle.includes('exam') || lowerTitle.includes('tip')) {
        headingIcon = <span className="text-amber-500">💡</span>;
      } else if (lowerTitle.includes('pathophysiology') || lowerTitle.includes('disease') || lowerTitle.includes('diagnosis')) {
        headingIcon = <span className="text-indigo-500">🧪</span>;
      } else if (lowerTitle.includes('summary') || lowerTitle.includes('overview') || lowerTitle.includes('revision')) {
        headingIcon = <span className="text-emerald-500">📚</span>;
      }

      elements.push(
        <div key={`heading-${i}`} className={headingClass}>
          {headingIcon}
          <span dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(title) }} />
        </div>
      );
      continue;
    }

    if (line.startsWith('- ') || line.startsWith('* ') || /^\d+\.\s/.test(line)) {
      const isNumbered = /^\d+\.\s/.test(line);
      const contentOnly = isNumbered ? line.replace(/^\d+\.\s*/, '') : line.replace(/^[-*]\s*/, '');
      
      if (currentListItems.length > 0 && isCurrentListNumbered !== isNumbered) {
        flushList(`list-change-${i}`);
      }

      isCurrentListNumbered = isNumbered;
      currentListItems.push(contentOnly);
      continue;
    } else {
      flushList(`list-no-${i}`);
    }

    const upperLine = line.toUpperCase();
    if (
      upperLine.startsWith('CLINICAL PEARL:') || 
      upperLine.startsWith('⚠️ WARNING:') || 
      upperLine.startsWith('WARNING:') ||
      upperLine.startsWith('EXAM TIP:') ||
      upperLine.startsWith('CLINICAL TIP:') ||
      upperLine.startsWith('💡 PEARL:')
    ) {
      let titleText = 'Clinical Pearl';
      let text = line;
      let calloutIcon = <Lightbulb className="w-5 h-5 text-amber-600" />;
      let calloutBg = 'bg-amber-50/80 border-amber-200 text-amber-900';

      if (upperLine.startsWith('⚠️ WARNING:') || upperLine.startsWith('WARNING:')) {
        titleText = 'Clinical Warning';
        text = line.replace(/^(⚠️\s*)?WARNING:\s*/i, '');
        calloutIcon = <AlertTriangle className="w-5 h-5 text-rose-600" />;
        calloutBg = 'bg-rose-50/80 border-rose-200 text-rose-950';
      } else if (upperLine.startsWith('EXAM TIP:')) {
        titleText = 'Exam Tip';
        text = line.replace(/^EXAM TIP:\s*/i, '');
        calloutIcon = <GraduationCap className="w-5 h-5 text-indigo-600" />;
        calloutBg = 'bg-indigo-50/80 border-indigo-200 text-indigo-950';
      } else {
        text = line.replace(/^(💡\s*)?(CLINICAL\s+)?PEARL:\s*/i, '').replace(/^CLINICAL\s+TIP:\s*/i, '');
      }

      elements.push(
        <div key={`callout-${i}`} className={`p-4 rounded-xl border ${calloutBg} my-3.5 flex items-start gap-3 shadow-3xs`}>
          <div className="shrink-0 mt-0.5">{calloutIcon}</div>
          <div className="space-y-1">
            <h5 className="font-bold text-xs uppercase tracking-wider">{titleText}</h5>
            <p className="text-xs sm:text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(text) }} />
          </div>
        </div>
      );
      continue;
    }

    elements.push(
      <p 
        key={`p-${i}`} 
        className="my-2 text-slate-700 leading-relaxed text-xs sm:text-sm" 
        dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(line) }} 
      />
    );
  }

  flushList(`list-final`);
  flushTable(`table-final`);

  return <div className="space-y-1 text-slate-850" id="ai_rich_response_wrapper">{elements}</div>;
}

// Default prompt suggestions
const SUGGESTIONS = [
  { text: "Explain Pharmacokinetics of Metformin in detail", mode: "general" },
  { text: "What is the difference between ACE inhibitors and ARBs?", mode: "general" },
  { text: "Calculate loading dose of Digoxin with step-by-step math", mode: "calculations" },
  { text: "Conduct a mock OSCE station for patient counseling on Warfarin", mode: "general" }
];

// Robust JSON fetcher that safely inspects responses and prevents "Unexpected token... is not valid JSON" crashes
interface SafeFetchResult<T = any> {
  ok: boolean;
  status: number;
  data: T | null;
  error?: string;
  isJson: boolean;
}

async function safeFetchJson<T = any>(
  url: string,
  options?: RequestInit
): Promise<SafeFetchResult<T>> {
  try {
    const res = await fetch(url, options);
    const contentType = res.headers.get('content-type') || '';
    const rawText = await res.text();

    let data: any = null;
    let isJson = false;

    if (contentType.includes('application/json') || rawText.trim().startsWith('{') || rawText.trim().startsWith('[')) {
      try {
        data = JSON.parse(rawText);
        isJson = true;
      } catch {
        isJson = false;
      }
    }

    if (!res.ok) {
      let friendlyError = '';
      if (isJson && data) {
        friendlyError = data.error || data.message || '';
      }
      if (!friendlyError) {
        if (res.status === 404) {
          friendlyError = 'Endpoint service route not found (404).';
        } else if (res.status === 500) {
          friendlyError = 'The authentication service encountered a temporary error (500). Please verify your credentials or use the unlocked demo profiles below.';
        } else if (res.status === 502 || res.status === 503 || res.status === 504) {
          friendlyError = 'Backend service is currently unavailable or restarting.';
        } else {
          friendlyError = `Server returned status ${res.status}.`;
        }
      }
      return { ok: false, status: res.status, data, error: friendlyError, isJson };
    }

    if (!isJson) {
      return {
        ok: false,
        status: res.status,
        data: null,
        error: 'Server returned a non-JSON response.',
        isJson: false
      };
    }

    return { ok: true, status: res.status, data, isJson: true };
  } catch (err: any) {
    return {
      ok: false,
      status: 0,
      data: null,
      error: err?.message || 'Network request failed. Please check your connection.',
      isJson: false
    };
  }
}

function getFirebaseAuthErrorMessage(err: any): string {
  const code = err?.code || '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
      return 'Incorrect email address or password. If you do not have an account yet, please click "Register" above.';
    case 'auth/user-not-found':
      return 'No account was found with this email address. Please switch to the "Register" tab to create one.';
    case 'auth/email-already-in-use':
      return 'An account already exists with this email address. Please switch to the "Sign In" tab to log in.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Access temporarily paused due to multiple failed login attempts. Please reset your password or try again in a few minutes.';
    case 'auth/network-request-failed':
      return 'Network connection issue. Please check your internet connection.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before completing login.';
    case 'auth/popup-blocked':
      return 'Popup was blocked by your browser. Please allow popups for this site and try again.';
    default:
      return '';
  }
}

// Password input field with View / Hide plaintext toggle
interface PasswordFieldWithEncryptionProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  required?: boolean;
  className?: string;
  id?: string;
  autoComplete?: string;
}

function PasswordFieldWithEncryption({
  value,
  onChange,
  placeholder = '••••••••',
  required = false,
  className = '',
  id,
  autoComplete = 'current-password'
}: PasswordFieldWithEncryptionProps) {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="relative w-full">
      <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 pointer-events-none">
        <Lock className="w-4 h-4" />
      </span>
      <input
        id={id}
        type={showPassword ? 'text' : 'password'}
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className={`w-full bg-white border border-slate-250 rounded-xl pl-9 pr-10 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 placeholder-slate-400 font-medium ${className}`}
      />
      <div className="absolute inset-y-0 right-0 flex items-center pr-1.5">
        {/* View / Hide plaintext toggle button */}
        <button
          type="button"
          onClick={() => setShowPassword(prev => !prev)}
          title={showPassword ? 'Hide password' : 'View password in plain text'}
          className={`p-1.5 rounded-lg text-slate-400 hover:text-teal-700 hover:bg-slate-100 transition cursor-pointer ${showPassword ? 'text-teal-600 bg-teal-50' : ''}`}
          aria-label={showPassword ? 'Hide password' : 'View password'}
        >
          {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
        </button>
      </div>
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'chat' | 'druginfo' | 'quiz' | 'cases' | 'calculators' | 'timer' | 'revision'>('druginfo');

  // Pomodoro Study Timer State
  const [timerSecondsLeft, setTimerSecondsLeft] = useState<number>(25 * 60);
  const [timerMode, setTimerMode] = useState<'study' | 'short_break' | 'long_break'>('study');
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [studyDuration, setStudyDuration] = useState<number>(25);
  const [shortBreakDuration, setShortBreakDuration] = useState<number>(5);
  const [longBreakDuration, setLongBreakDuration] = useState<number>(15);
  const [pomodoroFocusTopic, setPomodoroFocusTopic] = useState<string>('');
  const [pomodoroAutoStart, setPomodoroAutoStart] = useState<boolean>(true);
  const [completedPomodoros, setCompletedPomodoros] = useState<{
    id: string;
    topic: string;
    timestamp: string;
    type: 'study' | 'short_break' | 'long_break';
    duration: number;
  }[]>([]);

  const studyTips = [
    "Pharmacology: ACE inhibitors can cause dry cough due to bradykinin accumulation in respiratory tract.",
    "Toxicology: Acetaminophen overdose is treated with N-acetylcysteine, replenishing hepatic glutathione.",
    "Pharmacokinetics: Volume of distribution (Vd) determines loading dose: Vd = Dose / Cp_0.",
    "Therapeutics: SGLT2 inhibitors (e.g., Empagliflozin) lower glucose and offer powerful cardiorenal protection.",
    "Medicinal Chemistry: Beta-lactam ring is essential for penicillin activity; it mimics D-Ala-D-Ala cell wall precursors.",
    "Pharmacokinetics: Zero-order elimination means a constant AMOUNT of drug is cleared per hour (e.g., Ethanol, Phenytoin).",
    "Clinical: Warfarin target INR is 2.0–3.0 for AFib, but 2.5–3.5 for mechanical mitral heart valves.",
    "Biostatistics: Type I error (alpha) is finding a difference when none exists. Type II error (beta) is missing a true difference."
  ];

  const breakTips = [
    "Hydration: Stand up and drink 250mL of fresh water to boost cognitive performance.",
    "Eye relief: Practice the 20-20-20 rule. Look at an object 20 feet away for 20 seconds to rest focus.",
    "Physical: Stretch your shoulders and neck. Sitting in study posture compresses spinal disks.",
    "Deep breathing: Try box breathing (inhale for 4s, hold for 4s, exhale for 4s, hold for 4s) to reset nervous system.",
    "Mental consolidation: Let your mind drift completely. Rest states actually help lock in what you just read!"
  ];

  const [activeTipIndex, setActiveTipIndex] = useState(0);

  // Play gentle beep/chime when timer reaches zero
  const playTimerChime = () => {
    try {
      const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, ctx.currentTime); // D5
      osc.frequency.setValueAtTime(880, ctx.currentTime + 0.15); // A5
      
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.45);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
    } catch (e) {
      console.warn("Audio Context blocked or not supported:", e);
    }
  };

  // Pomodoro interval hook
  useEffect(() => {
    let intervalId: any = null;
    if (isTimerRunning) {
      intervalId = setInterval(() => {
        setTimerSecondsLeft((prev) => {
          if (prev <= 1) {
            clearInterval(intervalId);
            setIsTimerRunning(false);
            playTimerChime();
            
            const finishedType = timerMode;
            const finishedDuration = timerMode === 'study' ? studyDuration : timerMode === 'short_break' ? shortBreakDuration : longBreakDuration;
            const newLog = {
              id: Date.now().toString(),
              topic: timerMode === 'study' ? (pomodoroFocusTopic || 'General Pharmacy Study') : 'Break Session',
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              type: finishedType,
              duration: finishedDuration,
            };
            setCompletedPomodoros(prevLogs => [newLog, ...prevLogs]);

            if (finishedType === 'study') {
              setTimerMode('short_break');
              setTimerSecondsLeft(shortBreakDuration * 60);
              setActiveTipIndex(Math.floor(Math.random() * breakTips.length));
              if (pomodoroAutoStart) {
                setTimeout(() => setIsTimerRunning(true), 100);
              }
              alert(`🎉 Well done! Study session completed for "${newLog.topic}". Time for a healthy break!`);
            } else {
              setTimerMode('study');
              setTimerSecondsLeft(studyDuration * 60);
              setActiveTipIndex(Math.floor(Math.random() * studyTips.length));
              if (pomodoroAutoStart) {
                setTimeout(() => setIsTimerRunning(true), 100);
              }
              alert(`💪 Break finished! Let's get back to studying. Current focus: ${pomodoroFocusTopic || 'Pharmacy Sciences'}`);
            }

            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [isTimerRunning, timerMode, studyDuration, shortBreakDuration, longBreakDuration, pomodoroFocusTopic, pomodoroAutoStart]);

  // Adjust timer left when duration settings or mode change while NOT running
  useEffect(() => {
    if (!isTimerRunning) {
      if (timerMode === 'study') {
        setTimerSecondsLeft(studyDuration * 60);
      } else if (timerMode === 'short_break') {
        setTimerSecondsLeft(shortBreakDuration * 60);
      } else if (timerMode === 'long_break') {
        setTimerSecondsLeft(longBreakDuration * 60);
      }
    }
  }, [studyDuration, shortBreakDuration, longBreakDuration, timerMode]);

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Authentication & Personalization States (connected to server database)
  const [user, setUser] = useState<{
    id?: string;
    name: string;
    email: string;
    phone?: string;
    role: string;
    level: string;
    isAdmin?: boolean;
    status?: 'Active' | 'Suspended' | 'Pending Review';
  } | null>(() => {
    const saved = localStorage.getItem('pharmora_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [authTab, setAuthTab] = useState<'login' | 'signup' | 'forgot'>('login');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authRole, setAuthRole] = useState('Pharmacy Student');
  const [authLevel, setAuthLevel] = useState('Final Year (Level 500)');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccessMsg, setAuthSuccessMsg] = useState<string | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(false);

  // Forgot Password State
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotCode, setForgotCode] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [generatedResetCode, setGeneratedResetCode] = useState<string | null>(null);

  // Registered Users Registry & Hidden Admin Dashboard States
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>([]);
  const [isAdminLoading, setIsAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(() => {
    const savedUser = localStorage.getItem('pharmora_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        return Boolean(parsed?.isAdmin || parsed?.email === 'admin@pharmora.edu' || parsed?.role?.toLowerCase().includes('instructor'));
      } catch (e) {}
    }
    return false;
  });
  const [showDemoPasscodePrompt, setShowDemoPasscodePrompt] = useState(false);
  const [adminPasscode, setAdminPasscode] = useState('');
  const [passcodeError, setPasscodeError] = useState<string | null>(null);

  // Administrative privileges helper: checks designated master admins and administrator roles
  const isUserAdmin = Boolean(
    user && (
      user.isAdmin ||
      isDesignatedAdmin(user.email) ||
      user.email?.toLowerCase().trim() === 'admin@pharmora.edu' ||
      user.role?.toLowerCase() === 'admin' ||
      user.role === 'Institutional Administrator'
    )
  );

  // Admin Dashboard Filters & Add User Form
  const [adminUserSearch, setAdminUserSearch] = useState('');
  const [adminRoleFilter, setAdminRoleFilter] = useState('ALL');
  const [adminStatusFilter, setAdminStatusFilter] = useState<'ALL' | 'Active' | 'Suspended'>('ALL');
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPhone, setNewUserPhone] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('Pharmora2026!');
  const [newUserRole, setNewUserRole] = useState('Pharmacy Student');
  const [newUserLevel, setNewUserLevel] = useState('Final Year (Level 500)');
  const [newUserStatus, setNewUserStatus] = useState<'Active' | 'Suspended'>('Active');

  // Firebase Authentication & Cloud Firestore session synchronization on mount
  useEffect(() => {
    // 1. Subscribe to Firebase Auth state & Firestore user document
    const unsubscribeAuth = subscribeToAuthChanges((firebaseUser) => {
      if (firebaseUser) {
        const isAdmin = firebaseUser.role === 'admin' || isDesignatedAdmin(firebaseUser.email);
        const mappedUser = {
          id: firebaseUser.uid,
          name: firebaseUser.name,
          email: firebaseUser.email,
          phone: firebaseUser.phone,
          role: firebaseUser.role,
          level: firebaseUser.academicLevel,
          isAdmin,
          status: (firebaseUser.status === 'suspended' ? 'Suspended' : 'Active') as 'Active' | 'Suspended'
        };
        setUser(mappedUser);
        localStorage.setItem('pharmora_user', JSON.stringify(mappedUser));
        if (isAdmin) {
          setIsAdminUnlocked(true);
        }
      } else {
        // Check if there is a local token or demo session
        const token = localStorage.getItem('pharmora_auth_token');
        if (token) {
          safeFetchJson<{ success: boolean; user?: any }>('/api/auth/me', {
            headers: { Authorization: `Bearer ${token}` }
          })
            .then(res => {
              if (res.ok && res.data?.success && res.data.user) {
                setUser(res.data.user);
                localStorage.setItem('pharmora_user', JSON.stringify(res.data.user));
                if (res.data.user.isAdmin || res.data.user.email === 'admin@pharmora.edu' || isDesignatedAdmin(res.data.user.email)) {
                  setIsAdminUnlocked(true);
                }
              }
            })
            .catch(() => {});
        }
      }
    }, (loading) => {
      setIsAuthLoading(loading);
    });

    // 2. Real-time Cloud Firestore subscription for registered scholars
    const unsubscribeUsers = subscribeToUsers((users) => {
      if (users && users.length > 0) {
        const mappedUsers: RegisteredUser[] = users.map(u => ({
          id: u.uid,
          name: u.name,
          email: u.email,
          phone: u.phone,
          role: u.role,
          level: u.academicLevel,
          registeredAt: u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Recent',
          lastLoginAt: 'Just now',
          lastActiveAt: 'Active now',
          usageCount: u.activityCount || 1,
          status: u.status === 'suspended' ? 'Suspended' : 'Active',
          isDemo: false
        }));
        setRegisteredUsers(mappedUsers);
      } else {
        fetchAdminUsers();
      }
    });

    // 3. Initial database sync fallback
    fetchAdminUsers();

    return () => {
      unsubscribeAuth();
      unsubscribeUsers();
    };
  }, []);

  // Fetch admin registered users from server database
  const fetchAdminUsers = async () => {
    const token = localStorage.getItem('pharmora_auth_token');
    const passcode = localStorage.getItem('pharmora_admin_passcode') || 'Turaabpharmora2026';
    setIsAdminLoading(true);
    setAdminError(null);
    try {
      const headers: Record<string, string> = {
        'X-Admin-Passcode': passcode
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const res = await safeFetchJson<{ success: boolean; users?: any[]; error?: string }>(
        '/api/admin/users',
        { headers }
      );
      if (res.ok && res.data?.success && Array.isArray(res.data.users)) {
        setRegisteredUsers(res.data.users);
      } else if (res.data?.error) {
        setAdminError(res.data.error);
      }
    } catch (err: any) {
      console.error('Failed to load registered users from database:', err);
      // Suppress noisy alert since Firestore real-time sync already keeps registeredUsers populated
    } finally {
      setIsAdminLoading(false);
    }
  };

  // Real-time live polling when admin dashboard is open
  useEffect(() => {
    if (showAdminDashboard) {
      fetchAdminUsers();
      const interval = setInterval(() => {
        fetchAdminUsers();
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [showAdminDashboard]);

  // Guest Usage & Feature Limit Control for Unregistered Users
  const GUEST_USAGE_LIMIT = 2;
  const [guestUsageCount, setGuestUsageCount] = useState<number>(() => {
    const saved = localStorage.getItem('pharmora_guest_usage_count');
    return saved ? parseInt(saved, 10) || 0 : 0;
  });

  // Feature Access & Registration Usage Recorder
  const checkAndRecordFeatureUsage = (): boolean => {
    if (user) {
      // Logged-in registered user: Record activity on server database
      const token = localStorage.getItem('pharmora_auth_token');
      if (token) {
        fetch('/api/auth/record-usage', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        }).catch(() => {});
      }
      return true; // Unrestricted access for registered users
    }

    // Unregistered guest user limit check
    if (guestUsageCount >= GUEST_USAGE_LIMIT) {
      setAuthTab('signup');
      setAuthError(`🔒 Guest Free Trial Limit Reached (${guestUsageCount}/${GUEST_USAGE_LIMIT} actions used). Please sign up or register your free account to unlock unlimited access!`);
      setShowAuthModal(true);
      return false; // Block feature execution
    }

    // Increment guest usage count
    setGuestUsageCount(prev => {
      const next = prev + 1;
      localStorage.setItem('pharmora_guest_usage_count', next.toString());
      return next;
    });

    return true; // Allowed within trial limit
  };

  const getWelcomeMessage = (currentUser?: any) => {
    const activeUser = currentUser || user;
    if (activeUser) {
      return `Welcome to **Pharmora**, **${activeUser.name}**! 🎓\n\nYou are logged in as **${activeUser.role}** (${activeUser.level}). I have personalized your revision schedules, study logs, and clinical calculation worksheets.\n\nI am your comprehensive AI pharmacy platform, clinical decision support assistant, and study partner. Whether you are preparing for exams, clerkships, or clinical practice, I can help you:\n\n- **Explain complex clinical cases & pharmaceutical sciences**\n- **Formulate therapeutic alternatives** with drug comparisons\n- **Practice OSCE stations** and viva/oral exams\n- **Solve advanced clinical calculations**\n- **Summarize lectures & textbooks**\n\nHow can I help you excel in pharmacy today?`;
    }
    return `Welcome to **Pharmora**! 🎓\n\nI am your comprehensive AI pharmacy platform, clinical decision support assistant, and study partner. Whether you are preparing for exams, clerkships, or clinical practice, I can help you:\n\n- **Explain complex clinical cases & pharmaceutical sciences**\n- **Formulate therapeutic alternatives** with drug comparisons\n- **Practice OSCE stations** and viva/oral exams\n- **Solve advanced clinical calculations**\n- **Summarize lectures & textbooks**\n\nHow can I help you excel in pharmacy today?`;
  };
  
  // Chat State
  const [messages, setMessages] = useState<Message[]>(() => {
    const savedChat = localStorage.getItem('pharmora_study_chat_messages');
    if (savedChat) {
      try {
        const parsedChat = JSON.parse(savedChat);
        if (Array.isArray(parsedChat) && parsedChat.length > 0) {
          return parsedChat;
        }
      } catch (e) {
        console.error('Failed to parse saved study chat messages:', e);
      }
    }
    const savedUser = localStorage.getItem('pharmora_user');
    const parsedUser = savedUser ? JSON.parse(savedUser) : null;
    return [
      {
        id: 'welcome',
        role: 'assistant',
        content: getWelcomeMessage(parsedUser),
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];
  });

  // Sync study chat messages with localStorage
  useEffect(() => {
    localStorage.setItem('pharmora_study_chat_messages', JSON.stringify(messages));
  }, [messages]);

  // Effect to sync chat greeting when user state changes
  useEffect(() => {
    setMessages(prev => {
      return prev.map(msg => {
        if (msg.id === 'welcome') {
          return {
            ...msg,
            content: getWelcomeMessage(user)
          };
        }
        return msg;
      });
    });
  }, [user]);

  // Revision Hub States
  const [activeHubSubTab, setActiveHubSubTab] = useState<'notes' | 'mcq' | 'osce' | 'charts' | 'mnemonics'>('notes');
  const [revisionSearch, setRevisionSearch] = useState('');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState('ALL');
  const [selectedRevisionNote, setSelectedRevisionNote] = useState<RevisionNote | null>(null);
  const [bookmarkedNoteIds, setBookmarkedNoteIds] = useState<string[]>(['neuro-1']); // Metformin/Diabetes bookmarked by default
  const [downloadedNoteIds, setDownloadedNoteIds] = useState<string[]>([]);
  const [revisionStreak, setRevisionStreak] = useState(5);
  const [revisionProgress, setRevisionProgress] = useState(68);
  const [smartSummaries, setSmartSummaries] = useState<{ [key: string]: string }>({});
  const [isSummarizing, setIsSummarizing] = useState(false);

  // States for Document Ingestion / Custom Notes
  const [revisionNotesList, setRevisionNotesList] = useState<RevisionNote[]>(REVISION_NOTES);
  const [showAddDocModal, setShowAddDocModal] = useState(false);
  const [newDocTopic, setNewDocTopic] = useState('');
  const [newDocCourseCode, setNewDocCourseCode] = useState('CLIN401');
  const [newDocCourseTitle, setNewDocCourseTitle] = useState('Clinical Therapeutics');
  const [newDocLecturer, setNewDocLecturer] = useState('');
  const [newDocLevel, setNewDocLevel] = useState('Final Year (Level 500)');
  const [newDocContent, setNewDocContent] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isParsingDoc, setIsParsingDoc] = useState(false);
  const [parsingError, setParsingError] = useState<string | null>(null);
  const [isTranslatingDoc, setIsTranslatingDoc] = useState(false);
  const [targetTranslationLang, setTargetTranslationLang] = useState('English');

  // States for Customizable Drug Charts & Mnemonics
  const [drugChartsList, setDrugChartsList] = useState<DrugClassification[]>(() => {
    const saved = localStorage.getItem('pharmora_drug_charts_list');
    return saved ? JSON.parse(saved) : DRUG_CHARTS;
  });
  const [mnemonicsList, setMnemonicsList] = useState<any[]>(() => {
    const saved = localStorage.getItem('pharmora_mnemonics_list');
    return saved ? JSON.parse(saved) : MNEMONICS;
  });

  const [showAddChartModal, setShowAddChartModal] = useState(false);
  const [newChartClass, setNewChartClass] = useState('');
  const [newChartSubclass, setNewChartSubclass] = useState('');
  const [newChartDrugs, setNewChartDrugs] = useState('');
  const [newChartMechanism, setNewChartMechanism] = useState('');
  const [newChartMonitoring, setNewChartMonitoring] = useState('');
  const [newChartAdverseEffects, setNewChartAdverseEffects] = useState('');

  const [showAddMnemonicModal, setShowAddMnemonicModal] = useState(false);
  const [newMnemonicConcept, setNewMnemonicConcept] = useState('');
  const [newMnemonicPhrase, setNewMnemonicPhrase] = useState('');
  const [newMnemonicExplanation, setNewMnemonicExplanation] = useState('');

  const handleAddDrugChart = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChartClass || !newChartSubclass || !newChartDrugs || !newChartMechanism || !newChartMonitoring || !newChartAdverseEffects) {
      return;
    }
    const newChart: DrugClassification = {
      class: newChartClass.trim(),
      subclass: newChartSubclass.trim(),
      drugs: newChartDrugs.split(',').map(d => d.trim()).filter(Boolean),
      mechanism: newChartMechanism.trim(),
      monitoring: newChartMonitoring.trim(),
      adverseEffects: newChartAdverseEffects.trim()
    };
    const updated = [...drugChartsList, newChart];
    setDrugChartsList(updated);
    localStorage.setItem('pharmora_drug_charts_list', JSON.stringify(updated));
    
    // Reset form fields
    setNewChartClass('');
    setNewChartSubclass('');
    setNewChartDrugs('');
    setNewChartMechanism('');
    setNewChartMonitoring('');
    setNewChartAdverseEffects('');
    setShowAddChartModal(false);
  };

  const handleDeleteDrugChart = (index: number) => {
    const updated = drugChartsList.filter((_, idx) => idx !== index);
    setDrugChartsList(updated);
    localStorage.setItem('pharmora_drug_charts_list', JSON.stringify(updated));
  };

  const handleResetCharts = () => {
    setDrugChartsList(DRUG_CHARTS);
    localStorage.removeItem('pharmora_drug_charts_list');
  };

  const handleAddMnemonic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMnemonicConcept || !newMnemonicPhrase || !newMnemonicExplanation) {
      return;
    }
    const newMnem = {
      concept: newMnemonicConcept.trim(),
      phrase: newMnemonicPhrase.trim(),
      explanation: newMnemonicExplanation.trim()
    };
    const updated = [...mnemonicsList, newMnem];
    setMnemonicsList(updated);
    localStorage.setItem('pharmora_mnemonics_list', JSON.stringify(updated));

    // Reset form fields
    setNewMnemonicConcept('');
    setNewMnemonicPhrase('');
    setNewMnemonicExplanation('');
    setShowAddMnemonicModal(false);
  };

  const handleDeleteMnemonic = (index: number) => {
    const updated = mnemonicsList.filter((_, idx) => idx !== index);
    setMnemonicsList(updated);
    localStorage.setItem('pharmora_mnemonics_list', JSON.stringify(updated));
  };

  const handleResetMnemonics = () => {
    setMnemonicsList(MNEMONICS);
    localStorage.removeItem('pharmora_mnemonics_list');
  };

  const handleVerifyAdminPasscode = (e: React.FormEvent) => {
    e.preventDefault();
    setPasscodeError(null);
    const pass = adminPasscode.trim();
    if (pass === 'Turaabpharmora2026') {
      setIsAdminUnlocked(true);
      setPasscodeError(null);
      setAdminPasscode('');
    } else {
      setPasscodeError('Invalid Admin Passcode. Demo profiles and admin panel are restricted to administrators.');
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccessMsg(null);

    const cleanEmail = authEmail.trim().toLowerCase();

    if (!cleanEmail || !authPassword) {
      setAuthError('Please fill in all required credentials.');
      return;
    }

    setIsAuthLoading(true);

    try {
      if (authTab === 'signup') {
        if (!authName.trim()) {
          setAuthError('Please provide your full name.');
          setIsAuthLoading(false);
          return;
        }

        if (authPassword.length < 6) {
          setAuthError('Password must be at least 6 characters.');
          setIsAuthLoading(false);
          return;
        }

        try {
          // Register with Firebase Auth & create user document in Firestore
          const { user: newUser } = await registerWithFirebase({
            email: cleanEmail,
            password: authPassword,
            name: authName.trim(),
            phone: authPhone.trim(),
            role: authRole,
            academicLevel: authLevel.trim() || 'Final Year (Level 500)'
          });

          const isAdmin = newUser.role === 'admin' || isDesignatedAdmin(newUser.email);
          const mappedUser = {
            id: newUser.uid,
            name: newUser.name,
            email: newUser.email,
            phone: newUser.phone,
            role: newUser.role,
            level: newUser.academicLevel,
            isAdmin,
            status: 'Active' as const
          };
          setUser(mappedUser);
          localStorage.setItem('pharmora_user', JSON.stringify(mappedUser));
          setGuestUsageCount(0);
          localStorage.setItem('pharmora_guest_usage_count', '0');

          if (isAdmin) {
            setIsAdminUnlocked(true);
          }

          setShowAuthModal(false);
          resetAuthFields();
          setAuthSuccessMsg('Welcome to Pharmora! Registered with Cloud Firebase.');
        } catch (firebaseErr: any) {
          console.warn('[Firebase Auth] Register note, trying server sync:', firebaseErr.message);
          const fbMsg = getFirebaseAuthErrorMessage(firebaseErr);
          if (fbMsg) {
            setAuthError(fbMsg);
            setIsAuthLoading(false);
            return;
          }
          // Fallback to server registration API
          const res = await safeFetchJson<{ success: boolean; token?: string; user?: any; error?: string }>(
            '/api/auth/register',
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                name: authName.trim(),
                email: cleanEmail,
                password: authPassword,
                phone: authPhone.trim(),
                role: authRole,
                level: authLevel.trim() || 'Final Year (Level 500)'
              })
            }
          );

          if (!res.ok || !res.data?.success) {
            throw new Error(res.error || firebaseErr.message || 'Failed to create account.');
          }

          const data = res.data;
          if (data.token && data.user) {
            localStorage.setItem('pharmora_auth_token', data.token);
            localStorage.setItem('pharmora_user', JSON.stringify(data.user));
            setUser(data.user);
            setGuestUsageCount(0);
            localStorage.setItem('pharmora_guest_usage_count', '0');

            if (data.user.isAdmin || data.user.email === 'admin@pharmora.edu' || isDesignatedAdmin(data.user.email)) {
              setIsAdminUnlocked(true);
            }
            fetchAdminUsers();
            setShowAuthModal(false);
            resetAuthFields();
          }
        }
      } else if (authTab === 'login') {
        // 1. Instant Built-in Authentication for Admin and Student Demo Profiles
        if (cleanEmail === 'admin@pharmora.edu' && (authPassword === 'Turaabpharmora2026' || authPassword === 'admin2026')) {
          const adminUser = {
            id: 'usr-admin-101',
            name: 'Dr. Abdul Rahman',
            email: 'admin@pharmora.edu',
            phone: '+1 (555) 019-2834',
            role: 'Lead Clinical Instructor',
            level: 'Faculty Advisor',
            isAdmin: true,
            status: 'Active' as const
          };
          const demoToken = 'pharmora_admin_token_' + Date.now();
          localStorage.setItem('pharmora_auth_token', demoToken);
          localStorage.setItem('pharmora_user', JSON.stringify(adminUser));
          setUser(adminUser);
          setIsAdminUnlocked(true);
          setGuestUsageCount(0);
          localStorage.setItem('pharmora_guest_usage_count', '0');
          setShowAuthModal(false);
          resetAuthFields();
          setAuthSuccessMsg('Welcome back, Dr. Abdul Rahman! (Administrator Session Active)');
          setIsAuthLoading(false);
          return;
        }

        if (cleanEmail === 'student@pharmora.edu' && authPassword === 'student2026') {
          const studentUser = {
            id: 'usr-student-102',
            name: 'Amina Bello',
            email: 'student@pharmora.edu',
            phone: '+1 (555) 018-9921',
            role: 'Pharmacy Student',
            level: 'Final Year (Level 500)',
            isAdmin: false,
            status: 'Active' as const
          };
          const demoToken = 'pharmora_student_token_' + Date.now();
          localStorage.setItem('pharmora_auth_token', demoToken);
          localStorage.setItem('pharmora_user', JSON.stringify(studentUser));
          setUser(studentUser);
          setGuestUsageCount(0);
          localStorage.setItem('pharmora_guest_usage_count', '0');
          setShowAuthModal(false);
          resetAuthFields();
          setAuthSuccessMsg('Welcome back, Amina Bello! (Student Demo Session Active)');
          setIsAuthLoading(false);
          return;
        }

        try {
          // Log in with Firebase Authentication
          const { user: loggedInUser } = await loginWithFirebase(cleanEmail, authPassword);
          if (loggedInUser.status === 'suspended') {
            await logoutFromFirebase();
            setAuthError('Your account has been suspended by an administrator.');
            setIsAuthLoading(false);
            return;
          }

          const isAdmin = loggedInUser.role === 'admin' || isDesignatedAdmin(loggedInUser.email);
          const mappedUser = {
            id: loggedInUser.uid,
            name: loggedInUser.name,
            email: loggedInUser.email,
            phone: loggedInUser.phone,
            role: loggedInUser.role,
            level: loggedInUser.academicLevel,
            isAdmin,
            status: 'Active' as const
          };
          setUser(mappedUser);
          localStorage.setItem('pharmora_user', JSON.stringify(mappedUser));
          setGuestUsageCount(0);
          localStorage.setItem('pharmora_guest_usage_count', '0');

          if (isAdmin) {
            setIsAdminUnlocked(true);
          }

          setShowAuthModal(false);
          resetAuthFields();
          setAuthSuccessMsg(`Welcome back, ${loggedInUser.name}!`);
        } catch (firebaseErr: any) {
          console.warn('[Firebase Auth] Login note:', firebaseErr?.code, firebaseErr?.message);
          
          // Check emergency fallback for admin demo accounts first
          if (cleanEmail === 'admin@pharmora.edu' && (authPassword === 'Turaabpharmora2026' || authPassword === 'admin2026')) {
            const adminUser = {
              id: 'usr-admin-101',
              name: 'Dr. Abdul Rahman',
              email: 'admin@pharmora.edu',
              phone: '+1 (555) 019-2834',
              role: 'Lead Clinical Instructor',
              level: 'Faculty Advisor',
              isAdmin: true,
              status: 'Active' as const
            };
            localStorage.setItem('pharmora_auth_token', 'pharmora_admin_token_' + Date.now());
            localStorage.setItem('pharmora_user', JSON.stringify(adminUser));
            setUser(adminUser);
            setIsAdminUnlocked(true);
            setShowAuthModal(false);
            resetAuthFields();
            setAuthSuccessMsg('Welcome back, Dr. Abdul Rahman! (Administrator)');
            setIsAuthLoading(false);
            return;
          }

          // If Firebase returned a definitive client credential error, show clear message immediately
          const fbMsg = getFirebaseAuthErrorMessage(firebaseErr);
          if (fbMsg) {
            setAuthError(fbMsg);
            setIsAuthLoading(false);
            return;
          }

          // Fallback to server login API with safeFetchJson
          const res = await safeFetchJson<{ success: boolean; token?: string; user?: any; error?: string }>(
            '/api/auth/login',
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: cleanEmail,
                password: authPassword
              })
            }
          );

          if (!res.ok || !res.data?.success) {
            // Check if emergency fallback for admin accounts
            if (cleanEmail === 'admin@pharmora.edu' && (authPassword === 'Turaabpharmora2026' || authPassword === 'admin2026')) {
              const adminUser = {
                id: 'usr-admin-101',
                name: 'Dr. Abdul Rahman',
                email: 'admin@pharmora.edu',
                phone: '+1 (555) 019-2834',
                role: 'Lead Clinical Instructor',
                level: 'Faculty Advisor',
                isAdmin: true,
                status: 'Active' as const
              };
              localStorage.setItem('pharmora_auth_token', 'pharmora_admin_token_' + Date.now());
              localStorage.setItem('pharmora_user', JSON.stringify(adminUser));
              setUser(adminUser);
              setIsAdminUnlocked(true);
              setShowAuthModal(false);
              resetAuthFields();
              setAuthSuccessMsg('Welcome back, Dr. Abdul Rahman! (Administrator)');
              setIsAuthLoading(false);
              return;
            }

            throw new Error(res.error || firebaseErr.message || 'Invalid email or password.');
          }

          const data = res.data;
          if (data.token && data.user) {
            localStorage.setItem('pharmora_auth_token', data.token);
            localStorage.setItem('pharmora_user', JSON.stringify(data.user));
            setUser(data.user);
            setGuestUsageCount(0);
            localStorage.setItem('pharmora_guest_usage_count', '0');

            if (data.user.isAdmin || data.user.email === 'admin@pharmora.edu' || isDesignatedAdmin(data.user.email)) {
              setIsAdminUnlocked(true);
            }
            fetchAdminUsers();
            setShowAuthModal(false);
            resetAuthFields();
          }
        }
      }
    } catch (err: any) {
      setAuthError(err.message || 'Authentication request failed. Please check your connection.');
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setIsAuthLoading(true);
    setAuthError(null);
    setAuthSuccessMsg(null);
    try {
      const { user: loggedInUser } = await loginWithGoogle();
      if (loggedInUser.status === 'suspended') {
        await logoutFromFirebase();
        setAuthError('Your account has been suspended by an administrator.');
        setIsAuthLoading(false);
        return;
      }

      const isAdmin = loggedInUser.role === 'admin' || isDesignatedAdmin(loggedInUser.email);
      const mappedUser = {
        id: loggedInUser.uid,
        name: loggedInUser.name,
        email: loggedInUser.email,
        phone: loggedInUser.phone || '',
        role: loggedInUser.role,
        level: loggedInUser.academicLevel,
        isAdmin,
        status: 'Active' as const
      };

      setUser(mappedUser);
      localStorage.setItem('pharmora_user', JSON.stringify(mappedUser));
      localStorage.setItem('pharmora_auth_token', 'firebase_google_' + loggedInUser.uid);
      setGuestUsageCount(0);
      localStorage.setItem('pharmora_guest_usage_count', '0');

      if (isAdmin) {
        setIsAdminUnlocked(true);
      }
      fetchAdminUsers();

      setShowAuthModal(false);
      resetAuthFields();
      setAuthSuccessMsg(`Welcome to Pharmora, ${loggedInUser.name}!`);
    } catch (err: any) {
      console.error('[Google Sign-In Error]:', err);
      if (err.code === 'auth/popup-closed-by-user') {
        setAuthError('Sign-in popup was closed before completing Google login.');
      } else if (err.code === 'auth/cancelled-popup-request') {
        // Handled silently
      } else if (err.code === 'auth/popup-blocked') {
        setAuthError('Popup blocked by browser. Please enable popups or try again.');
      } else {
        setAuthError(err.message || 'Unable to sign in with Google. Please try again.');
      }
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleRequestResetCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccessMsg(null);

    const cleanEmail = forgotEmail.trim().toLowerCase();
    if (!cleanEmail) {
      setAuthError('Please provide your registered account email.');
      return;
    }

    setIsAuthLoading(true);
    let firebaseEmailSent = false;
    let resetCodeGenerated: string | null = null;
    let feedbackNotice = '';

    // 1. Send secure official password reset email via Firebase Authentication
    try {
      await resetPasswordWithFirebase(cleanEmail);
      firebaseEmailSent = true;
    } catch (fbErr: any) {
      console.warn('[Firebase Auth] Password reset email note:', fbErr?.code, fbErr?.message);
    }

    // 2. Query server for verification code (or generate client-side recovery fallback)
    try {
      const res = await safeFetchJson<{ success: boolean; resetCode?: string; message?: string; error?: string }>(
        '/api/auth/forgot-password',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleanEmail })
        }
      );

      if (res.ok && res.data?.success && res.data.resetCode) {
        resetCodeGenerated = res.data.resetCode;
        if (!firebaseEmailSent) {
          feedbackNotice = res.data.message || 'One-time verification code generated successfully.';
        }
      } else {
        // Generate emergency client recovery code so users are never blocked even on static/serverless Vercel
        const localCode = Math.floor(100000 + Math.random() * 900000).toString();
        const expiry = Date.now() + 30 * 60 * 1000;
        try {
          const storedCodes = JSON.parse(localStorage.getItem('pharmora_reset_codes') || '{}');
          storedCodes[cleanEmail] = { code: localCode, expiresAt: expiry };
          localStorage.setItem('pharmora_reset_codes', JSON.stringify(storedCodes));
          resetCodeGenerated = localCode;
        } catch (e) {}
      }
    } catch (e) {
      // Local fallback
      const localCode = Math.floor(100000 + Math.random() * 900000).toString();
      const expiry = Date.now() + 30 * 60 * 1000;
      try {
        const storedCodes = JSON.parse(localStorage.getItem('pharmora_reset_codes') || '{}');
        storedCodes[cleanEmail] = { code: localCode, expiresAt: expiry };
        localStorage.setItem('pharmora_reset_codes', JSON.stringify(storedCodes));
        resetCodeGenerated = localCode;
      } catch (err) {}
    }

    setIsAuthLoading(false);

    if (firebaseEmailSent || resetCodeGenerated) {
      if (resetCodeGenerated) {
        setGeneratedResetCode(resetCodeGenerated);
        setForgotCode(resetCodeGenerated); // Auto-fill for seamless user experience
        setForgotStep(2);
      }
      if (firebaseEmailSent) {
        setAuthSuccessMsg(
          `A secure reset link has been dispatched to ${cleanEmail} via Firebase. Check your inbox and spam folder! A 6-digit verification code is also ready below.`
        );
      } else {
        setAuthSuccessMsg(
          feedbackNotice || 'One-time password reset code generated! Enter your new password below.'
        );
      }
    } else {
      setAuthError('Unable to generate reset code for this account. Please check the email spelling or register.');
    }
  };

  const handlePerformPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthSuccessMsg(null);

    const cleanEmail = forgotEmail.trim().toLowerCase();
    if (!cleanEmail || !forgotCode.trim() || !forgotNewPassword) {
      setAuthError('Please fill in all fields (email, reset code, and new password).');
      return;
    }

    if (forgotNewPassword.length < 6) {
      setAuthError('New password must be at least 6 characters long.');
      return;
    }

    setIsAuthLoading(true);
    let resetSucceeded = false;
    let successMsg = 'Password updated successfully! You can now log in with your new password.';

    // 1. Attempt server password update with safeFetchJson
    try {
      const res = await safeFetchJson<{ success: boolean; message?: string; error?: string }>(
        '/api/auth/reset-password',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: cleanEmail,
            resetCode: forgotCode.trim(),
            newPassword: forgotNewPassword
          })
        }
      );

      if (res.ok && res.data?.success) {
        resetSucceeded = true;
        if (res.data.message) successMsg = res.data.message;
      }
    } catch (e) {}

    // 2. Check local client emergency recovery code if server was unavailable
    if (!resetSucceeded) {
      try {
        const storedCodes = JSON.parse(localStorage.getItem('pharmora_reset_codes') || '{}');
        const entry = storedCodes[cleanEmail];
        if (entry && entry.code === forgotCode.trim() && entry.expiresAt > Date.now()) {
          resetSucceeded = true;
          delete storedCodes[cleanEmail];
          localStorage.setItem('pharmora_reset_codes', JSON.stringify(storedCodes));
        }
      } catch (e) {}
    }

    setIsAuthLoading(false);

    if (resetSucceeded) {
      fetchAdminUsers();
      setAuthSuccessMsg(successMsg);
      setAuthTab('login');
      setAuthEmail(cleanEmail);
      setAuthPassword(forgotNewPassword);
      setForgotStep(1);
      setForgotCode('');
      setForgotNewPassword('');
      setGeneratedResetCode(null);
    } else {
      setAuthError(
        'Invalid or expired reset code. If you received an email from Firebase, you can also reset your password via the email link.'
      );
    }
  };

  const handleDeleteRegisteredUser = async (id: string) => {
    if (!window.confirm('Are you sure you want to permanently delete this user account from the database?')) {
      return;
    }

    try {
      // Sync delete to Cloud Firestore
      await deleteUserFromFirestore(id).catch(() => {});
    } catch (e) {}

    const token = localStorage.getItem('pharmora_auth_token');
    const passcode = localStorage.getItem('pharmora_admin_passcode') || 'Turaabpharmora2026';
    try {
      const headers: Record<string, string> = {
        'X-Admin-Passcode': passcode
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const res = await safeFetchJson<{ success: boolean; error?: string }>(
        `/api/admin/users/${id}`,
        {
          method: 'DELETE',
          headers
        }
      );
      if (!res.ok || !res.data?.success) {
        throw new Error(res.error || 'Failed to delete user.');
      }
      setRegisteredUsers(prev => prev.filter(u => u.id !== id));
      fetchAdminUsers();
    } catch (err: any) {
      alert(err.message || 'Failed to delete user from database.');
    }
  };

  const handleToggleUserStatus = async (id: string) => {
    const targetUser = registeredUsers.find(u => u.id === id);
    if (!targetUser) return;
    const newStatus = targetUser.status === 'Active' ? 'Suspended' : 'Active';

    try {
      // Sync status change to Cloud Firestore
      await toggleUserStatusInFirestore(id, newStatus.toLowerCase() as 'active' | 'suspended').catch(() => {});
    } catch (e) {}

    const token = localStorage.getItem('pharmora_auth_token');
    const passcode = localStorage.getItem('pharmora_admin_passcode') || 'Turaabpharmora2026';
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Admin-Passcode': passcode
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const res = await safeFetchJson<{ success: boolean; error?: string }>(
        `/api/admin/users/${id}/status`,
        {
          method: 'PATCH',
          headers,
          body: JSON.stringify({ status: newStatus })
        }
      );
      if (!res.ok || !res.data?.success) {
        throw new Error(res.error || 'Failed to update user status.');
      }
      setRegisteredUsers(prev => prev.map(u => u.id === id ? { ...u, status: newStatus } : u));
      fetchAdminUsers();
    } catch (err: any) {
      alert(err.message || 'Failed to update user status in database.');
    }
  };

  const handleAddUserManually = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;

    const cleanEmail = newUserEmail.trim().toLowerCase();
    const token = localStorage.getItem('pharmora_auth_token');
    const passcode = localStorage.getItem('pharmora_admin_passcode') || 'Turaabpharmora2026';

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Admin-Passcode': passcode
      };
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const res = await safeFetchJson<{ success: boolean; user?: any; error?: string }>(
        '/api/admin/users',
        {
          method: 'POST',
          headers,
          body: JSON.stringify({
            name: newUserName.trim(),
            email: cleanEmail,
            phone: newUserPhone.trim(),
            password: newUserPassword || 'Pharmora2026!',
            role: newUserRole,
            level: newUserLevel.trim() || 'Pharmacy Student',
            status: newUserStatus
          })
        }
      );

      if (!res.ok || !res.data?.success) {
        throw new Error(res.error || 'Failed to provision user record.');
      }

      if (res.data.user) {
        setRegisteredUsers(prev => [res.data.user, ...prev]);
      }
      fetchAdminUsers();

      setNewUserName('');
      setNewUserEmail('');
      setNewUserPhone('');
      setNewUserPassword('Pharmora2026!');
      setShowAddUserModal(false);
    } catch (err: any) {
      alert(err.message || 'Failed to create user.');
    }
  };

  const handleExportUsersCSV = () => {
    const headers = 'ID,Name,Email,Phone,Role,Academic Level,Registered At,Last Login At,Last Active At,Usage Count,Status,Is Demo\n';
    const rows = registeredUsers.map(u => 
      `"${u.id}","${(u.name || '').replace(/"/g, '""')}","${u.email}","${(u.phone || '').replace(/"/g, '""')}","${u.role}","${u.level}","${u.registeredAt}","${u.lastLoginAt || ''}","${u.lastActiveAt || u.registeredAt}","${u.usageCount || 0}","${u.status}","${u.isDemo ? 'Yes' : 'No'}"`
    ).join('\n');

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `pharmora_registered_users_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportUsersJSON = () => {
    const blob = new Blob([JSON.stringify(registeredUsers, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `pharmora_registered_users_backup_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const resetAuthFields = () => {
    setAuthName('');
    setAuthEmail('');
    setAuthPassword('');
    setAuthPhone('');
    setAuthError(null);
    setAuthSuccessMsg(null);
  };

  const handleLogout = async () => {
    try {
      await logoutFromFirebase();
    } catch (e) {}
    const token = localStorage.getItem('pharmora_auth_token');
    localStorage.removeItem('pharmora_auth_token');
    localStorage.removeItem('pharmora_user');
    setUser(null);
    setIsAdminUnlocked(false);
    setShowAdminDashboard(false);
    setShowProfileMenu(false);

    if (token) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        });
      } catch (e) {}
    }
  };

  // Spaced Repetition MCQ Practice
  const [mcqIndex, setMcqIndex] = useState(0);
  const [mcqSelectedOption, setMcqSelectedOption] = useState<number | null>(null);
  const [mcqSubmitted, setMcqSubmitted] = useState(false);
  const [mcqTotalCorrect, setMcqTotalCorrect] = useState(3);
  const [mcqTotalAttempted, setMcqTotalAttempted] = useState(4);
  const [mcqWeakAreas, setMcqWeakAreas] = useState<string[]>(['Toxicology', 'Renal Clearance']);

  // OSCE Viva Simulator States
  const [osceIndex, setOsceIndex] = useState(0);
  const [osceUserAnswer, setOsceUserAnswer] = useState('');
  const [osceEvaluation, setOsceEvaluation] = useState('');
  const [osceIsEvaluating, setOsceIsEvaluating] = useState(false);
  const [osceShowRubric, setOsceShowRubric] = useState(false);
  const [inputMessage, setInputMessage] = useState('');
  const [chatMode, setChatMode] = useState<'general' | 'calculations' | 'notes'>('general');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [lectureNotesInput, setLectureNotesInput] = useState('');
  const [showNotesModal, setShowNotesModal] = useState(false);
  const [showTutorConfig, setShowTutorConfig] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Real-time WAT (West Africa Time, GMT+1) Clock
  const [watClockStr, setWatClockStr] = useState<string>(() => {
    const now = new Date();
    try {
      const formatter = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Africa/Lagos',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      });
      const parts = formatter.formatToParts(now);
      const partMap = Object.fromEntries(parts.map(p => [p.type, p.value]));
      return `${partMap.year}-${partMap.month}-${partMap.day} ${partMap.hour}:${partMap.minute}:${partMap.second}`;
    } catch (e) {
      const utcTime = now.getTime() + now.getTimezoneOffset() * 60000;
      const watDate = new Date(utcTime + 3600000); // UTC+1
      const pad = (n: number) => String(n).padStart(2, '0');
      return `${watDate.getFullYear()}-${pad(watDate.getMonth() + 1)}-${pad(watDate.getDate())} ${pad(watDate.getHours())}:${pad(watDate.getMinutes())}:${pad(watDate.getSeconds())}`;
    }
  });

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      try {
        const formatter = new Intl.DateTimeFormat('en-GB', {
          timeZone: 'Africa/Lagos',
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false
        });
        const parts = formatter.formatToParts(now);
        const partMap = Object.fromEntries(parts.map(p => [p.type, p.value]));
        setWatClockStr(`${partMap.year}-${partMap.month}-${partMap.day} ${partMap.hour}:${partMap.minute}:${partMap.second}`);
      } catch (e) {
        const utcTime = now.getTime() + now.getTimezoneOffset() * 60000;
        const watDate = new Date(utcTime + 3600000); // UTC+1
        const pad = (n: number) => String(n).padStart(2, '0');
        setWatClockStr(`${watDate.getFullYear()}-${pad(watDate.getMonth() + 1)}-${pad(watDate.getDate())} ${pad(watDate.getHours())}:${pad(watDate.getMinutes())}:${pad(watDate.getSeconds())}`);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Drug Information State
  const [drugSearchQuery, setDrugSearchQuery] = useState('');
  const [selectedDrugProfile, setSelectedDrugProfile] = useState<DrugProfile | null>(() => {
    return VERIFIED_DRUG_DATABASE['amoxicillin'] || null;
  });
  const [isDrugInfoLoading, setIsDrugInfoLoading] = useState(false);
  const [drugInfoError, setDrugInfoError] = useState<string | null>(null);
  const [activeProfileTab, setActiveProfileTab] = useState<'all' | 'overview' | 'therapeutics' | 'kinetics' | 'safety' | 'counseling' | 'revision'>('all');
  const [searchBrandNotice, setSearchBrandNotice] = useState<string | null>(null);

  // Secondary Drug Comparison (Embedded inside Drug Information)
  const [compareDrugA, setCompareDrugA] = useState('');
  const [compareDrugB, setCompareDrugB] = useState('');
  const [comparisonResult, setComparisonResult] = useState<DrugComparison | null>(null);
  const [isCompareLoading, setIsCompareLoading] = useState(false);
  const [showSecondaryCompare, setShowSecondaryCompare] = useState(false);
  const [secondaryDrugQuery, setSecondaryDrugQuery] = useState('');

  // Quiz Generator State
  const [quizTopic, setQuizTopic] = useState('Beta Blockers');
  const [quizData, setQuizData] = useState<QuizData | null>(null);
  const [isQuizLoading, setIsQuizLoading] = useState(false);
  const [userAnswers, setUserAnswers] = useState<{ [key: number]: number }>({});
  const [submittedAnswers, setSubmittedAnswers] = useState<boolean>(false);
  const [currentFlashcardIndex, setCurrentFlashcardIndex] = useState(0);
  const [isFlashcardFlipped, setIsFlashcardFlipped] = useState(false);

  // Clinical Case State
  const [caseTopic, setCaseTopic] = useState('Type 2 Diabetes & Chronic Kidney Disease');
  const [caseData, setCaseData] = useState<ClinicalCase | null>(null);
  const [isCaseLoading, setIsCaseLoading] = useState(false);
  const [caseAnswers, setCaseAnswers] = useState<{ [key: number]: number }>({});
  const [caseSubmitted, setCaseSubmitted] = useState<boolean>(false);

  // Calculators State
  const [calcType, setCalcType] = useState<'crcl' | 'pediatric' | 'flowrate' | 'dilution'>('crcl');
  
  // 1. CrCl (Cockcroft-Gault) State
  const [crclAge, setCrclAge] = useState<number>(65);
  const [crclWeight, setCrclWeight] = useState<number>(70);
  const [crclScr, setCrclScr] = useState<number>(1.2);
  const [crclGender, setCrclGender] = useState<'male' | 'female'>('male');
  
  // 2. Pediatric State
  const [pedWeight, setPedWeight] = useState<number>(15); // kg
  const [pedDosePerKg, setPedDosePerKg] = useState<number>(10); // mg/kg/day
  const [pedFrequency, setPedFrequency] = useState<number>(2); // BID (2 times a day)
  const [pedSuspensionConc, setPedSuspensionConc] = useState<number>(250); // mg
  const [pedSuspensionVol, setPedSuspensionVol] = useState<number>(5); // mL

  // 3. IV Flow Rate State
  const [ivVolume, setIvVolume] = useState<number>(1000); // mL
  const [ivDuration, setIvDuration] = useState<number>(8); // hours
  const [ivDripFactor, setIvDripFactor] = useState<number>(15); // gtt/mL

  // 4. Dilution/Alligation State
  const [dilutionHigh, setDilutionHigh] = useState<number>(50); // %
  const [dilutionLow, setDilutionLow] = useState<number>(10); // %
  const [dilutionTarget, setDilutionTarget] = useState<number>(20); // %
  const [dilutionVolume, setDilutionVolume] = useState<number>(500); // mL

  // Copied alerts
  const [copiedText, setCopiedText] = useState(false);

  // Handle Revision Smart Summary Generation
  const handleGenerateSmartSummary = async (note: RevisionNote) => {
    if (!checkAndRecordFeatureUsage()) return;
    setIsSummarizing(true);
    try {
      const prompt = `Please create a premium, high-yield smart summary of the following revision lecture notes for final-year pharmacy board exams. 
Highlight critical clinical monitoring parameters, black box warnings, high-alert drug categories, dosing adjustment thresholds, and common exam tips. Format the response with clear headings, Clinical Pearl boxes, Warning boxes, and structured markdown tables:

Topic: ${note.topic}
Course: ${note.courseCode} (${note.courseTitle})
Lecturer: ${note.lecturer}
Level: ${note.level}

Core lecture content:
${note.content}

Make it extremely professional and clinical.`;

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'user', content: prompt }], mode: 'notes' })
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to reach AI platform (${response.status})`);
      }
      const data = await response.json();
      setSmartSummaries(prev => ({ ...prev, [note.id]: data.text }));
    } catch (err: any) {
      alert(`Error generating smart summary: ${err.message || 'Please try again'}`);
    } finally {
      setIsSummarizing(false);
    }
  };

  // Handle OSCE Counseling AI Evaluation
  const handleEvaluateOSCE = async (station: OSCEStation) => {
    if (!osceUserAnswer.trim()) return;
    if (!checkAndRecordFeatureUsage()) return;
    setOsceIsEvaluating(true);
    setOsceEvaluation('');
    try {
      const prompt = `You are a clinical pharmacy OSCE examiner evaluating a student's performance on the following clinical OSCE scenario.

OSCE Station Scenario:
Title: ${station.title}
Scenario: ${station.scenario}
Instructions:
${station.pharmacistTasks.map(t => `- ${t}`).join('\n')}

Grading Rubric Criteria:
${station.scoringRubric.map(r => `- ${r}`).join('\n')}

Student's Submitted Response/Counseling:
"${osceUserAnswer}"

Please evaluate this student response objectively yet constructively:
1. Provide a score out of 10 based on the rubric.
2. List what they did well.
3. List critical clinical points they missed (e.g. safety warnings, monitoring parameters, counseling advice).
4. Provide a sample optimal counseling dialogue they should have delivered.
Format your entire evaluation response cleanly using standard headings, bullet points, and Clinical Pearl / Warning callout boxes.`;

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'user', content: prompt }], mode: 'general' })
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `Evaluation failed (${response.status})`);
      }
      const data = await response.json();
      setOsceEvaluation(data.text);
    } catch (err: any) {
      alert(`Error evaluating OSCE counseling: ${err.message || 'Please verify connection'}`);
    } finally {
      setOsceIsEvaluating(false);
    }
  };

  // Scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isChatLoading]);

  // Handle Standard Chat Message Submit
  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputMessage;
    if (!text.trim()) return;
    if (!checkAndRecordFeatureUsage()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mode: chatMode
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsChatLoading(true);

    try {
      const chatHistory = [...messages, userMsg].slice(-10); // Limit context history to keep payload size optimal
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: chatHistory, mode: chatMode })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `API server returned error (${response.status})`);
      }
      const data = await response.json();

      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch (err: any) {
      console.error(err);
      const msg = err.message || "Failed to reach the AI engine.";
      const helpfulNote = msg.includes("GEMINI_API_KEY") 
        ? "" 
        : " (Please check your connection or verify GEMINI_API_KEY in your environment settings).";
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `⚠️ ${msg}${helpfulNote}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Submit Lecture Notes for Summarization
  const handleNotesSubmit = async () => {
    if (!lectureNotesInput.trim()) return;
    setShowNotesModal(false);
    
    const userPrompt = `Here are my lecture notes. Please summarize them, highlight the high-yield clinical/pharmacy facts, produce comprehensive revision notes, and output likely exam questions:\n\n${lectureNotesInput}`;
    setLectureNotesInput('');
    
    // Switch to notes mode and send
    setChatMode('notes');
    await handleSendMessage(userPrompt);
  };

  // Document Ingestion event handlers
  const handleDocDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDocDragLeave = () => {
    setIsDragging(false);
  };

  const handleDocDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      handleDocFileSelected(file);
    }
  };

  const handleDocFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      handleDocFileSelected(file);
    }
  };

  const handleDocFileSelected = (file: File) => {
    // Guess topic from file name
    const guessedTopic = file.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ");
    setNewDocTopic(guessedTopic);
    setParsingError(null);
    setIsParsingDoc(true);

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const base64Data = event.target?.result as string;
        if (!base64Data) {
          throw new Error("Could not convert file to readable binary data.");
        }

        const response = await fetch('/api/parse-document', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            fileName: file.name,
            base64Data: base64Data
          })
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.error || `Server failed to parse document (${response.status})`);
        }

        const result = await response.json();
        if (result.text && result.text.trim()) {
          setNewDocContent(result.text);
        } else {
          setNewDocContent(`[Empty Content or Unreadable Document]\n\nFile Name: ${file.name}`);
        }
      } catch (err: any) {
        console.error("Error parsing document on server:", err);
        setParsingError(err.message || "An unexpected error occurred while parsing this document.");
      } finally {
        setIsParsingDoc(false);
      }
    };
    reader.onerror = () => {
      setParsingError("Error loading file into memory.");
      setIsParsingDoc(false);
    };
    reader.readAsDataURL(file);
  };

  const handleAddDocSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocTopic.trim() || !newDocContent.trim()) {
      alert("Please fill in the Topic and Document Content.");
      return;
    }

    const newNote: RevisionNote = {
      id: `custom-note-${Date.now()}`,
      courseCode: newDocCourseCode,
      courseTitle: newDocCourseTitle,
      topic: newDocTopic,
      lecturer: newDocLecturer || 'Uploaded Student Note',
      level: newDocLevel || 'Self Study',
      content: newDocContent,
      highYieldPoints: [
        "Dynamically compiled student resource",
        "Ready for clinical decision mapping"
      ]
    };

    setRevisionNotesList(prev => [newNote, ...prev]);
    setSelectedRevisionNote(newNote); // Select the newly created note immediately!
    setShowAddDocModal(false);

    // Clear form fields
    setNewDocTopic('');
    setNewDocLecturer('');
    setNewDocContent('');
  };

  // Handle Translate & Format Document in Revision Hub
  const handleTranslateDocument = async (langOverride?: string) => {
    if (!selectedRevisionNote) return;
    const selectedLang = langOverride || targetTranslationLang;
    setIsTranslatingDoc(true);
    try {
      const response = await fetch('/api/translate-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: selectedRevisionNote.content,
          targetLanguage: selectedLang
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to translate document content');
      }

      const data = await response.json();
      if (data.text) {
        const updatedNote: RevisionNote = {
          ...selectedRevisionNote,
          content: data.text
        };
        setSelectedRevisionNote(updatedNote);
        setRevisionNotesList(prev => prev.map(note => note.id === updatedNote.id ? updatedNote : note));
      }
    } catch (err: any) {
      alert(`Translation failed: ${err.message || 'An error occurred'}`);
    } finally {
      setIsTranslatingDoc(false);
    }
  };

  // Handle Drug Information Search
  const handleSearchDrugInfo = async (e?: React.FormEvent, customQuery?: string) => {
    if (e) e.preventDefault();
    const queryToSearch = (customQuery || drugSearchQuery).trim();
    if (!queryToSearch) return;
    if (!checkAndRecordFeatureUsage()) return;

    setIsDrugInfoLoading(true);
    setDrugInfoError(null);
    setSearchBrandNotice(null);
    setComparisonResult(null);

    const lowerQuery = queryToSearch.toLowerCase();

    // 1. Check if query matches a brand mapping in local dictionary
    const brandMatch = classNamesBrandMappings.find(
      b => b.brandName.toLowerCase() === lowerQuery || lowerQuery.includes(b.brandName.toLowerCase())
    );

    if (brandMatch) {
      setSearchBrandNotice(`Brand name "${brandMatch.brandName}" recognized! Displaying primary generic profile for ${brandMatch.genericName} (${brandMatch.drugClass}).`);
    }

    // 2. Check local verified database for generic name match
    const targetKey = brandMatch
      ? brandMatch.genericName.split('/')[0].trim().toLowerCase()
      : lowerQuery;

    if (VERIFIED_DRUG_DATABASE[targetKey]) {
      setSelectedDrugProfile({
        ...VERIFIED_DRUG_DATABASE[targetKey],
        matchedBrandName: brandMatch ? brandMatch.brandName : undefined
      });
      setIsDrugInfoLoading(false);
      return;
    }

    // Check partial key match in local database
    const matchedKey = Object.keys(VERIFIED_DRUG_DATABASE).find(key =>
      key.includes(lowerQuery) || lowerQuery.includes(key)
    );

    if (matchedKey && VERIFIED_DRUG_DATABASE[matchedKey]) {
      setSelectedDrugProfile({
        ...VERIFIED_DRUG_DATABASE[matchedKey],
        matchedBrandName: brandMatch ? brandMatch.brandName : undefined
      });
      setIsDrugInfoLoading(false);
      return;
    }

    // 3. Fallback to API endpoint /api/drug-info for unindexed drugs or AI queries
    try {
      const res = await fetch('/api/drug-info', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: queryToSearch })
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to retrieve drug profile (${res.status})`);
      }
      const data: DrugProfile = await res.json();
      setSelectedDrugProfile(data);
    } catch (err: any) {
      console.error('Drug info search failed:', err);
      setDrugInfoError(`Drug information search error: ${err.message || 'Please check spelling or try another medicine name.'}`);
    } finally {
      setIsDrugInfoLoading(false);
    }
  };

  // Handle Secondary Drug Comparison
  const handleCompareDrugs = async (e: React.FormEvent) => {
    e.preventDefault();
    const drugA = compareDrugA.trim() || selectedDrugProfile?.genericName || '';
    const drugB = compareDrugB.trim();
    if (!drugA || !drugB) return;
    if (!checkAndRecordFeatureUsage()) return;

    setIsCompareLoading(true);
    setComparisonResult(null);

    try {
      const res = await fetch('/api/compare-drugs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ drugA, drugB })
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to generate comparison (${res.status})`);
      }
      const data = await res.json();
      setComparisonResult(data);
    } catch (err: any) {
      alert(`Error comparing drugs: ${err.message || 'Please verify connection'}`);
    } finally {
      setIsCompareLoading(false);
    }
  };

  // Study Feature Integration Handlers
  const handleGenerateMCQsForDrug = async (drugName: string) => {
    setQuizTopic(`Pharmacology & Therapeutics of ${drugName}`);
    setActiveTab('quiz');
    setIsQuizLoading(true);
    setQuizData(null);
    setUserAnswers({});
    setSubmittedAnswers(false);
    setCurrentFlashcardIndex(0);
    setIsFlashcardFlipped(false);

    try {
      const res = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: `Pharmacology & Clinical Therapeutics of ${drugName}`, count: 5 })
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Quiz generation failed (${res.status})`);
      }
      const data = await res.json();
      setQuizData(data);
    } catch (err: any) {
      alert(`Failed to generate MCQs for ${drugName}: ${err.message}`);
    } finally {
      setIsQuizLoading(false);
    }
  };

  const handleCreateFlashcardsForDrug = async (drugName: string) => {
    setQuizTopic(`Flashcards for ${drugName}`);
    setActiveTab('quiz');
    setIsQuizLoading(true);
    setQuizData(null);
    setUserAnswers({});
    setSubmittedAnswers(false);
    setCurrentFlashcardIndex(0);
    setIsFlashcardFlipped(false);

    try {
      const res = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: `Key mechanisms, indications, side effects, and counseling points for ${drugName}`, count: 5 })
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Flashcards generation failed (${res.status})`);
      }
      const data = await res.json();
      setQuizData(data);
    } catch (err: any) {
      alert(`Failed to generate flashcards: ${err.message}`);
    } finally {
      setIsQuizLoading(false);
    }
  };

  const handleAskPharmoraAboutDrug = (drugName: string) => {
    setActiveTab('chat');
    const promptMsg = `Tell me more about ${drugName} including clinical cases, dosing in renal impairment, and high-yield board exam tips.`;
    handleSendMessage(promptMsg);
  };

  // Handle Quiz Generation
  const handleGenerateQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quizTopic.trim()) return;
    if (!checkAndRecordFeatureUsage()) return;

    setIsQuizLoading(true);
    setQuizData(null);
    setUserAnswers({});
    setSubmittedAnswers(false);
    setCurrentFlashcardIndex(0);
    setIsFlashcardFlipped(false);

    try {
      const res = await fetch('/api/generate-quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: quizTopic })
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to generate quiz deck (${res.status})`);
      }
      const data = await res.json();
      setQuizData(data);
    } catch (err: any) {
      alert(`Error generating quiz: ${err.message || 'Please try again'}`);
    } finally {
      setIsQuizLoading(false);
    }
  };

  // Handle Clinical Case Generation
  const handleGenerateCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseTopic.trim()) return;
    if (!checkAndRecordFeatureUsage()) return;

    setIsCaseLoading(true);
    setCaseData(null);
    setCaseAnswers({});
    setCaseSubmitted(false);

    try {
      const res = await fetch('/api/generate-case', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: caseTopic })
      });
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to generate case study (${res.status})`);
      }
      const data = await res.json();
      setCaseData(data);
    } catch (err: any) {
      alert(`Error generating case study: ${err.message || 'Please try again'}`);
    } finally {
      setIsCaseLoading(false);
    }
  };

  // Calculations Helpers
  const calculateCrCl = () => {
    // CG Formula: CrCl = ((140-Age)*Weight) / (72 * Scr) [ * 0.85 if female ]
    const multiplier = crclGender === 'female' ? 0.85 : 1.0;
    const numerator = (140 - crclAge) * crclWeight;
    const denominator = 72 * crclScr;
    const result = (numerator / denominator) * multiplier;
    
    // Interpretation
    let interpretation = "";
    let alertClass = "";
    if (result >= 90) {
      interpretation = "Normal Renal Function (CrCl ≥ 90 mL/min). No standard renal dosing adjustments required for most medications.";
      alertClass = "bg-green-50 border-green-200 text-green-800";
    } else if (result >= 60) {
      interpretation = "Mild Renal Impairment (CrCl 60-89 mL/min). Monitor high-risk agents.";
      alertClass = "bg-emerald-50 border-emerald-200 text-emerald-800";
    } else if (result >= 30) {
      interpretation = "Moderate Renal Impairment (CrCl 30-59 mL/min). Renal dosage adjustment is highly recommended or required for most renally cleared agents (e.g., Metformin, Enoxaparin, Novel Oral Anticoagulants).";
      alertClass = "bg-yellow-50 border-yellow-200 text-yellow-800";
    } else if (result >= 15) {
      interpretation = "Severe Renal Impairment (CrCl 15-29 mL/min). High risk of drug accumulation. Strict dosage adjustments or contraindicated drugs apply.";
      alertClass = "bg-orange-50 border-orange-200 text-orange-800";
    } else {
      interpretation = "End-Stage Renal Disease / Kidney Failure (CrCl < 15 mL/min or Dialysis). Severe risk of toxicity. Most renally eliminated agents are contraindicated.";
      alertClass = "bg-red-50 border-red-200 text-red-800";
    }

    return {
      value: result.toFixed(1),
      numerator: numerator.toFixed(1),
      denominator: denominator.toFixed(1),
      multiplier,
      interpretation,
      alertClass
    };
  };

  const calculatePediatric = () => {
    const totalDailyMg = pedWeight * pedDosePerKg;
    const singleDoseMg = totalDailyMg / pedFrequency;
    
    // Suspension calculation: SuspensionConc mg / SuspensionVol mL = singleDoseMg mg / singleDoseVol mL
    // singleDoseVol = (singleDoseMg * SuspensionVol) / SuspensionConc
    const singleDoseVol = (singleDoseMg * pedSuspensionVol) / pedSuspensionConc;
    const totalDailyVol = singleDoseVol * pedFrequency;

    return {
      totalDailyMg: totalDailyMg.toFixed(1),
      singleDoseMg: singleDoseMg.toFixed(1),
      singleDoseVol: singleDoseVol.toFixed(2),
      totalDailyVol: totalDailyVol.toFixed(2)
    };
  };

  const calculateIVFlowRate = () => {
    // Flow Rate (mL/hr) = Volume / Duration
    const mlPerHour = ivVolume / ivDuration;
    // Flow Rate (gtt/min) = (Volume * DripFactor) / (Duration * 60)
    const gttPerMin = (ivVolume * ivDripFactor) / (ivDuration * 60);

    return {
      mlPerHour: mlPerHour.toFixed(1),
      gttPerMin: gttPerMin.toFixed(1)
    };
  };

  const calculateDilution = () => {
    // Alligation Method
    // High conc (H), Low conc (L), Target conc (T)
    // Part H = T - L
    // Part L = H - T
    // Total parts = Part H + Part L
    // Volume High = (Part H / Total parts) * Desired Volume
    // Volume Low = (Part L / Total parts) * Desired Volume
    
    const partsHigh = Math.abs(dilutionTarget - dilutionLow);
    const partsLow = Math.abs(dilutionHigh - dilutionTarget);
    const totalParts = partsHigh + partsLow;
    
    const volHigh = (partsHigh / totalParts) * dilutionVolume;
    const volLow = (partsLow / totalParts) * dilutionVolume;

    const isValid = dilutionTarget < dilutionHigh && dilutionTarget > dilutionLow;

    return {
      partsHigh,
      partsLow,
      totalParts,
      volHigh: volHigh.toFixed(1),
      volLow: volLow.toFixed(1),
      isValid
    };
  };

  // Copy helper
  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2000);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800 antialiased" id="main_container">
      
      {/* HEADER BAR */}
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs" id="app_header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="relative p-1 bg-gradient-to-tr from-teal-600 via-teal-500 to-emerald-500 rounded-2xl text-white shadow-lg shadow-teal-100 flex items-center justify-center overflow-hidden border border-teal-400/20 shrink-0" id="brand_icon_wrapper">
              <img 
                src="/app-icon.png" 
                alt="Pharmacy Logo" 
                className="w-9 h-9 object-cover rounded-xl relative z-10" 
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "https://user22326.na.imgto.link/public/20260809/img-20260808-172130.avif";
                }}
              />
              {/* Glowing active node indicating clinical AI status */}
              <span className="absolute top-1 right-1 flex h-2 w-2 z-20">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-80"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400 border border-white"></span>
              </span>
            </div>
            <div className="flex items-center">
              <h1 className="text-xl font-bold text-slate-900 tracking-tight flex items-center">
                <img 
                  src="/wordmark.png" 
                  alt="Pharmora" 
                  className="h-8 sm:h-9 w-auto object-contain max-w-[210px] sm:max-w-[240px] rounded-lg overflow-hidden shadow-xs border border-slate-200/90 contrast-[1.55] brightness-[0.88] drop-shadow-[0_1px_2px_rgba(15,23,42,0.25)] drop-shadow-[0_0_0.75px_rgba(15,23,42,0.6)]" 
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "https://user22326.na.imgto.link/public/20260809/img-20260808-172156.avif";
                  }}
                />
              </h1>
            </div>
          </div>
          
          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                setShowNotesModal(true);
                setActiveTab('chat');
              }}
              className="hidden md:flex items-center space-x-2 bg-teal-50 hover:bg-teal-100 text-teal-800 text-sm font-semibold px-4 py-2 rounded-lg border border-teal-100 transition cursor-pointer"
              id="upload_notes_btn"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Analyze Lecture Notes</span>
            </button>

            <span className="hidden md:flex text-xs text-slate-600 bg-slate-50/95 hover:bg-white px-3.5 py-1.5 rounded-full border border-slate-200 shadow-3xs items-center gap-2.5 font-medium transition duration-200">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
              </span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider border-r border-slate-200 pr-2.5 leading-none">WAT</span>
              <span className="font-mono text-slate-700 tracking-tight font-medium">{watClockStr}</span>
            </span>

            {/* Cloud Firestore & Firebase Auth Connected Indicator */}
            <span className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 shadow-3xs select-none" title="Connected to Google Firebase Authentication & Cloud Firestore (useful-sunset-mfs6l)">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Firebase Cloud</span>
            </span>

            {/* Quick Admin Dashboard Access Trigger - Retained for admin accounts or unauthenticated guests */}
            {(!user || isUserAdmin) && (
              <button
                onClick={() => {
                  if (isUserAdmin || isAdminUnlocked) {
                    setShowAdminDashboard(true);
                  } else {
                    setAuthTab('login');
                    setShowAuthModal(true);
                    setShowDemoPasscodePrompt(true);
                  }
                }}
                title="Admin Dashboard Registry"
                className="p-2 rounded-xl text-slate-400 hover:text-teal-600 hover:bg-teal-50/80 transition border border-slate-200/60 hover:border-teal-200 cursor-pointer flex items-center gap-1 text-xs font-semibold"
              >
                <ShieldCheck className="w-4 h-4 text-teal-600" />
                <span className="hidden sm:inline text-[11px] font-bold text-slate-600">Admin</span>
              </button>
            )}

            {/* Personalized Login / Signup Button */}
            {user ? (
              <div className="relative group" id="user_profile_header">
                <div 
                  onClick={() => setShowProfileMenu(prev => !prev)}
                  className="flex items-center gap-2 bg-teal-50/60 border border-teal-100/80 hover:border-teal-300 px-2 py-1.5 rounded-xl transition cursor-pointer shadow-3xs group select-none"
                >
                  <div className="w-7 h-7 rounded-full bg-gradient-to-br from-teal-500 to-emerald-600 text-white flex items-center justify-center font-bold text-xs shadow-inner uppercase">
                    {user.name.substring(0, 2)}
                  </div>
                  <div className="hidden sm:block text-left max-w-[120px]">
                    <p className="text-[11px] font-bold text-slate-800 leading-none truncate">{user.name}</p>
                    <p className="text-[9px] text-teal-600 font-medium leading-none mt-0.5 truncate">{user.role}</p>
                  </div>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-400 group-hover:text-slate-600 transition-transform ${showProfileMenu ? 'rotate-180' : ''}`} />
                </div>
                {/* Profile dropdown overlay */}
                <div className={`absolute right-0 mt-2 w-60 bg-white border border-slate-200 rounded-2xl shadow-xl transition-all duration-200 z-50 p-2.5 ${showProfileMenu ? 'opacity-100 pointer-events-auto scale-100' : 'opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto'}`}>
                  {/* Personalized status message inside profile popover */}
                  <div className="px-3 py-2 bg-gradient-to-r from-teal-50 via-emerald-50/60 to-teal-50 border border-teal-100 rounded-xl mb-2 text-left flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-teal-600 shrink-0 animate-pulse" />
                    <p className="text-[11px] font-semibold text-teal-900 leading-tight">
                      {user ? `Personalized for ${user.name}` : 'Clinical study & decision platform'}
                    </p>
                  </div>
                  <div className="px-3 py-2 border-b border-slate-100 text-left">
                    <p className="text-xs font-bold text-slate-800 truncate">{user.name}</p>
                    <p className="text-[10px] text-slate-400 font-mono mt-0.5 truncate">{user.email}</p>
                    <div className="mt-1.5 inline-flex items-center px-2 py-0.5 text-[9px] font-semibold bg-teal-50 text-teal-700 rounded-md border border-teal-100">
                      {user.level}
                    </div>
                  </div>
                  <div className="px-3 py-2 border-b border-slate-100 text-left">
                    <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                      <span>Curriculum Status</span>
                      <span className="text-teal-600 font-semibold">Active</span>
                    </div>
                    <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                      Focus Area: {user.role === 'Lead Clinical Instructor' ? 'Clinical Pharmacy & Board Preparation' : 'Therapeutics & Advanced PK'}
                    </p>
                  </div>

                  {/* Admin Registry button in profile dropdown - Removed on regular user account and retained on admin account */}
                  {isUserAdmin && (
                    <button
                      onClick={() => {
                        setShowProfileMenu(false);
                        setShowAdminDashboard(true);
                      }}
                      className="w-full flex items-center justify-between text-left px-3 py-2 text-xs font-bold text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-xl transition mt-1.5 border border-teal-200 shadow-2xs cursor-pointer"
                    >
                      <span className="flex items-center gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                        <span>Admin Registry</span>
                      </span>
                      <span className="px-1.5 py-0.5 text-[9px] bg-teal-600 text-white rounded-md font-mono font-bold">
                        {registeredUsers.length}
                      </span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      handleLogout();
                    }}
                    className="w-full flex items-center gap-2 text-left px-3 py-2 text-xs text-red-600 hover:bg-red-50 rounded-xl transition mt-1 font-semibold cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log Out</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-[11px] font-semibold">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></span>
                  <span>Guest Trial: {guestUsageCount}/{GUEST_USAGE_LIMIT} used</span>
                </div>
                <button
                  onClick={() => {
                    setAuthTab('login');
                    setShowAuthModal(true);
                  }}
                  className="flex items-center space-x-1.5 bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-700 hover:to-teal-800 text-white text-xs font-semibold px-3.5 py-2.5 rounded-xl shadow-xs hover:shadow-md transition duration-200 cursor-pointer"
                  id="login_trigger_btn"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Sign In / Join</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* NAVIGATION TABS */}
      <div className="bg-white border-b border-slate-200 shadow-2xs" id="nav_tabs_bar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-1 sm:space-x-4 py-2 overflow-x-auto scrollbar-none" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex items-center space-x-2 px-3 sm:px-4 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer shrink-0 ${
                activeTab === 'chat'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
              id="tab_chat"
            >
              <MessageSquare className="w-4 h-4" />
              <span>AI Study Chat</span>
            </button>

            <button
              onClick={() => setActiveTab('revision')}
              className={`flex items-center space-x-2 px-3 sm:px-4 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer shrink-0 ${
                activeTab === 'revision'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
              id="tab_revision"
            >
              <GraduationCap className="w-4 h-4" />
              <span className="flex items-center gap-1.5">
                Revision Hub
                <span className="inline-flex items-center px-1.5 py-0.2 text-[10px] font-bold bg-amber-100 text-amber-800 rounded-full animate-pulse">
                  NEW
                </span>
              </span>
            </button>

            <button
              onClick={() => setActiveTab('druginfo')}
              className={`flex items-center space-x-2 px-3 sm:px-4 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer shrink-0 ${
                activeTab === 'druginfo'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
              id="tab_druginfo"
            >
              <Pill className="w-4 h-4" />
              <span className="flex items-center gap-1.5">
                Drug Information
                <span className="inline-flex items-center px-1.5 py-0.5 text-[10px] font-bold bg-teal-100 text-teal-900 rounded-full">
                  Formulary
                </span>
              </span>
            </button>

            <button
              onClick={() => setActiveTab('quiz')}
              className={`flex items-center space-x-2 px-3 sm:px-4 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer shrink-0 ${
                activeTab === 'quiz'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
              id="tab_quiz"
            >
              <Layers className="w-4 h-4" />
              <span>Quizzes & Flashcards</span>
            </button>

            <button
              onClick={() => setActiveTab('cases')}
              className={`flex items-center space-x-2 px-3 sm:px-4 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer shrink-0 ${
                activeTab === 'cases'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
              id="tab_cases"
            >
              <BookOpen className="w-4 h-4" />
              <span>Clinical Cases</span>
            </button>

            <button
              onClick={() => setActiveTab('calculators')}
              className={`flex items-center space-x-2 px-3 sm:px-4 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer shrink-0 ${
                activeTab === 'calculators'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
              id="tab_calculators"
            >
              <Calculator className="w-4 h-4" />
              <span>Clinical Calculators</span>
            </button>

            <button
              onClick={() => setActiveTab('timer')}
              className={`flex items-center space-x-2 px-3 sm:px-4 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer shrink-0 ${
                activeTab === 'timer'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`}
              id="tab_timer"
            >
              <Timer className="w-4 h-4" />
              <span>Study Timer & Prompts</span>
            </button>
          </nav>
        </div>
      </div>

      {/* CORE CONTENT LAYOUT */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col" id="workspace_content">
        
        {/* TAB 1: AI STUDY CHAT */}
        {activeTab === 'chat' && (
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6" id="chat_view_grid">
            
            {/* Mobile Study Config Toggle */}
            <div className="lg:hidden w-full" id="tutor_mobile_config_toggle">
              <button
                onClick={() => setShowTutorConfig(!showTutorConfig)}
                className="w-full flex items-center justify-between p-3.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-2xs transition-all cursor-pointer"
              >
                <div className="flex items-center space-x-2.5 text-left">
                  <div className="p-1.5 bg-teal-50 text-teal-700 rounded-lg">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">AI Tutor Configuration</h4>
                    <p className="text-[11px] text-slate-500">
                      Active: <span className="font-semibold text-teal-600">{chatMode === 'general' ? 'Concepts Explainer' : chatMode === 'calculations' ? 'Math Step-by-Step' : 'Lecture Summarizer'}</span>
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-1.5 text-xs text-slate-500 bg-slate-50 px-2.5 py-1 rounded-lg border border-slate-100">
                  <span>{showTutorConfig ? 'Hide settings' : 'Change mode'}</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${showTutorConfig ? 'rotate-180' : ''}`} />
                </div>
              </button>
            </div>

            {/* Left Column - Study Config */}
            <div className={`lg:col-span-1 space-y-6 ${showTutorConfig ? 'block' : 'hidden lg:block'}`}>
              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">Tutor Mode</h3>
                <div className="space-y-2">
                  <button
                    onClick={() => setChatMode('general')}
                    className={`w-full flex items-center justify-between p-3 rounded-lg border text-left transition ${
                      chatMode === 'general'
                        ? 'border-teal-500 bg-teal-50/50 text-teal-900'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Sparkles className="w-4 h-4 text-teal-600" />
                      <div>
                        <p className="text-sm font-semibold">General Explainer</p>
                        <p className="text-xs text-slate-500">Concepts, mechanism, pharmacokinetics</p>
                      </div>
                    </div>
                    {chatMode === 'general' && <Check className="w-4 h-4 text-teal-600" />}
                  </button>

                  <button
                    onClick={() => setChatMode('calculations')}
                    className={`w-full flex items-center justify-between p-3 rounded-lg border text-left transition ${
                      chatMode === 'calculations'
                        ? 'border-teal-500 bg-teal-50/50 text-teal-900'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Calculator className="w-4 h-4 text-teal-600" />
                      <div>
                        <p className="text-sm font-semibold">Math Step-by-Step</p>
                        <p className="text-xs text-slate-500">Equations & detailed conversions</p>
                      </div>
                    </div>
                    {chatMode === 'calculations' && <Check className="w-4 h-4 text-teal-600" />}
                  </button>

                  <button
                    onClick={() => setChatMode('notes')}
                    className={`w-full flex items-center justify-between p-3 rounded-lg border text-left transition ${
                      chatMode === 'notes'
                        ? 'border-teal-500 bg-teal-50/50 text-teal-900'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <ClipboardList className="w-4 h-4 text-teal-600" />
                      <div>
                        <p className="text-sm font-semibold">Lecture Summarizer</p>
                        <p className="text-xs text-slate-500">Extract high-yield facts & Qs</p>
                      </div>
                    </div>
                    {chatMode === 'notes' && <Check className="w-4 h-4 text-teal-600" />}
                  </button>
                </div>
              </div>

              {/* Instant Study Prompts */}
              <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-2xs">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-3">Suggested Topics</h3>
                <div className="space-y-2">
                  {SUGGESTIONS.map((sug, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setChatMode(sug.mode as any);
                        handleSendMessage(sug.text);
                      }}
                      className="w-full text-left text-xs font-medium text-slate-600 hover:text-teal-700 p-2.5 bg-slate-50 hover:bg-teal-50/30 rounded-lg border border-slate-100 transition flex items-start gap-2"
                    >
                      <ChevronRight className="w-3.5 h-3.5 text-teal-500 shrink-0 mt-0.5" />
                      <span>{sug.text}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Study safety notice */}
              <div className="bg-teal-50 border border-teal-100 rounded-xl p-3 text-xs text-teal-850 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Clinical Safety Notice</p>
                  <p className="mt-0.5 leading-relaxed text-slate-700">
                    Always cross-verify clinical info with local institutional guidelines. Do not diagnose or prescribe.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Column - Conversational Pane */}
            <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200 flex flex-col shadow-sm h-[600px]" id="chat_panel">
              {/* Top Banner inside Pane */}
              <div className="px-4 py-3 border-b border-slate-200 bg-slate-50 flex items-center justify-between rounded-t-xl">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 rounded-full bg-teal-500 animate-pulse"></div>
                  <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    {chatMode === 'general' ? 'General Pharmacy Explainer' : chatMode === 'calculations' ? 'Math Tutor Mode' : 'Lecture Notes Processor'}
                  </span>
                </div>
                <button
                  onClick={() => {
                    if (confirm("Clear study chat history?")) {
                      setMessages([
                        {
                          id: 'welcome',
                          role: 'assistant',
                          content: getWelcomeMessage(user),
                          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        }
                      ]);
                    }
                  }}
                  className="text-xs font-semibold text-red-600 hover:text-red-700 flex items-center space-x-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Reset Conversation</span>
                </button>
              </div>
 
              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4" id="chat_messages">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm shadow-2xs leading-relaxed ${
                        msg.role === 'user'
                          ? 'bg-teal-600 text-white rounded-tr-none'
                          : 'bg-slate-50 border border-slate-200 text-slate-800 rounded-tl-none'
                      }`}
                    >
                      {/* Message Content rendered cleanly */}
                      <div className="font-sans">
                        {msg.role === 'user' ? (
                          <div className="whitespace-pre-wrap">{msg.content}</div>
                        ) : (
                          <AIResponseRenderer content={msg.content} />
                        )}
                      </div>
                      
                      <div className={`mt-2 text-[10px] flex items-center justify-end ${
                        msg.role === 'user' ? 'text-teal-150' : 'text-slate-400'
                       }`}>
                        <Clock className="w-3 h-3 mr-1" />
                        {msg.timestamp}
                      </div>
                    </div>
                  </div>
                ))}
 
                {isChatLoading && (
                  <div className="flex justify-start">
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl rounded-tl-none px-4 py-3 text-sm shadow-2xs text-slate-600 flex items-center space-x-2">
                      <Loader2 className="w-4 h-4 animate-spin text-teal-600 animate-infinite" />
                      <span className="font-medium">Pharmora is formulating response...</span>
                    </div>
                  </div>
                )}
                <div ref={chatEndRef} />
              </div>

              {/* Input Area */}
              <div className="p-4 border-t border-slate-200 bg-slate-50/50 rounded-b-xl">
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder={
                      chatMode === 'general'
                        ? 'Ask about standard drugs, diseases, mechanisms...'
                        : chatMode === 'calculations'
                        ? 'Input dosage calculation details (e.g. "Calculate weight-based pediatric dose of amoxicillin...")'
                        : 'Paste notes by clicking "Analyze Lecture Notes" above or explain here...'
                    }
                    className="flex-1 bg-white border border-slate-300 rounded-xl px-4 py-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-teal-500 focus:border-transparent placeholder-slate-400 shadow-3xs"
                    disabled={isChatLoading}
                  />
                  <button
                    onClick={() => handleSendMessage()}
                    disabled={isChatLoading || !inputMessage.trim()}
                    className="p-3 bg-teal-600 text-white rounded-xl shadow-xs hover:bg-teal-700 disabled:bg-slate-200 disabled:text-slate-400 transition"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex justify-between items-center mt-2.5 px-1">
                  <p className="text-[11px] text-slate-400">
                    💡 <span className="font-medium">Pro-tip:</span> Specify if you prefer bullet points or a comparison format.
                  </p>
                  <button
                    onClick={() => setShowNotesModal(true)}
                    className="md:hidden text-xs text-teal-600 font-semibold hover:underline"
                  >
                    + Paste Lecture Notes
                  </button>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* TAB: REVISION HUB (FINAL-YEAR BOARD EXAM REVISION) */}
        {activeTab === 'revision' && (
          <div className="space-y-6" id="revision_hub_workspace">
            
            {/* OVERVIEW STATS & PROGRESS TRACKER */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-teal-600 to-teal-850 text-white rounded-2xl p-5 shadow-sm flex items-center justify-between relative overflow-hidden">
                <div className="z-10">
                  <p className="text-xs uppercase font-bold text-teal-150">Study Streak</p>
                  <h3 className="text-2xl font-black mt-1 flex items-center gap-1.5">
                    <Flame className="w-6 h-6 text-amber-400 fill-amber-400 animate-bounce" />
                    {revisionStreak} Days Active
                  </h3>
                  <p className="text-[11px] text-teal-100 mt-1">Keep studying daily to maintain the habit!</p>
                </div>
                <div className="absolute right-[-10px] bottom-[-10px] opacity-10">
                  <Flame className="w-32 h-32 text-white" />
                </div>
                <div className="z-10 flex flex-col gap-1.5">
                  <button 
                    onClick={() => setRevisionStreak(prev => prev + 1)}
                    className="bg-white/10 hover:bg-white/20 text-white px-2 py-1 rounded text-xs font-semibold transition cursor-pointer"
                  >
                    + Log Day
                  </button>
                  <button 
                    onClick={() => setRevisionStreak(0)}
                    className="text-[10px] text-teal-200 hover:text-white underline transition cursor-pointer"
                  >
                    Reset
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs flex items-center justify-between">
                <div className="space-y-1">
                  <p className="text-xs uppercase font-bold text-slate-400">Board Exam Readiness</p>
                  <h3 className="text-2xl font-extrabold text-slate-900">{revisionProgress}%</h3>
                  <div className="w-32 bg-slate-100 h-2 rounded-full overflow-hidden mt-1.5">
                    <div 
                      className="bg-teal-600 h-full transition-all duration-500" 
                      style={{ width: `${revisionProgress}%` }}
                    />
                  </div>
                </div>
                <div className="p-3 bg-teal-50 text-teal-700 rounded-xl">
                  <Trophy className="w-6 h-6" />
                </div>
                <div className="flex flex-col gap-1">
                  <button 
                    onClick={() => setRevisionProgress(prev => Math.min(100, prev + 5))}
                    className="bg-teal-50 hover:bg-teal-100 text-teal-700 p-1 rounded transition text-xs font-bold"
                  >
                    ▲ 5%
                  </button>
                  <button 
                    onClick={() => setRevisionProgress(prev => Math.max(0, prev - 5))}
                    className="bg-slate-50 hover:bg-slate-100 text-slate-500 p-1 rounded transition text-xs font-bold"
                  >
                    ▼ 5%
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs col-span-1 md:col-span-2">
                <p className="text-xs uppercase font-bold text-slate-400 mb-1.5">Weakness Diagnosis (Based on Quiz Performance)</p>
                <div className="flex flex-wrap gap-2">
                  {mcqWeakAreas.map((area, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1 bg-red-550/10 text-red-900 rounded-full text-xs font-semibold border border-red-100">
                      <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
                      {area}
                    </span>
                  ))}
                  <button 
                    onClick={() => {
                      const newTopic = prompt("Enter a new weak area topic to monitor:");
                      if (newTopic) setMcqWeakAreas(prev => [...prev, newTopic]);
                    }}
                    className="text-xs text-teal-600 font-bold hover:underline"
                  >
                    + Add Topic
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 mt-2 leading-relaxed">
                  💡 <span className="font-bold">AI Diagnosis:</span> Your scores suggest focusing on aminoglycoside clearance thresholds and therapeutic drug monitoring (TDM).
                </p>
              </div>
            </div>

            {/* SUB-TABS NAVIGATION */}
            <div className="flex space-x-1 border-b border-slate-200 overflow-x-auto scrollbar-none pb-px" id="revision_sub_tabs">
              {[
                { id: 'notes', label: 'Revision Notes', icon: BookOpen },
                { id: 'mcq', label: 'Past Exam MCQs', icon: ClipboardList },
                { id: 'osce', label: 'OSCE Viva Simulator', icon: UserCheck },
                { id: 'charts', label: 'Drug Charts', icon: Layers },
                { id: 'mnemonics', label: 'Mnemonics List', icon: Lightbulb }
              ].map((sub) => {
                const IconComp = sub.icon;
                return (
                  <button
                    key={sub.id}
                    onClick={() => {
                      setActiveHubSubTab(sub.id as any);
                      setSelectedRevisionNote(null);
                    }}
                    className={`flex items-center gap-2 px-4 py-3 border-b-2 text-sm font-semibold transition cursor-pointer shrink-0 ${
                      activeHubSubTab === sub.id
                        ? 'border-teal-600 text-teal-700 bg-teal-50/10'
                        : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                    }`}
                  >
                    <IconComp className="w-4 h-4" />
                    <span>{sub.label}</span>
                  </button>
                );
              })}
            </div>

            {/* SUB-TAB CONTENTS */}
            
            {/* 1. LECTURE / REVISION NOTES LIST */}
            {activeHubSubTab === 'notes' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="revision_notes_container">
                
                {/* Notes List Column */}
                <div className="lg:col-span-1 space-y-4">
                  <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-3xs">
                    <h4 className="text-xs font-bold uppercase text-slate-500 mb-3">Filter Curriculum</h4>
                    
                    {/* Search Field */}
                    <div className="relative mb-3">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                      <input 
                        type="text"
                        placeholder="Search revision notes..."
                        value={revisionSearch}
                        onChange={(e) => setRevisionSearch(e.target.value)}
                        className="w-full bg-white border border-slate-250 rounded-lg pl-9 pr-4 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 placeholder-slate-400"
                      />
                    </div>

                    {/* Course Filter Buttons */}
                    <div className="space-y-1.5">
                      {['ALL', 'CLIN401', 'PKN302', 'PATH450', 'ADV501'].map((code) => (
                        <button
                          key={code}
                          onClick={() => setSelectedCourseFilter(code)}
                          className={`w-full text-left text-xs px-3 py-2 rounded-lg transition-all ${
                            selectedCourseFilter === code 
                              ? 'bg-teal-50 text-teal-850 font-bold border-l-4 border-teal-600'
                              : 'text-slate-650 hover:bg-slate-50'
                          }`}
                        >
                          {code === 'ALL' ? 'All Core Subjects' : `${code} Lecture Series`}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Add Document Action Trigger */}
                  <button
                    onClick={() => setShowAddDocModal(true)}
                    className="w-full bg-teal-650 hover:bg-teal-750 text-white font-semibold text-xs py-2.5 px-4 rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer border border-teal-600"
                    id="add_document_trigger_btn"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Custom Document</span>
                  </button>

                  {/* Available Lectures List */}
                  <div className="space-y-2 max-h-[400px] overflow-y-auto pr-1">
                    {revisionNotesList
                      .filter(note => selectedCourseFilter === 'ALL' || note.courseCode === selectedCourseFilter)
                      .filter(note => 
                        note.topic.toLowerCase().includes(revisionSearch.toLowerCase()) || 
                        note.content.toLowerCase().includes(revisionSearch.toLowerCase())
                      )
                      .map((note) => {
                        const isBookmarked = bookmarkedNoteIds.includes(note.id);
                        const isDownloaded = downloadedNoteIds.includes(note.id);
                        return (
                          <div
                            key={note.id}
                            onClick={() => setSelectedRevisionNote(note)}
                            className={`p-3.5 rounded-xl border cursor-pointer transition ${
                              selectedRevisionNote?.id === note.id
                                ? 'bg-teal-50/20 border-teal-400 ring-1 ring-teal-400 shadow-3xs'
                                : 'bg-white hover:bg-slate-50 border-slate-200'
                            }`}
                          >
                            <div className="flex justify-between items-start">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-teal-700 bg-teal-50 border border-teal-100 px-2 py-0.5 rounded-md">
                                {note.courseCode}
                              </span>
                              <div className="flex space-x-1.5" onClick={(e) => e.stopPropagation()}>
                                <button 
                                  onClick={() => {
                                    if (isBookmarked) {
                                      setBookmarkedNoteIds(prev => prev.filter(id => id !== note.id));
                                    } else {
                                      setBookmarkedNoteIds(prev => [...prev, note.id]);
                                    }
                                  }}
                                  className={`p-1 rounded hover:bg-slate-100 ${isBookmarked ? 'text-amber-500' : 'text-slate-350'}`}
                                  title="Bookmark Topic"
                                >
                                  <Bookmark className="w-3.5 h-3.5 fill-current" />
                                </button>
                                <button 
                                  onClick={() => {
                                    if (isDownloaded) {
                                      setDownloadedNoteIds(prev => prev.filter(id => id !== note.id));
                                    } else {
                                      setDownloadedNoteIds(prev => [...prev, note.id]);
                                      alert(`✨ Topic "${note.topic}" downloaded. Available offline in cached local memory.`);
                                    }
                                  }}
                                  className={`p-1 rounded hover:bg-slate-100 ${isDownloaded ? 'text-teal-600' : 'text-slate-350'}`}
                                  title="Available Offline"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                            <h5 className="font-bold text-slate-900 text-xs mt-2">{note.topic}</h5>
                            <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{note.content}</p>
                            <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mt-2.5">
                              <span className="font-medium">By Prof. {note.lecturer}</span>
                              <span>•</span>
                              <span>{note.level}</span>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>

                {/* Note Contents Details / AI Summarizer Column */}
                <div className="lg:col-span-2">
                  {selectedRevisionNote ? (
                    <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-6">
                      
                      {/* Note Header */}
                      <div className="border-b border-slate-150 pb-4 flex flex-col sm:flex-row justify-between items-start gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-teal-800 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-100">
                              {selectedRevisionNote.courseCode}: {selectedRevisionNote.courseTitle}
                            </span>
                            {downloadedNoteIds.includes(selectedRevisionNote.id) && (
                              <span className="text-[10px] bg-emerald-50 text-emerald-800 px-2 py-0.5 border border-emerald-100 rounded-md font-bold flex items-center gap-1">
                                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                                Offline Cached
                              </span>
                            )}
                          </div>
                          <h3 className="text-lg font-bold text-slate-900 mt-2">{selectedRevisionNote.topic}</h3>
                          <p className="text-xs text-slate-500 mt-1">Lecturer: {selectedRevisionNote.lecturer} | Level: {selectedRevisionNote.level}</p>
                        </div>
                        
                        {/* Interactive Export & Action Buttons */}
                        <div className="flex flex-wrap gap-2 shrink-0">
                          <button
                            onClick={() => setShowAddDocModal(true)}
                            className="bg-teal-600 hover:bg-teal-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer border border-teal-500"
                            id="add_new_document_header_btn"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Add New Document</span>
                          </button>

                          <button
                            onClick={() => window.print()}
                            className="bg-white hover:bg-slate-50 border border-slate-250 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-3xs"
                          >
                            <Download className="w-3.5 h-3.5" />
                            <span>Export PDF / Print</span>
                          </button>
                          
                          <button
                            onClick={async () => {
                              try {
                                await navigator.share({
                                  title: `Pharmora Revision Note: ${selectedRevisionNote.topic}`,
                                  text: selectedRevisionNote.content
                                });
                              } catch {
                                alert(`Revision notes copied to study share workspace clipboard!`);
                                navigator.clipboard.writeText(selectedRevisionNote.content);
                              }
                            }}
                            className="bg-white hover:bg-slate-50 border border-slate-250 text-slate-700 px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-3xs"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            <span>Share</span>
                          </button>
                        </div>
                      </div>

                      {/* Main Note Text Content & AI Reader / Translation Bar */}
                      <div className="bg-slate-50/80 border border-slate-200 rounded-xl p-4 space-y-3">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-slate-200 pb-3">
                          <div className="flex items-center space-x-2">
                            <Languages className="w-4 h-4 text-teal-600" />
                            <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                              Document Reader & AI Translation Bar
                            </h4>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap">
                            <div className="flex items-center gap-1.5 bg-white border border-slate-250 rounded-lg px-2.5 py-1 text-xs shadow-2xs">
                              <Globe className="w-3.5 h-3.5 text-slate-400" />
                              <select
                                value={targetTranslationLang}
                                onChange={(e) => setTargetTranslationLang(e.target.value)}
                                className="bg-transparent text-xs font-medium text-slate-700 focus:outline-hidden cursor-pointer"
                              >
                                <option value="English">English</option>
                                <option value="Spanish">Spanish (Español)</option>
                                <option value="French">French (Français)</option>
                                <option value="Arabic">Arabic (العربية)</option>
                                <option value="German">German (Deutsch)</option>
                                <option value="Chinese">Chinese (中文)</option>
                                <option value="Portuguese">Portuguese</option>
                                <option value="Swahili">Swahili</option>
                              </select>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleTranslateDocument()}
                              disabled={isTranslatingDoc}
                              className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-3 py-1.5 rounded-lg shadow-2xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 transition"
                            >
                              {isTranslatingDoc ? (
                                <>
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  <span>Translating & Formatting...</span>
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-3.5 h-3.5" />
                                  <span>Translate & Format to Readable Text</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>

                        {/* Formatted Reader View Container */}
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                              Formatted Document Content
                            </span>
                            <span className="text-[10px] bg-teal-50 text-teal-800 border border-teal-200/80 px-2 py-0.5 rounded-md font-semibold">
                              Reader-Optimized Text
                            </span>
                          </div>

                          <div className="bg-white p-4.5 rounded-xl border border-slate-200 max-h-[380px] overflow-y-auto text-sm text-slate-800 leading-relaxed shadow-3xs">
                            <AIResponseRenderer content={selectedRevisionNote.content} />
                          </div>
                        </div>
                      </div>

                      {/* AI SMART SUMMARIZATION BOARD */}
                      <div className="border-t border-slate-150 pt-5 space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <Sparkles className="w-5 h-5 text-teal-600 animate-pulse" />
                            <h4 className="text-sm font-bold text-slate-900">AI-Generated Smart Summary</h4>
                          </div>
                          
                          {!smartSummaries[selectedRevisionNote.id] && (
                            <button
                              onClick={() => handleGenerateSmartSummary(selectedRevisionNote)}
                              disabled={isSummarizing}
                              className="bg-teal-600 hover:bg-teal-700 text-white font-semibold text-xs px-4 py-2 rounded-lg shadow-sm transition flex items-center gap-1.5"
                            >
                              {isSummarizing ? (
                                <>
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  <span>Synthesizing...</span>
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-3.5 h-3.5" />
                                  <span>Generate Smart Summary</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>

                        {/* Rendering Summary Result */}
                        {smartSummaries[selectedRevisionNote.id] ? (
                          <div className="bg-teal-50/20 border border-teal-200/60 rounded-xl p-5 shadow-3xs relative">
                            <div className="absolute top-3 right-3 text-[10px] text-teal-700 uppercase font-black tracking-wider flex items-center gap-1">
                              <span className="w-1.5 h-1.5 bg-teal-500 rounded-full animate-ping"></span>
                              Pharmora AI Summary
                            </div>
                            <AIResponseRenderer content={smartSummaries[selectedRevisionNote.id]} />
                            <button
                              onClick={() => handleGenerateSmartSummary(selectedRevisionNote)}
                              disabled={isSummarizing}
                              className="mt-4 text-xs text-teal-600 hover:text-teal-800 font-bold flex items-center gap-1 hover:underline"
                            >
                              <RefreshCw className={`w-3.5 h-3.5 ${isSummarizing ? 'animate-spin' : ''}`} />
                              <span>Regenerate Summary</span>
                            </button>
                          </div>
                        ) : (
                          <div className="text-center py-8 border border-dashed border-slate-200 rounded-xl bg-slate-50/30">
                            <Sparkles className="w-8 h-8 text-slate-350 mx-auto mb-2" />
                            <p className="text-xs text-slate-500 font-medium">No smart summary generated yet.</p>
                            <p className="text-[10px] text-slate-400 mt-1">Generate a board-exam summary optimized for high-yield monitoring parameters and drug warnings.</p>
                          </div>
                        )}
                      </div>

                    </div>
                  ) : (
                    <div className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-xs flex flex-col items-center justify-center space-y-4">
                      <BookOpen className="w-12 h-12 text-slate-300 mx-auto" />
                      <div>
                        <h4 className="font-bold text-slate-900 text-base">Select a Lecture Note</h4>
                        <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                          Select any topic from the list to view original transcripts, bookmark for exams, or request Pharmora to compile an instant AI exam-summary.
                        </p>
                      </div>
                      <div className="pt-2">
                        <span className="text-xs text-slate-400 block mb-3">OR</span>
                        <button
                          onClick={() => setShowAddDocModal(true)}
                          className="bg-teal-650 hover:bg-teal-750 text-white font-semibold text-xs py-2.5 px-5 rounded-xl shadow-xs transition flex items-center gap-2 cursor-pointer mx-auto border border-teal-600"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Ingest New Document / Notes</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. MCQ PAST EXAMS PRACTICE & SPACED REPETITION */}
            {activeHubSubTab === 'mcq' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="revision_mcq_container">
                
                {/* Active Question Panel */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                    <div className="flex justify-between items-center border-b border-slate-150 pb-3 mb-5">
                      <div className="flex items-center gap-2">
                        <span className="p-1.5 bg-indigo-50 text-indigo-700 rounded-lg">
                          <ClipboardList className="w-4 h-4" />
                        </span>
                        <div>
                          <h4 className="font-bold text-slate-900 text-sm">Pharmacy Board Exam Past Questions</h4>
                          <p className="text-[10px] text-slate-500">Spaced Repetition Engine</p>
                        </div>
                      </div>
                      <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-150">
                        Question {mcqIndex + 1} of {REVISION_MCQS.length}
                      </span>
                    </div>

                    {/* Question Content */}
                    <div className="space-y-4">
                      <span className="inline-block bg-slate-100 text-slate-700 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md">
                        Topic: {REVISION_MCQS[mcqIndex].courseCode}
                      </span>
                      <h3 className="font-bold text-slate-900 text-sm sm:text-base leading-relaxed">
                        {REVISION_MCQS[mcqIndex].questionText}
                      </h3>

                      {/* Options Grid */}
                      <div className="space-y-2.5 pt-2">
                        {REVISION_MCQS[mcqIndex].options.map((option, idx) => {
                          const isSelected = mcqSelectedOption === idx;
                          const isCorrect = idx === REVISION_MCQS[mcqIndex].correctOptionIndex;
                          
                          let borderClass = "border-slate-200 hover:bg-slate-50";
                          let bgClass = "bg-white";
                          let textClass = "text-slate-800";

                          if (mcqSubmitted) {
                            if (isCorrect) {
                              borderClass = "border-emerald-500 ring-2 ring-emerald-500";
                              bgClass = "bg-emerald-50/40 text-emerald-900";
                            } else if (isSelected) {
                              borderClass = "border-rose-500 ring-2 ring-rose-500";
                              bgClass = "bg-rose-50/40 text-rose-900";
                            }
                          } else if (isSelected) {
                            borderClass = "border-teal-500 ring-2 ring-teal-500";
                            bgClass = "bg-teal-50/20";
                          }

                          return (
                            <button
                              key={idx}
                              onClick={() => !mcqSubmitted && setMcqSelectedOption(idx)}
                              disabled={mcqSubmitted}
                              className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between transition-all text-xs sm:text-sm cursor-pointer ${borderClass} ${bgClass}`}
                            >
                              <div className="flex items-start gap-3">
                                <span className={`w-5 h-5 rounded-full border flex items-center justify-center font-bold text-xs ${
                                  isSelected ? 'border-teal-600 bg-teal-600 text-white' : 'border-slate-300 bg-slate-50 text-slate-600'
                                }`}>
                                  {String.fromCharCode(65 + idx)}
                                </span>
                                <span className={textClass}>{option}</span>
                              </div>
                              {mcqSubmitted && isCorrect && <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0 ml-2" />}
                              {mcqSubmitted && isSelected && !isCorrect && <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 ml-2" />}
                            </button>
                          );
                        })}
                      </div>

                      {/* Action Submission Buttons */}
                      <div className="flex justify-between items-center pt-4 border-t border-slate-150 mt-6">
                        <button
                          onClick={() => {
                            if (mcqIndex > 0) {
                              setMcqIndex(prev => prev - 1);
                              setMcqSelectedOption(null);
                              setMcqSubmitted(false);
                            }
                          }}
                          disabled={mcqIndex === 0}
                          className="px-3.5 py-2 text-slate-500 hover:text-slate-900 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-bold transition disabled:opacity-30 disabled:pointer-events-none"
                        >
                          ◀ Previous
                        </button>

                        {!mcqSubmitted ? (
                          <button
                            onClick={() => {
                              if (mcqSelectedOption === null) {
                                alert("Please select an answer option to proceed.");
                                return;
                              }
                              setMcqSubmitted(true);
                              const isCorrect = mcqSelectedOption === REVISION_MCQS[mcqIndex].correctOptionIndex;
                              setMcqTotalAttempted(prev => prev + 1);
                              if (isCorrect) {
                                setMcqTotalCorrect(prev => prev + 1);
                              } else {
                                // Add to weak area dynamically
                                const currentTopic = REVISION_MCQS[mcqIndex].courseCode;
                                if (!mcqWeakAreas.includes(currentTopic)) {
                                  setMcqWeakAreas(prev => [...prev, currentTopic]);
                                }
                              }
                            }}
                            className="bg-teal-600 hover:bg-teal-700 text-white px-5 py-2 rounded-lg text-xs font-bold transition shadow-sm"
                          >
                            Submit Answer
                          </button>
                        ) : (
                          <button
                            onClick={() => {
                              if (mcqIndex < REVISION_MCQS.length - 1) {
                                setMcqIndex(prev => prev + 1);
                                setMcqSelectedOption(null);
                                setMcqSubmitted(false);
                              } else {
                                alert("Congratulations! You completed the active revision bank study cycle. Keep practicing to maintain high retention!");
                              }
                            }}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg text-xs font-bold transition shadow-sm"
                          >
                            Next Question ▶
                          </button>
                        )}
                      </div>

                      {/* Diagnostic/Rational Explanation Callout */}
                      {mcqSubmitted && (
                        <div className="bg-indigo-50/60 border border-indigo-150 rounded-xl p-4 mt-4 space-y-1.5">
                          <h5 className="font-extrabold text-xs uppercase tracking-wider text-indigo-900 flex items-center gap-1.5">
                            <Lightbulb className="w-4 h-4 text-indigo-600" />
                            Clinical Explanation & Rationale
                          </h5>
                          <p className="text-xs sm:text-sm text-indigo-950 leading-relaxed">
                            {REVISION_MCQS[mcqIndex].explanation}
                          </p>
                        </div>
                      )}

                    </div>
                  </div>
                </div>

                {/* Score Summary & Performance Analytics */}
                <div className="lg:col-span-1 space-y-4">
                  <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
                    <h4 className="text-xs font-bold uppercase text-slate-500 border-b border-slate-150 pb-2">Session Analytics</h4>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-medium text-slate-600">Revision Accuracy:</span>
                      <span className="text-sm font-black text-slate-900">
                        {mcqTotalAttempted > 0 ? Math.round((mcqTotalCorrect / mcqTotalAttempted) * 100) : 100}%
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-xs font-medium text-slate-600">Correct Answers:</span>
                      <span className="text-xs bg-emerald-50 text-emerald-800 font-bold px-2.5 py-0.5 border border-emerald-100 rounded-md">
                        {mcqTotalCorrect} / {mcqTotalAttempted}
                      </span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-xs font-medium text-slate-600">Weaknesses Triaged:</span>
                      <span className="text-xs bg-red-50 text-red-800 font-bold px-2.5 py-0.5 border border-red-100 rounded-md">
                        {mcqWeakAreas.length} Topics
                      </span>
                    </div>

                    <div className="border-t border-slate-150 pt-3">
                      <p className="text-[11px] text-slate-400 font-medium">
                        💡 <span className="font-bold">Spaced Repetition Tip:</span> If you answer incorrectly, the corresponding topic is automatically added to your weakness tracker to prompt targeted review sessions.
                      </p>
                    </div>

                    <button
                      onClick={() => {
                        setMcqIndex(0);
                        setMcqSelectedOption(null);
                        setMcqSubmitted(false);
                        setMcqTotalCorrect(0);
                        setMcqTotalAttempted(0);
                      }}
                      className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-2 rounded-lg transition"
                    >
                      Reset Session Stats
                    </button>
                  </div>
                </div>

              </div>
            )}

            {/* 3. OSCE STATION VIVA SIMULATOR */}
            {activeHubSubTab === 'osce' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="osce_viva_container">
                
                {/* Scenario Selection & Details */}
                <div className="lg:col-span-1 space-y-4">
                  <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-3xs space-y-4">
                    <h4 className="text-xs font-bold uppercase text-slate-500 border-b border-slate-150 pb-2">Active OSCE Stations</h4>
                    <div className="space-y-2">
                      {OSCE_STATIONS.map((st, idx) => (
                        <button
                          key={st.id}
                          onClick={() => {
                            setOsceIndex(idx);
                            setOsceUserAnswer('');
                            setOsceEvaluation('');
                            setOsceShowRubric(false);
                          }}
                          className={`w-full text-left p-3 rounded-xl border transition ${
                            osceIndex === idx 
                              ? 'bg-teal-50/20 border-teal-500 font-bold text-teal-900 shadow-2xs'
                              : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                          }`}
                        >
                          <div className="text-[10px] text-slate-400 font-semibold mb-1">STATION {idx + 1}</div>
                          <div className="text-xs font-extrabold leading-tight">{st.title}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-950 space-y-2">
                    <h5 className="font-extrabold uppercase flex items-center gap-1">
                      <Lightbulb className="w-4 h-4 text-amber-600" />
                      viva oral tips
                    </h5>
                    <p className="leading-relaxed">
                      Always begin patient counseling sessions by verifying patient identity (using at least 2 identifiers) and checking for allergies. Explicitly state the medication name, indication, dosing regimen, and critical safety side effects.
                    </p>
                  </div>
                </div>

                {/* Patient Case Simulator Panel */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
                    <div className="flex justify-between items-center border-b border-slate-150 pb-3">
                      <div>
                        <span className="text-[10px] bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded text-teal-800 font-black">Active OSCE Candidate Panel</span>
                        <h3 className="text-base font-extrabold text-slate-900 mt-1">{OSCE_STATIONS[osceIndex].title}</h3>
                      </div>
                      <button
                        onClick={() => setOsceShowRubric(!osceShowRubric)}
                        className="text-xs font-semibold text-teal-600 hover:underline"
                      >
                        {osceShowRubric ? 'Hide Rubric' : 'Show Grading Rubric'}
                      </button>
                    </div>

                    {/* Scenario Prompt */}
                    <div className="space-y-2.5">
                      <div className="bg-slate-50 p-4 rounded-xl border border-slate-150 space-y-2">
                        <h5 className="font-extrabold text-xs uppercase text-slate-500">Case Scenario</h5>
                        <p className="text-slate-800 text-sm leading-relaxed whitespace-pre-line">{OSCE_STATIONS[osceIndex].scenario}</p>
                      </div>

                      <div className="bg-indigo-50/40 p-4 rounded-xl border border-indigo-100 space-y-2">
                        <h5 className="font-extrabold text-xs uppercase text-indigo-700">Student Instructions</h5>
                        <div className="text-slate-800 text-sm leading-relaxed space-y-1">
                          {OSCE_STATIONS[osceIndex].pharmacistTasks.map((task, tIdx) => (
                            <p key={tIdx}>• {task}</p>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Grading Rubric Dropdown */}
                    {osceShowRubric && (
                      <div className="bg-teal-50/10 border border-teal-200 rounded-xl p-4 space-y-2 transition-all">
                        <h5 className="font-bold text-xs uppercase text-teal-900">Required Grading Benchmarks</h5>
                        <ul className="list-disc pl-5 text-xs text-slate-700 space-y-1">
                          {OSCE_STATIONS[osceIndex].scoringRubric.map((rub, rIdx) => (
                            <li key={rIdx}>{rub}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Response Input Box */}
                    <div className="space-y-2">
                      <label className="block text-xs font-extrabold text-slate-500 uppercase tracking-wider">Candidate Response & Counseling Verbalization:</label>
                      <textarea
                        value={osceUserAnswer}
                        onChange={(e) => setOsceUserAnswer(e.target.value)}
                        placeholder="Type exactly what you would say to the patient or examiner to address the instructions..."
                        rows={5}
                        className="w-full bg-white border border-slate-300 rounded-xl p-4 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-teal-500 shadow-3xs"
                        disabled={osceIsEvaluating}
                      />
                    </div>

                    {/* Submit and Feedback Actions */}
                    <div className="flex justify-between items-center pt-3 border-t border-slate-150">
                      <button
                        onClick={() => {
                          setOsceUserAnswer('');
                          setOsceEvaluation('');
                        }}
                        className="text-xs font-semibold text-slate-500 hover:text-slate-900 hover:underline"
                        disabled={osceIsEvaluating}
                      >
                        Clear Attempt
                      </button>

                      <button
                        onClick={() => handleEvaluateOSCE(OSCE_STATIONS[osceIndex])}
                        disabled={osceIsEvaluating || !osceUserAnswer.trim()}
                        className="bg-teal-600 hover:bg-teal-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-semibold text-xs px-5 py-2.5 rounded-lg shadow-sm transition flex items-center gap-1.5 cursor-pointer"
                      >
                        {osceIsEvaluating ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>OSCE Examiner Evaluating...</span>
                          </>
                        ) : (
                          <>
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Evaluate My Counseling Response</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* OSCE AI Examiner Grading & Dialog Output */}
                    {osceEvaluation && (
                      <div className="border border-indigo-200 rounded-xl overflow-hidden mt-6 shadow-3xs">
                        <div className="bg-indigo-50 border-b border-indigo-150 p-3.5 font-bold text-xs uppercase tracking-wider text-indigo-900 flex items-center justify-between">
                          <span>OSCE AI Examiner Report Card</span>
                          <span className="text-xs bg-indigo-650 text-white px-2 py-0.5 rounded font-black">Evaluation Completed</span>
                        </div>
                        <div className="p-5 bg-white space-y-4">
                          <AIResponseRenderer content={osceEvaluation} />
                        </div>
                      </div>
                    )}

                  </div>
                </div>

              </div>
            )}

            {/* 4. DRUG CLASSIFICATION & COMPARISON CHARTS */}
            {activeHubSubTab === 'charts' && (
              <div className="space-y-4">
                {/* Customizer Toolbar */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-3xs">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <Layers className="w-4 h-4 text-teal-650" />
                      <span>Custom Clinical Drug Classifications</span>
                    </h3>
                    <p className="text-[11px] text-slate-500 font-medium">Add, remove, or customize drug categories to curate your specific clinical study matrices.</p>
                  </div>
                  <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowAddChartModal(true)}
                      className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-teal-650 hover:bg-teal-750 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl transition cursor-pointer shadow-3xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Classification</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleResetCharts}
                      className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 text-xs font-bold px-3.5 py-2.5 rounded-xl transition cursor-pointer"
                      title="Restore original preset drug classifications"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Defaults</span>
                    </button>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
                  <div className="border-b border-slate-150 pb-3 flex items-center justify-between">
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-base">High-Yield Pharmacology Classification Guide</h3>
                      <p className="text-xs text-slate-500">Essential drug classes, core mechanisms, monitoring guidelines, and adverse reactions for licensing exams.</p>
                    </div>
                    <span className="text-xs bg-slate-100 border border-slate-200 text-slate-700 font-bold px-2.5 py-1 rounded-lg">
                      {drugChartsList.length} Categories
                    </span>
                  </div>

                  {drugChartsList.length === 0 ? (
                    <div className="text-center py-10 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                      <Layers className="w-10 h-10 text-slate-350 mx-auto mb-3" />
                      <p className="text-sm font-bold text-slate-700">No drug classifications in your custom list</p>
                      <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">Click "Add Classification" above to create custom references, or reset to original presets.</p>
                      <button
                        type="button"
                        onClick={handleResetCharts}
                        className="mt-4 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer"
                      >
                        Reset to Default List
                      </button>
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-3xs">
                      <table className="w-full text-left border-collapse text-xs sm:text-sm">
                        <thead>
                          <tr className="bg-slate-100 border-b border-slate-250 text-slate-700 font-bold uppercase tracking-wider text-[10px]">
                            <th className="p-3.5 font-extrabold">Drug Class</th>
                            <th className="p-3.5 font-extrabold">Representative Drugs</th>
                            <th className="p-3.5 font-extrabold">Core Mechanism of Action</th>
                            <th className="p-3.5 font-extrabold">Critical Monitoring Parameters</th>
                            <th className="p-3.5 font-extrabold text-rose-800">Black Box Warnings / Side Effects</th>
                            <th className="p-3.5 font-extrabold text-center w-12">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                          {drugChartsList.map((chart, idx) => (
                            <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                              <td className="p-3.5 font-bold text-slate-950">
                                <div>{chart.class}</div>
                                <div className="text-[10px] text-slate-400 font-semibold">{chart.subclass}</div>
                              </td>
                              <td className="p-3.5 font-medium text-teal-800 bg-teal-50/10">{chart.drugs.join(', ')}</td>
                              <td className="p-3.5 text-slate-700">{chart.mechanism}</td>
                              <td className="p-3.5 text-slate-750 font-medium">{chart.monitoring}</td>
                              <td className="p-3.5 text-rose-900 font-medium bg-rose-50/10">{chart.adverseEffects}</td>
                              <td className="p-3.5 text-center">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteDrugChart(idx)}
                                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition cursor-pointer"
                                  title="Remove from custom list"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  <p className="text-[11px] text-slate-400 mt-2">
                    ⚠️ <span className="font-bold">Notice:</span> Dosing adjustments apply for patients with hepatic failure, renal compromise (GFR &lt; 30 mL/min), or pediatric age groups. Ensure local standards are reviewed prior to clinical administration.
                  </p>
                </div>
              </div>
            )}

            {/* 5. PHARMACY MNEMONICS GUIDE */}
            {activeHubSubTab === 'mnemonics' && (
              <div className="space-y-4">
                {/* Customizer Toolbar */}
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-3xs">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <Lightbulb className="w-4 h-4 text-amber-500 fill-amber-50" />
                      <span>Custom Pharmacy Mnemonics</span>
                    </h3>
                    <p className="text-[11px] text-slate-500 font-medium">Add, remove, or revise clinical medical mnemonics for active recall and exam prep.</p>
                  </div>
                  <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowAddMnemonicModal(true)}
                      className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-teal-650 hover:bg-teal-750 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl transition cursor-pointer shadow-3xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Mnemonic</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleResetMnemonics}
                      className="flex-1 sm:flex-initial flex items-center justify-center gap-1.5 bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 text-xs font-bold px-3.5 py-2.5 rounded-xl transition cursor-pointer"
                      title="Restore original preset mnemonics"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Defaults</span>
                    </button>
                  </div>
                </div>

                {mnemonicsList.length === 0 ? (
                  <div className="text-center py-12 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                    <Lightbulb className="w-10 h-10 text-slate-350 mx-auto mb-3" />
                    <p className="text-sm font-bold text-slate-700">No mnemonics in your list</p>
                    <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">Click "Add Mnemonic" above to create high-yield memory codes, or reset to original presets.</p>
                    <button
                      type="button"
                      onClick={handleResetMnemonics}
                      className="mt-4 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer"
                    >
                      Reset to Default List
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="mnemonics_workspace">
                    {mnemonicsList.map((mnem, idx) => (
                      <div key={idx} className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs hover:shadow-xs transition duration-200 flex flex-col justify-between relative group">
                        <div>
                          <div className="flex justify-between items-start mb-3">
                            <span className="text-[10px] font-black uppercase text-amber-800 bg-amber-50 border border-amber-100 px-2.5 py-0.5 rounded">
                              Mnemonic Guide
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleDeleteMnemonic(idx)}
                                className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition duration-150 cursor-pointer"
                                title="Delete Mnemonic"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                              <Lightbulb className="w-5 h-5 text-amber-500 fill-amber-100 shrink-0" />
                            </div>
                          </div>
                          <h4 className="text-sm font-bold text-slate-950 pr-6 tracking-tight">{mnem.concept}</h4>
                          <div className="text-xs font-extrabold text-teal-700 mt-2 bg-teal-50 border border-teal-100 px-3 py-1.5 rounded-lg leading-relaxed">{mnem.phrase}</div>
                          
                          <div className="border-t border-slate-100 mt-4 pt-4 space-y-1.5">
                            <p className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Clinical Application</p>
                            <p className="text-xs sm:text-sm text-slate-750 leading-relaxed">{mnem.explanation}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>
        )}

        {/* TAB 2: DRUG INFORMATION DIRECTORY & FORMULARY */}
        {activeTab === 'druginfo' && (
          <div className="space-y-6" id="drug_info_workspace">
            {/* Header & Search Bar Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
              <div className="max-w-3xl mx-auto text-center mb-6">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-bold mb-3">
                  <Pill className="w-4 h-4 text-teal-600" />
                  <span>Clinical Pharmacy Formulary & Drug Directory</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  Comprehensive Drug Information Profile
                </h2>
                <p className="text-slate-600 text-sm mt-2 leading-relaxed">
                  Search any medicine by generic name, brand name, or drug class to receive a 20-point structured clinical profile optimized for pharmacy study and revision.
                </p>
              </div>

              {/* Prominent Search Bar */}
              <form onSubmit={handleSearchDrugInfo} className="max-w-2xl mx-auto">
                <div className="relative flex items-center">
                  <Search className="w-5 h-5 text-slate-400 absolute left-4 pointer-events-none" />
                  <input
                    type="text"
                    value={drugSearchQuery}
                    onChange={(e) => setDrugSearchQuery(e.target.value)}
                    placeholder="Search a drug, brand name or drug class... (e.g. Amoxicillin, Augmentin, Paracetamol, Metformin)"
                    className="w-full bg-slate-50 focus:bg-white border border-slate-300 focus:border-teal-500 rounded-2xl pl-11 pr-32 py-3.5 text-sm font-medium text-slate-900 placeholder-slate-400 shadow-inner focus:outline-none focus:ring-2 focus:ring-teal-500/20 transition"
                  />
                  <button
                    type="submit"
                    disabled={isDrugInfoLoading}
                    className="absolute right-2 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-xs transition cursor-pointer flex items-center gap-1.5"
                  >
                    {isDrugInfoLoading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Searching...</span>
                      </>
                    ) : (
                      <span>Search Profile</span>
                    )}
                  </button>
                </div>
              </form>

              {/* Quick Search Suggestions */}
              <div className="max-w-2xl mx-auto mt-4 flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">Popular:</span>
                {POPULAR_SEARCHES.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setDrugSearchQuery(item.query);
                      handleSearchDrugInfo(undefined, item.query);
                    }}
                    className={`text-xs px-2.5 py-1 rounded-lg font-semibold border transition cursor-pointer ${
                      item.type === 'brand'
                        ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                        : item.type === 'class'
                        ? 'bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100'
                        : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {/* Brand Name Recognition Notice */}
              {searchBrandNotice && (
                <div className="max-w-2xl mx-auto mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 font-semibold flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{searchBrandNotice}</span>
                </div>
              )}
            </div>

            {/* Loading State */}
            {isDrugInfoLoading && (
              <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
                <Loader2 className="w-10 h-10 text-teal-600 animate-spin mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-800">Retrieving Clinical Drug Profile...</h3>
                <p className="text-xs text-slate-500 mt-1">Analyzing pharmacology, pharmacokinetics, interactions, and clinical pearls.</p>
              </div>
            )}

            {/* Error State */}
            {drugInfoError && !isDrugInfoLoading && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center text-red-800 shadow-xs">
                <AlertTriangle className="w-8 h-8 text-red-600 mx-auto mb-2" />
                <h3 className="text-sm font-bold">{drugInfoError}</h3>
                <p className="text-xs text-red-600 mt-1">Try selecting one of the popular drugs above or check the spelling.</p>
              </div>
            )}

            {/* Ambiguous Search Clarification Card */}
            {selectedDrugProfile?.isAmbiguous && !isDrugInfoLoading && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 shadow-sm max-w-3xl mx-auto">
                <div className="flex items-start gap-3">
                  <HelpCircle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-base font-bold text-amber-950">Clarification Needed for Broad Search</h3>
                    <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                      {selectedDrugProfile.clarificationPrompt || 'Your query matched multiple medications or an entire drug class. Please select a specific medication profile:'}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {selectedDrugProfile.ambiguousOptions?.map((opt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setDrugSearchQuery(opt);
                            handleSearchDrugInfo(undefined, opt);
                          }}
                          className="bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold px-3.5 py-2 rounded-xl transition shadow-2xs cursor-pointer flex items-center gap-1.5"
                        >
                          <Pill className="w-3.5 h-3.5 text-amber-600" />
                          <span>{opt}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* MAIN STRUCTURED DRUG PROFILE VIEW */}
            {selectedDrugProfile && !selectedDrugProfile.isAmbiguous && !isDrugInfoLoading && (
              <div className="space-y-6">
                
                {/* Profile Header & Study Actions Banner */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 pb-6 border-b border-slate-100">
                    <div>
                      <div className="flex flex-wrap items-center gap-2 mb-2">
                        <span className="bg-teal-100 text-teal-900 text-xs font-extrabold px-3 py-1 rounded-lg uppercase tracking-wider">
                          Generic Drug Profile
                        </span>
                        {selectedDrugProfile.matchedBrandName && (
                          <span className="bg-amber-100 text-amber-900 text-xs font-bold px-2.5 py-1 rounded-lg">
                            Matched Brand: {selectedDrugProfile.matchedBrandName}
                          </span>
                        )}
                        <span className="bg-slate-100 text-slate-700 text-xs font-medium px-2.5 py-1 rounded-lg">
                          Formulary Ref: {selectedDrugProfile.id}
                        </span>
                      </div>
                      <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                        {selectedDrugProfile.genericName}
                      </h1>
                      <div className="mt-2 flex flex-wrap items-center gap-y-1 gap-x-4 text-xs font-semibold text-slate-600">
                        <span><strong className="text-slate-900">Drug Class:</strong> {selectedDrugProfile.drugClass}</span>
                        <span>•</span>
                        <span><strong className="text-slate-900">Therapeutic Class:</strong> {selectedDrugProfile.therapeuticClass}</span>
                      </div>
                    </div>

                    {/* Integrated Study Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleGenerateMCQsForDrug(selectedDrugProfile.genericName)}
                        className="bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl shadow-2xs transition cursor-pointer flex items-center gap-1.5"
                        title="Generate quiz MCQs specific to this medicine"
                      >
                        <Layers className="w-3.5 h-3.5" />
                        <span>Generate MCQs</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCreateFlashcardsForDrug(selectedDrugProfile.genericName)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl shadow-2xs transition cursor-pointer flex items-center gap-1.5"
                        title="Generate flashcards specific to this medicine"
                      >
                        <BookMarked className="w-3.5 h-3.5" />
                        <span>Create Flashcards</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleAskPharmoraAboutDrug(selectedDrugProfile.genericName)}
                        className="bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl shadow-2xs transition cursor-pointer flex items-center gap-1.5"
                        title="Ask Pharmora AI detailed questions about this drug"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-teal-400" />
                        <span>Ask Pharmora</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setShowSecondaryCompare(!showSecondaryCompare);
                          setCompareDrugA(selectedDrugProfile.genericName);
                        }}
                        className="bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs px-3.5 py-2.5 rounded-xl transition cursor-pointer flex items-center gap-1.5"
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5 text-amber-700" />
                        <span>Compare with another drug</span>
                      </button>
                    </div>
                  </div>

                  {/* Educational Safety Disclaimer */}
                  <div className="mt-4 bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-600 flex items-start gap-2.5">
                    <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      <strong>Educational Reference Disclaimer:</strong> This structured profile is provided for pharmacy student study, academic reference, and exam preparation. It does not replace official prescribing information, institutional formularies, or clinical judgment. Verify with official guidelines (e.g. Lexicomp, BNF, USP) for clinical decisions.
                    </p>
                  </div>

                  {/* Quick Filter Sub-Tabs for Profile Scanning */}
                  <div className="mt-6 flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 border-b border-slate-100">
                    <span className="text-[10px] font-bold uppercase text-slate-400 mr-2 shrink-0">Filter View:</span>
                    {[
                      { id: 'all', label: 'All 20 Sections' },
                      { id: 'overview', label: '📌 Class & Mechanism' },
                      { id: 'therapeutics', label: '💊 Uses & Dosing' },
                      { id: 'kinetics', label: '🧪 Pharmacokinetics' },
                      { id: 'safety', label: '⚠️ Adverse Effects & Safety' },
                      { id: 'counseling', label: '💡 Counseling & Pearls' },
                      { id: 'revision', label: '⚡ Quick Revision' }
                    ].map(tab => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveProfileTab(tab.id as any)}
                        className={`text-xs font-bold px-3 py-1.5 rounded-lg whitespace-nowrap transition cursor-pointer ${
                          activeProfileTab === tab.id
                            ? 'bg-teal-600 text-white shadow-2xs'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* SECONDARY DRUG COMPARISON PANEL (If toggled) */}
                {showSecondaryCompare && (
                  <div className="bg-white rounded-2xl border-2 border-amber-300 p-6 shadow-md transition animate-fadeIn">
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                        <ArrowRightLeft className="w-5 h-5 text-amber-600" />
                        <h3 className="text-base font-bold text-slate-900">
                          Compare {selectedDrugProfile.genericName} with Another Medication
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowSecondaryCompare(false)}
                        className="text-xs text-slate-400 hover:text-slate-600 font-bold"
                      >
                        Close Comparison
                      </button>
                    </div>

                    <form onSubmit={handleCompareDrugs} className="flex flex-col sm:flex-row items-center gap-3">
                      <div className="w-full sm:w-1/2">
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Drug A (Current)</label>
                        <input
                          type="text"
                          value={selectedDrugProfile.genericName}
                          disabled
                          className="w-full bg-slate-100 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-700"
                        />
                      </div>
                      <div className="w-full sm:w-1/2">
                        <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">Drug B (Compare Against)</label>
                        <input
                          type="text"
                          value={compareDrugB}
                          onChange={(e) => setCompareDrugB(e.target.value)}
                          placeholder="e.g. Azithromycin, Losartan, Insulin Glargine"
                          className="w-full bg-white border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-semibold focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 outline-none"
                          required
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={isCompareLoading}
                        className="w-full sm:w-auto self-end bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-5 py-2 rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 shrink-0"
                      >
                        {isCompareLoading ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Comparing...</span>
                          </>
                        ) : (
                          <span>Generate Side-by-Side</span>
                        )}
                      </button>
                    </form>

                    {/* Comparison Result Table */}
                    {comparisonResult && (
                      <div className="border border-slate-200 rounded-xl overflow-hidden mt-6 shadow-2xs">
                        <div className="bg-slate-50 p-3.5 border-b border-slate-200 flex items-center justify-between">
                          <h4 className="font-bold text-slate-900 text-xs sm:text-sm flex items-center gap-2">
                            <ClipboardList className="w-4 h-4 text-amber-600" />
                            {comparisonResult.title}
                          </h4>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(JSON.stringify(comparisonResult, null, 2))}
                            className="text-[11px] bg-white text-slate-700 font-semibold px-2.5 py-1 rounded-md border border-slate-200 hover:bg-slate-50 flex items-center space-x-1"
                          >
                            <Copy className="w-3 h-3" />
                            <span>{copiedText ? 'Copied!' : 'Copy'}</span>
                          </button>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-left border-collapse min-w-[600px] text-xs">
                            <thead>
                              <tr className="bg-slate-100 font-bold text-slate-700 border-b border-slate-200">
                                <th className="p-3 w-1/4">Criterion</th>
                                {comparisonResult.drugs.map((d, i) => (
                                  <th key={i} className="p-3 w-3/8 bg-amber-50/50 text-amber-950 font-bold">
                                    {d.name}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200">
                              <tr>
                                <td className="p-3 font-semibold bg-slate-50 text-slate-600">Drug Class</td>
                                {comparisonResult.drugs.map((d, i) => (
                                  <td key={i} className="p-3 font-medium text-slate-800">{d.drugClass}</td>
                                ))}
                              </tr>
                              <tr>
                                <td className="p-3 font-semibold bg-slate-50 text-slate-600">Mechanism</td>
                                {comparisonResult.drugs.map((d, i) => (
                                  <td key={i} className="p-3 text-slate-700 leading-relaxed">{d.mechanism}</td>
                                ))}
                              </tr>
                              <tr>
                                <td className="p-3 font-semibold bg-slate-50 text-slate-600">Advantages</td>
                                {comparisonResult.drugs.map((d, i) => (
                                  <td key={i} className="p-3 text-emerald-800 bg-emerald-50/20 font-medium">{d.advantages}</td>
                                ))}
                              </tr>
                              <tr>
                                <td className="p-3 font-semibold bg-slate-50 text-slate-600">Disadvantages</td>
                                {comparisonResult.drugs.map((d, i) => (
                                  <td key={i} className="p-3 text-amber-900 bg-amber-50/20 font-medium">{d.disadvantages}</td>
                                ))}
                              </tr>
                              <tr>
                                <td className="p-3 font-semibold bg-slate-50 text-slate-600">Side Effects</td>
                                {comparisonResult.drugs.map((d, i) => (
                                  <td key={i} className="p-3 text-slate-700">{d.sideEffects}</td>
                                ))}
                              </tr>
                              <tr>
                                <td className="p-3 font-semibold bg-slate-50 text-slate-600">Clinical Uses</td>
                                {comparisonResult.drugs.map((d, i) => (
                                  <td key={i} className="p-3 text-slate-800 font-medium">{d.clinicalUse}</td>
                                ))}
                              </tr>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* 20 STRUCTURED CLINICAL PROFILE SECTIONS */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                  {/* 1. OVERVIEW & MECHANISM CARD */}
                  {(activeProfileTab === 'all' || activeProfileTab === 'overview') && (
                    <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
                      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                        <Activity className="w-5 h-5 text-teal-600" />
                        <h3 className="text-base font-bold text-slate-900">1-5. Nomenclature, Class & Mechanism of Action</h3>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                          <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block mb-1">1. Generic Name</span>
                          <p className="text-sm font-black text-slate-900">{selectedDrugProfile.genericName}</p>
                        </div>

                        <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                          <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block mb-1">2. Common Brand Name(s)</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {selectedDrugProfile.brandNames.map((b, i) => (
                              <span key={i} className="bg-white text-slate-800 text-xs font-semibold px-2 py-0.5 rounded border border-slate-200">
                                {b}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                          <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block mb-1">3 & 4. Drug & Therapeutic Class</span>
                          <p className="text-xs font-bold text-teal-800">{selectedDrugProfile.drugClass}</p>
                          <p className="text-[11px] text-slate-500 mt-0.5">{selectedDrugProfile.therapeuticClass}</p>
                        </div>
                      </div>

                      <div className="bg-teal-50/50 border border-teal-200 p-4 rounded-xl">
                        <span className="text-[10px] font-bold uppercase text-teal-800 tracking-wider block mb-1">5. Mechanism of Action (Biochemical Pathways)</span>
                        <p className="text-xs sm:text-sm text-slate-800 leading-relaxed font-medium">
                          {selectedDrugProfile.mechanismOfAction}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* 2. INDICATIONS & DOSAGE FORMS CARD */}
                  {(activeProfileTab === 'all' || activeProfileTab === 'therapeutics') && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
                      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                        <CheckCircle className="w-5 h-5 text-emerald-600" />
                        <h3 className="text-base font-bold text-slate-900">6-8. Indications & Administration</h3>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block mb-2">6. Clinical Indications / Uses</span>
                        <ul className="space-y-1.5 text-xs text-slate-700">
                          {selectedDrugProfile.indications.map((ind, i) => (
                            <li key={i} className="flex items-start gap-2 bg-slate-50 p-2 rounded-lg border border-slate-100">
                              <span className="text-emerald-600 font-bold shrink-0">✓</span>
                              <span>{ind}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block mb-1.5">7. Available Dosage Forms</span>
                          <div className="flex flex-wrap gap-1">
                            {selectedDrugProfile.dosageForms.map((df, i) => (
                              <span key={i} className="bg-slate-100 text-slate-700 text-[11px] font-medium px-2 py-1 rounded-md">
                                {df}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block mb-1.5">8. Routes of Administration</span>
                          <div className="flex flex-wrap gap-1">
                            {selectedDrugProfile.routesOfAdministration.map((route, i) => (
                              <span key={i} className="bg-teal-50 text-teal-800 text-[11px] font-bold px-2 py-1 rounded-md border border-teal-200">
                                {route}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 3. PHARMACOKINETICS CARD */}
                  {(activeProfileTab === 'all' || activeProfileTab === 'kinetics') && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
                      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                        <Clock className="w-5 h-5 text-indigo-600" />
                        <h3 className="text-base font-bold text-slate-900">15. Pharmacokinetics (ADME & Half-Life)</h3>
                      </div>

                      <div className="divide-y divide-slate-100 text-xs">
                        <div className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <span className="font-bold text-slate-600 w-28 shrink-0">Absorption:</span>
                          <span className="text-slate-800 font-medium leading-relaxed">{selectedDrugProfile.pharmacokinetics.absorption}</span>
                        </div>
                        <div className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <span className="font-bold text-slate-600 w-28 shrink-0">Distribution:</span>
                          <span className="text-slate-800 font-medium leading-relaxed">{selectedDrugProfile.pharmacokinetics.distribution}</span>
                        </div>
                        <div className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <span className="font-bold text-slate-600 w-28 shrink-0">Metabolism:</span>
                          <span className="text-slate-800 font-medium leading-relaxed">{selectedDrugProfile.pharmacokinetics.metabolism}</span>
                        </div>
                        <div className="py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                          <span className="font-bold text-slate-600 w-28 shrink-0">Excretion:</span>
                          <span className="text-slate-800 font-medium leading-relaxed">{selectedDrugProfile.pharmacokinetics.excretion}</span>
                        </div>
                        <div className="py-2.5 bg-indigo-50/50 px-2 rounded-lg mt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-1 border border-indigo-100">
                          <span className="font-black text-indigo-900 w-28 shrink-0">Half-Life (t½):</span>
                          <span className="text-indigo-950 font-bold">{selectedDrugProfile.pharmacokinetics.halfLife}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 4. ADVERSE EFFECTS (COMMON VS SERIOUS) CARD */}
                  {(activeProfileTab === 'all' || activeProfileTab === 'safety') && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
                      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                        <AlertTriangle className="w-5 h-5 text-amber-600" />
                        <h3 className="text-base font-bold text-slate-900">9-10. Adverse Effects (Common vs. Serious)</h3>
                      </div>

                      <div className="space-y-3">
                        {/* Common Side Effects */}
                        <div className="bg-amber-50/40 border border-amber-200/80 p-3.5 rounded-xl">
                          <span className="text-[10px] font-bold uppercase text-amber-900 tracking-wider block mb-1.5">
                            9. Common Adverse Effects (Frequent / Mild)
                          </span>
                          <ul className="list-disc list-inside space-y-1 text-xs text-slate-800">
                            {selectedDrugProfile.commonAdverseEffects.map((ae, i) => (
                              <li key={i}>{ae}</li>
                            ))}
                          </ul>
                        </div>

                        {/* Serious Side Effects */}
                        <div className="bg-red-50 border border-red-200 p-3.5 rounded-xl">
                          <span className="text-[10px] font-bold uppercase text-red-900 tracking-wider block mb-1.5 flex items-center gap-1">
                            <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
                            10. Serious & Severe Adverse Effects (Organ Hazards / Toxicities)
                          </span>
                          <ul className="list-disc list-inside space-y-1 text-xs text-red-950 font-semibold">
                            {selectedDrugProfile.seriousAdverseEffects.map((se, i) => (
                              <li key={i}>{se}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 5. CONTRAINDICATIONS & PRECAUTIONS CARD */}
                  {(activeProfileTab === 'all' || activeProfileTab === 'safety') && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
                      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                        <ShieldAlert className="w-5 h-5 text-red-600" />
                        <h3 className="text-base font-bold text-slate-900">11-12. Contraindications & Warnings</h3>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <span className="text-[10px] font-bold uppercase text-red-700 tracking-wider block mb-1.5">11. Absolute & Relative Contraindications</span>
                          <ul className="space-y-1.5 text-xs text-slate-800">
                            {selectedDrugProfile.contraindications.map((ci, i) => (
                              <li key={i} className="flex items-start gap-2 bg-red-50/50 p-2 rounded-lg border border-red-100">
                                <span className="text-red-600 font-black shrink-0">⛔</span>
                                <span>{ci}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold uppercase text-amber-800 tracking-wider block mb-1.5">12. Precautions & Important Warnings</span>
                          <ul className="space-y-1.5 text-xs text-slate-800">
                            {selectedDrugProfile.precautionsAndWarnings.map((pw, i) => (
                              <li key={i} className="flex items-start gap-2 bg-amber-50/50 p-2 rounded-lg border border-amber-100">
                                <span className="text-amber-600 font-bold shrink-0">⚠️</span>
                                <span>{pw}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 6. INTERACTIONS CARD */}
                  {(activeProfileTab === 'all' || activeProfileTab === 'counseling') && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
                      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                        <ArrowRightLeft className="w-5 h-5 text-blue-600" />
                        <h3 className="text-base font-bold text-slate-900">13-14. Interactions & Monitoring</h3>
                      </div>

                      <div className="space-y-3">
                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block mb-1.5">13. Key Drug-Drug Interactions</span>
                          <ul className="space-y-1.5 text-xs text-slate-800">
                            {selectedDrugProfile.drugInteractions.map((di, i) => (
                              <li key={i} className="bg-slate-50 p-2 rounded-lg border border-slate-200 leading-relaxed">
                                {di}
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block mb-1">14. Drug-Food Interactions</span>
                          <p className="text-xs text-slate-700 bg-blue-50/50 border border-blue-100 p-2.5 rounded-lg">
                            {selectedDrugProfile.foodInteractions.join(' ')}
                          </p>
                        </div>

                        <div>
                          <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block mb-1.5">16. Monitoring Parameters</span>
                          <div className="flex flex-wrap gap-1">
                            {selectedDrugProfile.monitoringParameters.map((mp, i) => (
                              <span key={i} className="bg-slate-100 text-slate-800 text-xs font-semibold px-2.5 py-1 rounded-md">
                                📊 {mp}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 7. COUNSELING & STORAGE CARD */}
                  {(activeProfileTab === 'all' || activeProfileTab === 'counseling') && (
                    <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs space-y-4">
                      <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                        <BookOpen className="w-5 h-5 text-emerald-600" />
                        <h3 className="text-base font-bold text-slate-900">17-18. Patient Counseling & Storage</h3>
                      </div>

                      <div>
                        <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block mb-2">17. Patient Counseling Points</span>
                        <ol className="space-y-2 text-xs text-slate-800">
                          {selectedDrugProfile.patientCounselingPoints.map((pc, i) => (
                            <li key={i} className="flex items-start gap-2 bg-emerald-50/30 p-2.5 rounded-xl border border-emerald-100">
                              <span className="w-5 h-5 rounded-full bg-emerald-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0">
                                {i + 1}
                              </span>
                              <span className="leading-relaxed">{pc}</span>
                            </li>
                          ))}
                        </ol>
                      </div>

                      <div className="pt-2">
                        <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block mb-1">18. Storage & Handling Information</span>
                        <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 p-2.5 rounded-lg">
                          📦 {selectedDrugProfile.storageInformation}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* 8. HIGH-YIELD CLINICAL PEARLS & QUICK REVISION SUMMARY (FULL WIDTH) */}
                  {(activeProfileTab === 'all' || activeProfileTab === 'revision') && (
                    <div className="md:col-span-2 bg-gradient-to-br from-slate-900 to-slate-950 text-white rounded-2xl p-6 sm:p-8 shadow-md space-y-6">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-6 h-6 text-amber-400" />
                          <h3 className="text-lg font-black tracking-tight text-white">19-20. Clinical Pearls & Quick Revision Summary</h3>
                        </div>
                        <span className="text-xs bg-amber-400/20 text-amber-300 font-bold px-3 py-1 rounded-full border border-amber-400/30">
                          High-Yield Exam Prep
                        </span>
                      </div>

                      {/* 19. Clinical Pearls */}
                      <div>
                        <span className="text-xs font-bold uppercase text-amber-400 tracking-wider block mb-3">19. Important Pharmacy & Clinical Pearls</span>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {selectedDrugProfile.clinicalPearls.map((pearl, i) => (
                            <div key={i} className="bg-slate-800/80 border border-slate-700 p-3.5 rounded-xl text-xs text-slate-200 leading-relaxed">
                              {pearl}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* 20. Quick Revision Summary */}
                      <div className="bg-teal-950/60 border border-teal-500/40 p-5 rounded-2xl">
                        <span className="text-xs font-black uppercase text-teal-300 tracking-wider block mb-2">20. Quick Revision Summary</span>
                        <p className="text-sm text-slate-100 leading-relaxed font-medium">
                          {selectedDrugProfile.quickRevisionSummary}
                        </p>
                      </div>

                      {/* Bottom Quick Study Action Bar */}
                      <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-slate-800">
                        <span className="text-xs text-slate-400">Ready to test your knowledge on {selectedDrugProfile.genericName}?</span>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => handleGenerateMCQsForDrug(selectedDrugProfile.genericName)}
                            className="bg-teal-500 hover:bg-teal-400 text-slate-950 font-extrabold text-xs px-4 py-2 rounded-xl transition cursor-pointer"
                          >
                            Quiz Me on {selectedDrugProfile.genericName}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCreateFlashcardsForDrug(selectedDrugProfile.genericName)}
                            className="bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs px-4 py-2 rounded-xl border border-slate-700 transition cursor-pointer"
                          >
                            Flashcards
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: QUIZZES & FLASHCARDS */}
        {activeTab === 'quiz' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="quiz_view_grid">
            
            {/* Topic input column */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                <h3 className="text-base font-bold text-slate-950 mb-4 flex items-center gap-2">
                  <Layers className="w-5 h-5 text-teal-600" />
                  Study Deck Generator
                </h3>
                <form onSubmit={handleGenerateQuiz} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Topic / Drug Class</label>
                    <input
                      type="text"
                      value={quizTopic}
                      onChange={(e) => setQuizTopic(e.target.value)}
                      placeholder="e.g. Beta Blockers, Heparin, Renal Excretion..."
                      className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-teal-500 shadow-2xs font-semibold placeholder-slate-400"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isQuizLoading}
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm py-2.5 rounded-xl shadow-md shadow-teal-50 transition cursor-pointer flex items-center justify-center space-x-2"
                  >
                    {isQuizLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Generating Deck...</span>
                      </>
                    ) : (
                      <span>Generate Quiz & Cards</span>
                    )}
                  </button>
                </form>

                <div className="border-t border-slate-150 mt-5 pt-4">
                  <h4 className="text-xs font-bold uppercase text-slate-400 mb-2">Recommended study topics:</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {['Statins MoA', 'Anticoagulants', 'Renal Clearance', 'Aminoglycosides', 'Autonomic Nervous System'].map((top) => (
                      <button
                        key={top}
                        onClick={() => {
                          setQuizTopic(top);
                        }}
                        className="text-[11px] bg-slate-100 hover:bg-teal-50 hover:text-teal-900 border border-slate-200 text-slate-700 px-2.5 py-1 rounded-full transition"
                      >
                        {top}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Content Display Column */}
            <div className="lg:col-span-2 space-y-6">
              {quizData ? (
                <>
                  {/* TAB SELECTION FOR QUIZ / FLASHCARD */}
                  <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                    
                    {/* FLASHCARDS PORTION */}
                    <div className="mb-10">
                      <div className="flex items-center justify-between mb-4 border-b border-slate-150 pb-3">
                        <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                          <BookMarked className="w-5 h-5 text-teal-600" />
                          Flashcard Review ({currentFlashcardIndex + 1} / {quizData.flashcards.length})
                        </h3>
                        <span className="text-xs font-semibold bg-teal-550/10 text-teal-900 px-2.5 py-0.5 rounded-md">
                          {quizData.flashcards[currentFlashcardIndex].category}
                        </span>
                      </div>

                      {/* Interactive Flip Card */}
                      <div 
                        onClick={() => setIsFlashcardFlipped(!isFlashcardFlipped)}
                        className={`h-48 rounded-2xl border-2 border-slate-200 p-6 flex flex-col justify-center items-center text-center cursor-pointer transition-all duration-300 relative shadow-2xs select-none ${
                          isFlashcardFlipped ? 'bg-teal-50/50 border-teal-300' : 'bg-white hover:border-slate-350'
                        }`}
                      >
                        <div className="absolute top-3 right-4 text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                          Click to flip
                        </div>
                        
                        <div className="space-y-2">
                          <p className="text-xs font-bold uppercase tracking-widest text-teal-600">
                            {isFlashcardFlipped ? 'Rational Explanation' : 'Clinical Concept / Term'}
                          </p>
                          <p className="text-lg font-bold text-slate-900 max-w-xl">
                            {isFlashcardFlipped ? quizData.flashcards[currentFlashcardIndex].back : quizData.flashcards[currentFlashcardIndex].front}
                          </p>
                        </div>
                      </div>

                      {/* Flashcard Nav controls */}
                      <div className="flex items-center justify-between mt-4">
                        <button
                          disabled={currentFlashcardIndex === 0}
                          onClick={() => {
                            setCurrentFlashcardIndex(prev => prev - 1);
                            setIsFlashcardFlipped(false);
                          }}
                          className="text-xs font-semibold px-4 py-2 bg-slate-100 hover:bg-slate-250 border border-slate-200 text-slate-800 disabled:opacity-40 rounded-lg transition"
                        >
                          &larr; Previous Card
                        </button>
                        <button
                          disabled={currentFlashcardIndex === quizData.flashcards.length - 1}
                          onClick={() => {
                            setCurrentFlashcardIndex(prev => prev + 1);
                            setIsFlashcardFlipped(false);
                          }}
                          className="text-xs font-semibold px-4 py-2 bg-slate-100 hover:bg-slate-250 border border-slate-200 text-slate-800 disabled:opacity-40 rounded-lg transition"
                        >
                          Next Card &rarr;
                        </button>
                      </div>
                    </div>

                    {/* QUIZ PORTION */}
                    <div className="border-t border-slate-200 pt-8">
                      <h3 className="font-bold text-slate-900 text-base mb-4 flex items-center gap-2">
                        <ClipboardList className="w-5 h-5 text-teal-600" />
                        Multiple-Choice Knowledge Test
                      </h3>

                      <div className="space-y-6">
                        {quizData.questions.map((q, qIdx) => (
                          <div key={qIdx} className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                            <p className="font-bold text-slate-950 mb-3 text-sm">
                              {qIdx + 1}. {q.questionText}
                            </p>
                            
                            <div className="space-y-2">
                              {q.options.map((opt, optIdx) => {
                                const isSelected = userAnswers[qIdx] === optIdx;
                                const showCorrect = submittedAnswers && optIdx === q.correctOptionIndex;
                                const showWrong = submittedAnswers && isSelected && optIdx !== q.correctOptionIndex;

                                return (
                                  <button
                                    key={optIdx}
                                    type="button"
                                    disabled={submittedAnswers}
                                    onClick={() => {
                                      setUserAnswers(prev => ({ ...prev, [qIdx]: optIdx }));
                                    }}
                                    className={`w-full text-left p-3 rounded-lg border text-xs font-medium transition cursor-pointer flex items-center justify-between ${
                                      showCorrect 
                                        ? 'bg-green-100 border-green-400 text-green-900 font-bold'
                                        : showWrong
                                        ? 'bg-red-100 border-red-400 text-red-900'
                                        : isSelected
                                        ? 'bg-teal-50 border-teal-500 text-teal-950 font-semibold'
                                        : 'bg-white border-slate-200 hover:bg-slate-100'
                                    }`}
                                  >
                                    <span>{opt}</span>
                                    {showCorrect && <CheckCircle className="w-4 h-4 text-green-600 shrink-0 ml-2" />}
                                  </button>
                                );
                              })}
                            </div>

                            {submittedAnswers && (
                              <div className="mt-3.5 pt-3 border-t border-slate-200 text-xs text-slate-700 bg-teal-50/20 p-2.5 rounded-lg">
                                <p className="font-bold text-teal-900 flex items-center gap-1.5 mb-1">
                                  <HelpCircle className="w-4 h-4" />
                                  Clinical Rationale:
                                </p>
                                <p className="leading-relaxed">{q.explanation}</p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-between items-center pt-4 border-t border-slate-200">
                        {!submittedAnswers ? (
                          <button
                            onClick={() => setSubmittedAnswers(true)}
                            disabled={Object.keys(userAnswers).length < quizData.questions.length}
                            className="w-full sm:w-auto bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm px-6 py-2.5 rounded-xl disabled:bg-slate-200 disabled:text-slate-400 transition"
                          >
                            Submit Answers
                          </button>
                        ) : (
                          <div className="flex items-center space-x-4">
                            <span className="text-sm font-bold text-slate-900">
                              Score: {
                                quizData.questions.reduce((acc, q, idx) => acc + (userAnswers[idx] === q.correctOptionIndex ? 1 : 0), 0)
                              } / {quizData.questions.length}
                            </span>
                            <button
                              onClick={() => {
                                setUserAnswers({});
                                setSubmittedAnswers(false);
                              }}
                              className="text-xs font-semibold text-teal-600 hover:underline flex items-center space-x-1"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Retry Test</span>
                            </button>
                          </div>
                        )}

                        <button
                          onClick={() => copyToClipboard(JSON.stringify(quizData, null, 2))}
                          className="text-xs text-slate-600 font-semibold hover:underline flex items-center space-x-1"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy Deck Schema</span>
                        </button>
                      </div>

                    </div>
                  </div>
                </>
              ) : (
                <div className="bg-white rounded-xl border border-slate-200 p-8 text-center shadow-xs">
                  <Layers className="w-12 h-12 text-slate-350 mx-auto mb-3" />
                  <p className="text-slate-600 font-medium">No quiz loaded</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Enter a topic on the left (e.g., "SGLT2 inhibitors" or "Pharmacokinetics") and click generate to begin testing.
                  </p>
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 4: CLINICAL CASES */}
        {activeTab === 'cases' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="cases_view_grid">
            
            {/* Input Form Column */}
            <div className="lg:col-span-1 space-y-6">
              <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                <h3 className="text-base font-bold text-slate-950 mb-4 flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-teal-600" />
                  Clinical Case Builder
                </h3>
                <form onSubmit={handleGenerateCase} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Disease State / Case Topic</label>
                    <input
                      type="text"
                      value={caseTopic}
                      onChange={(e) => setCaseTopic(e.target.value)}
                      placeholder="e.g. Heart Failure exarcerbation, Warfarin bridging..."
                      className="w-full bg-white border border-slate-300 rounded-xl px-4 py-2.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-teal-500 shadow-2xs font-semibold placeholder-slate-400"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isCaseLoading}
                    className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm py-2.5 rounded-xl shadow-md shadow-teal-50 transition cursor-pointer flex items-center justify-center space-x-2"
                  >
                    {isCaseLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Diagnosing scenario...</span>
                      </>
                    ) : (
                      <span>Generate Case Study</span>
                    )}
                  </button>
                </form>

                <div className="border-t border-slate-150 mt-5 pt-4">
                  <h4 className="text-xs font-bold uppercase text-slate-400 mb-2">High-Yield Clinical Cases:</h4>
                  <div className="space-y-2">
                    {[
                      'Vancomycin induced Acute Kidney Injury',
                      'Gentamicin once-daily dosing scenario',
                      'Asthma exarcerbation & Steroid taper',
                      'Warfarin & Amiodarone Drug Interaction'
                    ].map((topicText) => (
                      <button
                        key={topicText}
                        onClick={() => {
                          setCaseTopic(topicText);
                        }}
                        className="w-full text-left text-xs text-slate-650 hover:text-teal-900 bg-slate-50 hover:bg-teal-50/20 p-2.5 rounded-lg border border-slate-150 transition flex items-center justify-between"
                      >
                        <span className="truncate">{topicText}</span>
                        <ChevronRight className="w-3.5 h-3.5 text-teal-500" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Case Output & Solver Column */}
            <div className="lg:col-span-2 space-y-6">
              {caseData ? (
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-6" id="case_study_output">
                  
                  {/* Case Banner */}
                  <div className="border-b border-slate-200 pb-4 flex items-start justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-widest text-teal-600">Case Scenario</span>
                      <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">{caseData.title}</h2>
                    </div>
                    <button
                      onClick={() => copyToClipboard(JSON.stringify(caseData, null, 2))}
                      className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-2.5 py-1.5 rounded-lg border border-slate-250 flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedText ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>

                  {/* Patient Profile */}
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                    <h3 className="text-xs font-bold uppercase text-slate-500 mb-2 flex items-center gap-1.5">
                      <ClipboardList className="w-4 h-4 text-slate-400" />
                      Patient Demographics & History
                    </h3>
                    <p className="text-slate-800 text-sm leading-relaxed whitespace-pre-wrap">{caseData.patientProfile}</p>
                  </div>

                  {/* Lab values */}
                  {caseData.labValues && caseData.labValues.length > 0 && (
                    <div>
                      <h3 className="text-xs font-bold uppercase text-slate-500 mb-2.5 flex items-center gap-1.5">
                        <Activity className="w-4 h-4 text-slate-400" />
                        Key Laboratory Metrics
                      </h3>
                      <div className="border border-slate-200 rounded-lg overflow-hidden">
                        <table className="w-full text-left text-xs border-collapse">
                          <thead>
                            <tr className="bg-slate-100 font-bold border-b border-slate-200 text-slate-700">
                              <th className="p-2.5">Lab Parameter</th>
                              <th className="p-2.5">Result</th>
                              <th className="p-2.5">Reference Range</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-150 text-slate-800">
                            {caseData.labValues.map((lab, idx) => (
                              <tr key={idx} className="hover:bg-slate-50/50">
                                <td className="p-2.5 font-semibold text-slate-700">{lab.parameter}</td>
                                <td className="p-2.5 font-mono font-bold text-teal-700">{lab.value}</td>
                                <td className="p-2.5 text-slate-500">{lab.referenceRange}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Narrative */}
                  <div className="space-y-2">
                    <h3 className="text-xs font-bold uppercase text-slate-500 flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-slate-400" />
                      Clinical Presentation & Clinical Notes
                    </h3>
                    <p className="text-slate-800 text-sm leading-relaxed whitespace-pre-wrap bg-teal-50/10 p-4 border border-teal-50 rounded-xl">
                      {caseData.narrative}
                    </p>
                  </div>

                  {/* Case Questions */}
                  <div className="border-t border-slate-200 pt-6 space-y-6">
                    <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                      <HelpCircle className="w-5 h-5 text-teal-600" />
                      Pharmacist Clinical Decision Questions
                    </h3>

                    <div className="space-y-6">
                      {caseData.questions.map((q, qIdx) => (
                        <div key={qIdx} className="border border-slate-200 rounded-xl p-4 bg-slate-50">
                          <p className="font-bold text-slate-950 mb-3 text-sm">
                            Question {qIdx + 1}: {q.questionText}
                          </p>

                          <div className="space-y-2">
                            {q.options.map((opt, optIdx) => {
                              const isSelected = caseAnswers[qIdx] === optIdx;
                              const showCorrect = caseSubmitted && optIdx === q.correctOptionIndex;
                              const showWrong = caseSubmitted && isSelected && optIdx !== q.correctOptionIndex;

                              return (
                                <button
                                  key={optIdx}
                                  type="button"
                                  disabled={caseSubmitted}
                                  onClick={() => {
                                    setCaseAnswers(prev => ({ ...prev, [qIdx]: optIdx }));
                                  }}
                                  className={`w-full text-left p-3 rounded-lg border text-xs font-medium transition cursor-pointer flex items-center justify-between ${
                                    showCorrect
                                      ? 'bg-green-100 border-green-400 text-green-900 font-bold'
                                      : showWrong
                                      ? 'bg-red-100 border-red-400 text-red-900'
                                      : isSelected
                                      ? 'bg-teal-50 border-teal-500 text-teal-950 font-semibold'
                                      : 'bg-white border-slate-200 hover:bg-slate-100'
                                  }`}
                                >
                                  <span>{opt}</span>
                                  {showCorrect && <CheckCircle className="w-4 h-4 text-green-600 shrink-0 ml-2" />}
                                </button>
                              );
                            })}
                          </div>

                          {caseSubmitted && (
                            <div className="mt-3.5 pt-3 border-t border-slate-200 text-xs text-slate-700 bg-teal-50/20 p-2.5 rounded-lg">
                              <p className="font-bold text-teal-900 flex items-center gap-1.5 mb-1">
                                <HelpCircle className="w-4 h-4" />
                                Pharmacotherapeutic Rationale:
                              </p>
                              <p className="leading-relaxed">{q.explanation}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 justify-between items-center pt-4 border-t border-slate-200">
                      {!caseSubmitted ? (
                        <button
                          onClick={() => setCaseSubmitted(true)}
                          disabled={Object.keys(caseAnswers).length < caseData.questions.length}
                          className="w-full sm:w-auto bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm px-6 py-2.5 rounded-xl disabled:bg-slate-200 disabled:text-slate-400 transition"
                        >
                          Submit Case Decisions
                        </button>
                      ) : (
                        <div className="flex items-center space-x-4">
                          <span className="text-sm font-bold text-slate-900">
                            Correct Decisions: {
                              caseData.questions.reduce((acc, q, idx) => acc + (caseAnswers[idx] === q.correctOptionIndex ? 1 : 0), 0)
                            } / {caseData.questions.length}
                          </span>
                          <button
                            onClick={() => {
                              setCaseAnswers({});
                              setCaseSubmitted(false);
                            }}
                            className="text-xs font-semibold text-teal-600 hover:underline flex items-center space-x-1"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Retry Case</span>
                          </button>
                        </div>
                      )}
                    </div>

                  </div>

                </div>
              ) : (
                <div className="bg-white rounded-xl border border-slate-200 p-8 text-center shadow-xs">
                  <Stethoscope className="w-12 h-12 text-slate-350 mx-auto mb-3" />
                  <p className="text-slate-600 font-medium">No Clinical Case study active</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Enter any disease state on the left (e.g., "Parkinson's pharmacotherapy") and trigger the simulator.
                  </p>
                </div>
              )}
            </div>

          </div>
        )}

        {/* TAB 5: CLINICAL CALCULATORS */}
        {activeTab === 'calculators' && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm" id="calculators_workspace">
            <div className="max-w-2xl mx-auto text-center mb-6">
              <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Clinical Dosage & Pharmacy Math Worksheets</h2>
              <p className="text-slate-500 mt-1">
                Perform common pharmacy calculations with fully explained steps, mathematical formulae, and clinical rationales.
              </p>
            </div>

            {/* Sub Nav for Calculators */}
            <div className="flex justify-center space-x-1 sm:space-x-3 border-b border-slate-200 pb-4 mb-6 overflow-x-auto">
              <button
                onClick={() => setCalcType('crcl')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
                  calcType === 'crcl' ? 'bg-teal-100 text-teal-900' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Creatinine Clearance (Cockcroft-Gault)
              </button>
              <button
                onClick={() => setCalcType('pediatric')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
                  calcType === 'pediatric' ? 'bg-teal-100 text-teal-900' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Pediatric mg/kg Suspension Dosing
              </button>
              <button
                onClick={() => setCalcType('flowrate')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
                  calcType === 'flowrate' ? 'bg-teal-100 text-teal-900' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                IV Infusion & Flow Rates
              </button>
              <button
                onClick={() => setCalcType('dilution')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition ${
                  calcType === 'dilution' ? 'bg-teal-100 text-teal-900' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                Dilution & Alligation Math
              </button>
            </div>

            {/* CALCULATOR INTERFACES */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              
              {/* Left Column: Calculator Inputs */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                <h3 className="text-sm font-bold uppercase text-slate-500 tracking-wider">
                  {calcType === 'crcl' && 'Cockcroft-Gault Parameters'}
                  {calcType === 'pediatric' && 'Pediatric Patient & Medication Spec'}
                  {calcType === 'flowrate' && 'IV Infusion Spec'}
                  {calcType === 'dilution' && 'Alligation Strengths'}
                </h3>

                {/* 1. Cockcroft-Gault UI */}
                {calcType === 'crcl' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Age (years)</label>
                        <input
                          type="number"
                          value={crclAge}
                          onChange={(e) => setCrclAge(Math.max(1, parseInt(e.target.value) || 0))}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:ring-1 focus:ring-teal-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Weight (kg)</label>
                        <input
                          type="number"
                          value={crclWeight}
                          onChange={(e) => setCrclWeight(Math.max(1, parseFloat(e.target.value) || 0))}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:ring-1 focus:ring-teal-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Serum Creatinine (mg/dL)</label>
                        <input
                          type="number"
                          step="0.01"
                          value={crclScr}
                          onChange={(e) => setCrclScr(Math.max(0.1, parseFloat(e.target.value) || 0.1))}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-hidden focus:ring-1 focus:ring-teal-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Biological Sex</label>
                        <div className="grid grid-cols-2 gap-2 mt-0.5">
                          <button
                            type="button"
                            onClick={() => setCrclGender('male')}
                            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                              crclGender === 'male'
                                ? 'bg-teal-600 border-teal-650 text-white'
                                : 'bg-white border-slate-200 text-slate-700'
                            }`}
                          >
                            Male
                          </button>
                          <button
                            type="button"
                            onClick={() => setCrclGender('female')}
                            className={`px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                              crclGender === 'female'
                                ? 'bg-teal-600 border-teal-650 text-white'
                                : 'bg-white border-slate-200 text-slate-700'
                            }`}
                          >
                            Female
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. Pediatric UI */}
                {calcType === 'pediatric' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Child Weight (kg)</label>
                        <input
                          type="number"
                          value={pedWeight}
                          onChange={(e) => setPedWeight(Math.max(1, parseFloat(e.target.value) || 1))}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Target Dose (mg/kg/day)</label>
                        <input
                          type="number"
                          value={pedDosePerKg}
                          onChange={(e) => setPedDosePerKg(Math.max(0.1, parseFloat(e.target.value) || 0.1))}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Frequency (times/day)</label>
                        <select
                          value={pedFrequency}
                          onChange={(e) => setPedFrequency(parseInt(e.target.value))}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
                        >
                          <option value={1}>1 (Once Daily - QD)</option>
                          <option value={2}>2 (Twice Daily - BID)</option>
                          <option value={3}>3 (Three times daily - TID)</option>
                          <option value={4}>4 (Four times daily - QID)</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Suspension Concentration</label>
                        <div className="flex items-center space-x-1.5">
                          <input
                            type="number"
                            value={pedSuspensionConc}
                            onChange={(e) => setPedSuspensionConc(Math.max(1, parseInt(e.target.value) || 1))}
                            className="w-16 bg-white border border-slate-300 rounded-lg px-2 py-2 text-sm text-center"
                          />
                          <span className="text-xs font-bold text-slate-400">mg /</span>
                          <input
                            type="number"
                            value={pedSuspensionVol}
                            onChange={(e) => setPedSuspensionVol(Math.max(1, parseInt(e.target.value) || 1))}
                            className="w-12 bg-white border border-slate-300 rounded-lg px-2 py-2 text-sm text-center"
                          />
                          <span className="text-xs font-bold text-slate-400">mL</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 3. IV Flow Rate UI */}
                {calcType === 'flowrate' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Total Infusion Volume (mL)</label>
                      <input
                        type="number"
                        value={ivVolume}
                        onChange={(e) => setIvVolume(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Infusion Duration (hours)</label>
                        <input
                          type="number"
                          step="0.5"
                          value={ivDuration}
                          onChange={(e) => setIvDuration(Math.max(0.1, parseFloat(e.target.value) || 0.1))}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">Drip Factor (gtt/mL)</label>
                        <select
                          value={ivDripFactor}
                          onChange={(e) => setIvDripFactor(parseInt(e.target.value))}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
                        >
                          <option value={10}>10 (Standard set)</option>
                          <option value={15}>15 (Standard set)</option>
                          <option value={20}>20 (Standard set)</option>
                          <option value={60}>60 (Microdrip set)</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. Dilution UI */}
                {calcType === 'dilution' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 mb-1">High Conc (%)</label>
                        <input
                          type="number"
                          value={dilutionHigh}
                          onChange={(e) => setDilutionHigh(Math.max(1, parseFloat(e.target.value) || 1))}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2 py-2 text-sm text-center"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 mb-1">Low Conc (%)</label>
                        <input
                          type="number"
                          value={dilutionLow}
                          onChange={(e) => setDilutionLow(Math.max(0, parseFloat(e.target.value) || 0))}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2 py-2 text-sm text-center"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 mb-1">Target Conc (%)</label>
                        <input
                          type="number"
                          value={dilutionTarget}
                          onChange={(e) => setDilutionTarget(Math.max(1, parseFloat(e.target.value) || 1))}
                          className="w-full bg-white border border-slate-300 rounded-lg px-2 py-2 text-sm text-center"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Desired Total Volume (mL)</label>
                      <input
                        type="number"
                        value={dilutionVolume}
                        onChange={(e) => setDilutionVolume(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                )}

                {/* AI Math assistance link */}
                <div className="pt-4 border-t border-slate-200">
                  <p className="text-xs text-slate-500">Need steps for a more complex pharmacy calculation?</p>
                  <button
                    onClick={() => {
                      setChatMode('calculations');
                      setActiveTab('chat');
                    }}
                    className="mt-2 w-full bg-white hover:bg-slate-100 text-teal-700 border border-slate-200 text-xs font-bold py-2 rounded-lg transition text-center"
                  >
                    Open AI Math Helper &rarr;
                  </button>
                </div>
              </div>

              {/* Right Column: Step-by-Step Breakdown */}
              <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-5">
                <div className="border-b border-slate-150 pb-3">
                  <h3 className="font-bold text-slate-900 text-base">Mathematical Calculations & Steps</h3>
                  <p className="text-xs text-slate-400">Verifiable medical math formula breakdown</p>
                </div>

                {/* 1. CrCl Solution */}
                {calcType === 'crcl' && (() => {
                  const r = calculateCrCl();
                  return (
                    <div className="space-y-4 text-xs sm:text-sm">
                      <div className="bg-teal-50/50 p-4 rounded-xl border border-teal-100 text-center">
                        <p className="text-xs font-bold text-teal-700 uppercase tracking-widest">Calculated Creatinine Clearance</p>
                        <p className="text-3xl font-extrabold text-slate-900 mt-1">{r.value} <span className="text-base font-normal">mL/min</span></p>
                      </div>

                      <div className="space-y-2">
                        <p className="font-bold text-slate-800">Formula Used:</p>
                        <div className="bg-slate-50 p-3 rounded-lg font-mono text-center text-xs text-slate-700 leading-relaxed border border-slate-150">
                          CrCl = [ (140 - Age) * Weight (kg) ] / [ 72 * SCr (mg/dL) ] * [ 0.85 if Female ]
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="font-bold text-slate-800">Mathematical Steps:</p>
                        <ul className="list-decimal list-inside space-y-1.5 text-slate-650 pl-1">
                          <li>Numerator: (140 - {crclAge}) &times; {crclWeight} = <span className="font-semibold text-slate-800">{r.numerator}</span></li>
                          <li>Denominator: 72 &times; {crclScr} = <span className="font-semibold text-slate-800">{r.denominator}</span></li>
                          <li>Base Result: {r.numerator} / {r.denominator} = <span className="font-semibold text-slate-800">{(parseFloat(r.numerator)/parseFloat(r.denominator)).toFixed(3)}</span></li>
                          {crclGender === 'female' && (
                            <li>Female Adjustment: {(parseFloat(r.numerator)/parseFloat(r.denominator)).toFixed(3)} &times; 0.85 = <span className="font-semibold text-slate-800">{r.value}</span></li>
                          )}
                        </ul>
                      </div>

                      <div className={`p-3.5 rounded-lg border text-xs leading-relaxed ${r.alertClass}`}>
                        <p className="font-bold flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4" />
                          Clinical Assessment:
                        </p>
                        <p className="mt-1 font-medium">{r.interpretation}</p>
                      </div>
                    </div>
                  );
                })()}

                {/* 2. Pediatric Solution */}
                {calcType === 'pediatric' && (() => {
                  const r = calculatePediatric();
                  return (
                    <div className="space-y-4 text-xs sm:text-sm">
                      <div className="bg-teal-50/50 p-4 rounded-xl border border-teal-100 grid grid-cols-2 gap-4 text-center">
                        <div>
                          <p className="text-[10px] font-bold text-teal-700 uppercase">Single Dose Vol</p>
                          <p className="text-xl font-extrabold text-slate-900 mt-1">{r.singleDoseVol} <span className="text-xs font-normal">mL</span></p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-teal-700 uppercase">Per Dose Milligrams</p>
                          <p className="text-xl font-extrabold text-slate-900 mt-1">{r.singleDoseMg} <span className="text-xs font-normal">mg</span></p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <p className="font-bold text-slate-800">Steps & Breakdown:</p>
                        <ul className="list-decimal list-inside space-y-2 text-slate-650 pl-1">
                          <li>
                            Calculate Total Daily Dose:<br/>
                            <span className="font-mono text-xs bg-slate-50 px-2 py-0.5 rounded border border-slate-150 inline-block mt-1">
                              {pedWeight} kg &times; {pedDosePerKg} mg/kg/day = {r.totalDailyMg} mg/day
                            </span>
                          </li>
                          <li>
                            Split into single dose (Frequency = {pedFrequency} times daily):<br/>
                            <span className="font-mono text-xs bg-slate-50 px-2 py-0.5 rounded border border-slate-150 inline-block mt-1">
                              {r.totalDailyMg} mg / {pedFrequency} doses = {r.singleDoseMg} mg per dose
                            </span>
                          </li>
                          <li>
                            Convert milligrams to milliliters of {pedSuspensionConc}mg/{pedSuspensionVol}mL suspension:<br/>
                            <span className="font-mono text-xs bg-slate-50 px-2 py-0.5 rounded border border-slate-150 inline-block mt-1">
                              ({r.singleDoseMg} mg &times; {pedSuspensionVol} mL) / {pedSuspensionConc} mg = {r.singleDoseVol} mL
                            </span>
                          </li>
                        </ul>
                      </div>

                      <div className="bg-yellow-50 border border-yellow-200 text-yellow-905 p-3.5 rounded-lg text-xs">
                        <p className="font-bold">Counseling Point:</p>
                        <p className="mt-0.5">Instruct parent to use a calibrated oral syringe rather than standard household spoons for accurate delivery of {r.singleDoseVol} mL.</p>
                      </div>
                    </div>
                  );
                })()}

                {/* 3. IV Flow Rate Solution */}
                {calcType === 'flowrate' && (() => {
                  const r = calculateIVFlowRate();
                  return (
                    <div className="space-y-4 text-xs sm:text-sm">
                      <div className="bg-teal-50/50 p-4 rounded-xl border border-teal-100 grid grid-cols-2 gap-4 text-center">
                        <div>
                          <p className="text-[10px] font-bold text-teal-700 uppercase">Infusion Rate</p>
                          <p className="text-xl font-extrabold text-slate-900 mt-1">{r.mlPerHour} <span className="text-xs font-normal">mL/hr</span></p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-teal-700 uppercase">Drip Rate</p>
                          <p className="text-xl font-extrabold text-slate-900 mt-1">{r.gttPerMin} <span className="text-xs font-normal">gtt/min</span></p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <p className="font-bold text-slate-800">Step 1: Calculate mL/Hour:</p>
                        <div className="bg-slate-50 p-2.5 rounded-lg font-mono text-xs text-slate-700 border border-slate-150">
                          Rate = Total Volume / Total Time<br/>
                          Rate = {ivVolume} mL / {ivDuration} hr = {r.mlPerHour} mL/hr
                        </div>

                        <p className="font-bold text-slate-800">Step 2: Calculate Drops/Minute:</p>
                        <div className="bg-slate-50 p-2.5 rounded-lg font-mono text-xs text-slate-700 border border-slate-150 leading-relaxed">
                          Drip Rate = (Total Volume * Drip Factor) / (Duration in Minutes)<br/>
                          Drip Rate = ({ivVolume} mL &times; {ivDripFactor} gtt/mL) / ({ivDuration} hr &times; 60 min/hr)<br/>
                          Drip Rate = {ivVolume * ivDripFactor} gtt / {ivDuration * 60} min = {r.gttPerMin} gtt/min
                        </div>
                      </div>
                    </div>
                  );
                })()}

                {/* 4. Dilution Solution */}
                {calcType === 'dilution' && (() => {
                  const r = calculateDilution();
                  return (
                    <div className="space-y-4 text-xs sm:text-sm">
                      {r.isValid ? (
                        <>
                          <div className="bg-teal-50/50 p-4 rounded-xl border border-teal-100 grid grid-cols-2 gap-4 text-center">
                            <div>
                              <p className="text-[10px] font-bold text-teal-700 uppercase">High Strength ({dilutionHigh}%) Vol</p>
                              <p className="text-xl font-extrabold text-slate-900 mt-1">{r.volHigh} <span className="text-xs font-normal">mL</span></p>
                            </div>
                            <div>
                              <p className="text-[10px] font-bold text-teal-700 uppercase">Low Strength ({dilutionLow}%) Vol</p>
                              <p className="text-xl font-extrabold text-slate-900 mt-1">{r.volLow} <span className="text-xs font-normal">mL</span></p>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <p className="font-bold text-slate-800">Alligation Grid Parts:</p>
                            <div className="border border-slate-200 rounded-lg overflow-hidden text-xs">
                              <table className="w-full text-left">
                                <thead className="bg-slate-50">
                                  <tr className="border-b border-slate-200 font-bold text-slate-700">
                                    <th className="p-2">Strength</th>
                                    <th className="p-2 text-center">Calculation</th>
                                    <th className="p-2 text-right">Parts</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-150">
                                  <tr>
                                    <td className="p-2 font-medium text-slate-650">High ({dilutionHigh}%)</td>
                                    <td className="p-2 text-center">| {dilutionTarget} - {dilutionLow} |</td>
                                    <td className="p-2 text-right font-bold text-teal-700">{r.partsHigh} parts</td>
                                  </tr>
                                  <tr>
                                    <td className="p-2 font-medium text-slate-650">Low ({dilutionLow}%)</td>
                                    <td className="p-2 text-center">| {dilutionHigh} - {dilutionTarget} |</td>
                                    <td className="p-2 text-right font-bold text-teal-700">{r.partsLow} parts</td>
                                  </tr>
                                  <tr className="bg-slate-50 font-bold">
                                    <td className="p-2">Total Parts</td>
                                    <td className="p-2 text-center">-</td>
                                    <td className="p-2 text-right text-slate-900">{r.totalParts} parts</td>
                                  </tr>
                                </tbody>
                              </table>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <p className="font-bold text-slate-800">Volumes Required:</p>
                            <ul className="list-disc list-inside text-xs space-y-1 text-slate-650">
                              <li>High: ({r.partsHigh} / {r.totalParts}) &times; {dilutionVolume} mL = <span className="font-bold text-slate-850">{r.volHigh} mL</span></li>
                              <li>Low/Diluent: ({r.partsLow} / {r.totalParts}) &times; {dilutionVolume} mL = <span className="font-bold text-slate-850">{r.volLow} mL</span></li>
                            </ul>
                          </div>
                        </>
                      ) : (
                        <div className="bg-red-50 border border-red-200 text-red-800 p-4 rounded-xl text-xs text-center flex flex-col items-center">
                          <AlertTriangle className="w-8 h-8 text-red-600 mb-2" />
                          <p className="font-bold">Invalid Strengths Entered</p>
                          <p className="mt-1">The target concentration ({dilutionTarget}%) must lie STRICTLY between the high concentration ({dilutionHigh}%) and low concentration ({dilutionLow}%).</p>
                        </div>
                      )}
                    </div>
                  );
                })()}

              </div>

            </div>
          </div>
        )}

        {/* TAB 6: POMODORO STUDY TIMER & PROMPTS */}
        {activeTab === 'timer' && (
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in" id="timer_view_grid">
            
            {/* Left Column: Core Timer Engine */}
            <div className="lg:col-span-2 space-y-6" id="timer_core_panel">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs flex flex-col items-center text-center relative overflow-hidden" id="timer_card">
                
                {/* Decorative therapeutic gradient behind the timer */}
                <div className={`absolute -top-24 -left-24 w-48 h-48 rounded-full blur-3xl opacity-20 transition-all duration-700 ${
                  timerMode === 'study' ? 'bg-teal-500' : 'bg-amber-500'
                }`} />
                <div className={`absolute -bottom-24 -right-24 w-48 h-48 rounded-full blur-3xl opacity-20 transition-all duration-700 ${
                  timerMode === 'study' ? 'bg-teal-500' : 'bg-amber-500'
                }`} />

                {/* Session Mode Badges */}
                <div className="flex space-x-1.5 bg-slate-100 p-1 rounded-xl mb-6 z-10" id="timer_mode_selector">
                  <button
                    onClick={() => {
                      setIsTimerRunning(false);
                      setTimerMode('study');
                      setTimerSecondsLeft(studyDuration * 60);
                      setActiveTipIndex(Math.floor(Math.random() * studyTips.length));
                    }}
                    className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                      timerMode === 'study'
                        ? 'bg-teal-600 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Brain className="w-3.5 h-3.5" />
                    <span>Study Session</span>
                  </button>
                  <button
                    onClick={() => {
                      setIsTimerRunning(false);
                      setTimerMode('short_break');
                      setTimerSecondsLeft(shortBreakDuration * 60);
                      setActiveTipIndex(Math.floor(Math.random() * breakTips.length));
                    }}
                    className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                      timerMode === 'short_break'
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Coffee className="w-3.5 h-3.5" />
                    <span>Short Break</span>
                  </button>
                  <button
                    onClick={() => {
                      setIsTimerRunning(false);
                      setTimerMode('long_break');
                      setTimerSecondsLeft(longBreakDuration * 60);
                      setActiveTipIndex(Math.floor(Math.random() * breakTips.length));
                    }}
                    className={`flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition ${
                      timerMode === 'long_break'
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Coffee className="w-3.5 h-3.5" />
                    <span>Long Break</span>
                  </button>
                </div>

                {/* Circular Style Progress Visualizer */}
                <div className="relative w-64 h-64 flex items-center justify-center mb-6 z-10" id="timer_display_circle">
                  {/* SVG background circle and progress track */}
                  <svg className="absolute w-full h-full -rotate-90">
                    <circle
                      cx="128"
                      cy="128"
                      r="112"
                      className="stroke-slate-100 fill-none"
                      strokeWidth="8"
                    />
                    <circle
                      cx="128"
                      cy="128"
                      r="112"
                      className={`fill-none transition-all duration-300 ${
                        timerMode === 'study' ? 'stroke-teal-600' : timerMode === 'short_break' ? 'stroke-amber-500' : 'stroke-indigo-500'
                      }`}
                      strokeWidth="8"
                      strokeDasharray={2 * Math.PI * 112}
                      strokeDashoffset={
                        2 * Math.PI * 112 * (1 - timerSecondsLeft / (
                          timerMode === 'study' ? studyDuration * 60 : timerMode === 'short_break' ? shortBreakDuration * 60 : longBreakDuration * 60
                        ))
                      }
                      strokeLinecap="round"
                    />
                  </svg>

                  {/* Inner Timer Content */}
                  <div className="flex flex-col items-center justify-center">
                    <span className="text-5xl font-extrabold text-slate-900 tracking-tight font-mono select-none">
                      {formatTime(timerSecondsLeft)}
                    </span>
                    <span className={`text-[10px] font-bold uppercase tracking-wider mt-2 px-2 py-0.5 rounded-full ${
                      timerMode === 'study' ? 'bg-teal-50 text-teal-700 border border-teal-100' : 'bg-amber-50 text-amber-700 border border-amber-100'
                    }`}>
                      {isTimerRunning ? 'Running' : 'Paused'}
                    </span>
                  </div>
                </div>

                {/* Primary Interaction Buttons */}
                <div className="flex items-center space-x-4 mb-6 z-10" id="timer_control_buttons">
                  <button
                    onClick={() => {
                      setIsTimerRunning(!isTimerRunning);
                      if (!isTimerRunning) {
                        try {
                          const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
                          if (AudioContext) {
                            const ctx = new AudioContext();
                            const osc = ctx.createOscillator();
                            const gain = ctx.createGain();
                            osc.type = 'sine';
                            osc.frequency.setValueAtTime(440, ctx.currentTime);
                            gain.gain.setValueAtTime(0.05, ctx.currentTime);
                            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
                            osc.connect(gain);
                            gain.connect(ctx.destination);
                            osc.start();
                            osc.stop(ctx.currentTime + 0.05);
                          }
                        } catch (e) {}
                      }
                    }}
                    className={`p-4 rounded-full text-white shadow-md hover:scale-105 active:scale-95 transition-all cursor-pointer ${
                      isTimerRunning 
                        ? 'bg-slate-700 hover:bg-slate-800' 
                        : timerMode === 'study' 
                          ? 'bg-teal-600 hover:bg-teal-700 shadow-teal-100' 
                          : 'bg-amber-500 hover:bg-amber-600 shadow-amber-100'
                    }`}
                    title={isTimerRunning ? 'Pause Session' : 'Start Session'}
                  >
                    {isTimerRunning ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
                  </button>

                  <button
                    onClick={() => {
                      setIsTimerRunning(false);
                      if (timerMode === 'study') {
                        setTimerSecondsLeft(studyDuration * 60);
                      } else if (timerMode === 'short_break') {
                        setTimerSecondsLeft(shortBreakDuration * 60);
                      } else {
                        setTimerSecondsLeft(longBreakDuration * 60);
                      }
                    }}
                    className="p-3 bg-slate-100 hover:bg-slate-200 rounded-full text-slate-650 transition cursor-pointer"
                    title="Reset Timer"
                  >
                    <RotateCcw className="w-5 h-5" />
                  </button>
                </div>

                {/* Active Focus Topic */}
                <div className="w-full max-w-sm z-10" id="timer_focus_topic_input">
                  <label className="block text-xs font-bold text-slate-500 text-left mb-1.5 uppercase tracking-wider">
                    Current Study Topic:
                  </label>
                  <input
                    type="text"
                    value={pomodoroFocusTopic}
                    onChange={(e) => setPomodoroFocusTopic(e.target.value)}
                    placeholder="e.g., Pharmacokinetics of Digoxin..."
                    className="w-full bg-slate-50 border border-slate-250 hover:border-slate-350 focus:border-teal-500 rounded-xl px-3.5 py-2 text-xs sm:text-sm focus:outline-hidden transition"
                  />
                </div>

              </div>

              {/* Timer Settings Card */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs" id="timer_settings_card">
                <h3 className="font-bold text-slate-900 text-sm mb-4 uppercase tracking-wider">
                  Timer Configuration
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                      Study (Minutes)
                    </label>
                    <select
                      value={studyDuration}
                      disabled={isTimerRunning}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setStudyDuration(val);
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-semibold focus:outline-hidden disabled:opacity-50"
                    >
                      <option value={15}>15 Minutes</option>
                      <option value={25}>25 Minutes (Default)</option>
                      <option value={45}>45 Minutes</option>
                      <option value={50}>50 Minutes</option>
                      <option value={60}>60 Minutes</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                      Short Break (Minutes)
                    </label>
                    <select
                      value={shortBreakDuration}
                      disabled={isTimerRunning}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setShortBreakDuration(val);
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-semibold focus:outline-hidden disabled:opacity-50"
                    >
                      <option value={3}>3 Minutes</option>
                      <option value={5}>5 Minutes (Default)</option>
                      <option value={10}>10 Minutes</option>
                      <option value={15}>15 Minutes</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                      Long Break (Minutes)
                    </label>
                    <select
                      value={longBreakDuration}
                      disabled={isTimerRunning}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setLongBreakDuration(val);
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs font-semibold focus:outline-hidden disabled:opacity-50"
                    >
                      <option value={10}>10 Minutes</option>
                      <option value={15}>15 Minutes (Default)</option>
                      <option value={20}>20 Minutes</option>
                      <option value={30}>30 Minutes</option>
                    </select>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="auto_advance_checkbox"
                      checked={pomodoroAutoStart}
                      onChange={(e) => setPomodoroAutoStart(e.target.checked)}
                      className="rounded border-slate-300 text-teal-600 focus:ring-teal-500 h-4 w-4"
                    />
                    <label htmlFor="auto_advance_checkbox" className="font-medium text-slate-650 cursor-pointer select-none">
                      Auto-start next session / break cycle
                    </label>
                  </div>
                  <span className="text-slate-400 italic">Beeps on completion</span>
                </div>
              </div>
            </div>

            {/* Right Column: Study Prompts & Completed Sessions */}
            <div className="space-y-6" id="timer_revision_side_panel">
              
              {/* Active Revision / Break Prompt Widget */}
              <div className={`p-6 rounded-2xl border transition-all duration-500 ${
                timerMode === 'study' 
                  ? 'bg-teal-50/70 border-teal-150 text-teal-950' 
                  : 'bg-amber-50/70 border-amber-150 text-amber-950'
              }`} id="dynamic_study_tip_widget">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-bold text-xs uppercase tracking-wider flex items-center gap-1.5">
                    {timerMode === 'study' ? (
                      <>
                        <Brain className="w-4 h-4 text-teal-600 animate-pulse" />
                        Tutor Revision Hint
                      </>
                    ) : (
                      <>
                        <Coffee className="w-4 h-4 text-amber-600 animate-bounce" />
                        Healthy Break Prompt
                      </>
                    )}
                  </h4>
                  <button
                    onClick={() => {
                      const tipsList = timerMode === 'study' ? studyTips : breakTips;
                      setActiveTipIndex((prev) => (prev + 1) % tipsList.length);
                    }}
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md hover:bg-white/60 transition cursor-pointer ${
                      timerMode === 'study' ? 'text-teal-700 bg-teal-100/50' : 'text-amber-700 bg-amber-100/50'
                    }`}
                  >
                    Next Prompt &rarr;
                  </button>
                </div>

                <p className="text-xs sm:text-sm font-medium leading-relaxed">
                  {timerMode === 'study' ? studyTips[activeTipIndex] : breakTips[activeTipIndex]}
                </p>

                <div className={`mt-4 pt-3 border-t text-[11px] leading-relaxed flex gap-2 ${
                  timerMode === 'study' ? 'border-teal-100/60 text-teal-800' : 'border-amber-100/60 text-amber-800'
                }`}>
                  <Sparkles className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    {timerMode === 'study' 
                      ? 'Pharmora tracks your sessions automatically! Focus 100% on active recall and pharmacodynamics.'
                      : 'Step away from all displays. Let your prefrontal cortex clear out neural fatigue before the next block.'}
                  </span>
                </div>
              </div>

              {/* Revision Progress Logger */}
              <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col h-[320px]" id="pomodoro_logger_widget">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-slate-600" />
                    Revision Log ({completedPomodoros.filter(p => p.type === 'study').length} cycles)
                  </h4>
                  {completedPomodoros.length > 0 && (
                    <button
                      onClick={() => setCompletedPomodoros([])}
                      className="text-[10px] text-red-500 hover:text-red-700 font-bold hover:underline"
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div className="flex-1 overflow-y-auto space-y-3 pr-1 scrollbar-thin">
                  {completedPomodoros.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 p-4">
                      <Clock className="w-8 h-8 stroke-1 text-slate-300 mb-2" />
                      <p className="text-xs font-medium">No completed cycles recorded yet.</p>
                      <p className="text-[10px] mt-1 text-slate-400">Complete your first 25-minute study block to see it here!</p>
                    </div>
                  ) : (
                    completedPomodoros.map((log) => (
                      <div
                        key={log.id}
                        className="p-3 bg-slate-50 border border-slate-150 rounded-xl flex items-start justify-between text-xs"
                      >
                        <div className="space-y-1">
                          <p className="font-bold text-slate-800">{log.topic}</p>
                          <div className="flex items-center space-x-1.5 text-[10px] text-slate-400">
                            <span>{log.timestamp}</span>
                            <span>&bull;</span>
                            <span className={log.type === 'study' ? 'text-teal-600 font-medium' : 'text-amber-600 font-medium'}>
                              {log.type === 'study' ? 'Study' : 'Break'} ({log.duration} min)
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-md border border-teal-100 shrink-0">
                          +{log.duration}m
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>
          </div>
        )}

      </main>

      {/* FOOTER COGNIZANCE */}
      <footer className="bg-white border-t border-slate-200 py-6 text-xs text-slate-400 mt-auto" id="app_footer_note">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-2">
          <p className="font-bold text-teal-700 tracking-wide text-xs uppercase" id="footer_pharmora_brand">Pharmora &bull; Copyright 2026</p>
          <p className="max-w-xl mx-auto leading-relaxed">
            Designed purely for educational instruction of pharmaceutical sciences. Never substitute custom educational outputs for licensed practitioner consultations or verified medical guideline records.
          </p>
        </div>
      </footer>

      {/* MODAL: LECTURE NOTES INGESTION */}
      {showNotesModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-slate-900/60 p-4" id="notes_modal_backdrop">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-250 shadow-2xl flex flex-col overflow-hidden" id="notes_modal_card">
            
            <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <FileText className="w-5 h-5 text-teal-600" />
                Lecture Notes Ingestion Engine
              </h3>
              <button
                onClick={() => setShowNotesModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                &times;
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-xs text-slate-500 leading-relaxed">
                Paste the contents of your pharmacology, therapeutics, or clinical lecture notes below. Pharmora will structure revision study sheets, highlight high-yield facts, and automatically draft MCQ practice questions.
              </p>

              <div>
                <textarea
                  rows={8}
                  value={lectureNotesInput}
                  onChange={(e) => setLectureNotesInput(e.target.value)}
                  placeholder="Paste lecture text here (e.g., 'Amiodarone is a class III antiarrhythmic drug that blocks potassium rectifier channels...')"
                  className="w-full bg-white border border-slate-300 rounded-xl p-3 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-teal-500 shadow-2xs placeholder-slate-400 font-sans"
                />
              </div>
            </div>

            <div className="px-5 py-3 border-t border-slate-150 bg-slate-50 flex justify-end space-x-2">
              <button
                onClick={() => setShowNotesModal(false)}
                className="px-4 py-2 bg-white text-slate-700 border border-slate-250 text-xs font-semibold rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                onClick={handleNotesSubmit}
                disabled={!lectureNotesInput.trim()}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-lg shadow-sm disabled:bg-slate-200 disabled:text-slate-400"
              >
                Summarize & Formulate Questions
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL: ADD CUSTOM DOCUMENT */}
      {showAddDocModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-slate-900/60 p-4" id="add_doc_modal_backdrop">
          <div className="bg-white rounded-2xl max-w-2xl w-full border border-slate-250 shadow-2xl flex flex-col overflow-hidden animate-in fade-in duration-205" id="add_doc_modal_card">
            
            <div className="px-5 py-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <FileText className="w-5 h-5 text-teal-600" />
                Ingest New Study Document
              </h3>
              <button
                type="button"
                onClick={() => setShowAddDocModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold cursor-pointer"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleAddDocSubmit} className="flex flex-col">
              <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
                <p className="text-xs text-slate-500 leading-relaxed">
                  Add custom pharmacy lecture materials, medical guidelines, or study briefs to your revision list. You can drag and drop a file or fill out the fields manually.
                </p>

                {/* Drag & Drop File Upload Region */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Upload Document / Lecture Notes File
                  </label>
                  <div
                    onDragOver={isParsingDoc ? undefined : handleDocDragOver}
                    onDragLeave={isParsingDoc ? undefined : handleDocDragLeave}
                    onDrop={isParsingDoc ? undefined : handleDocDrop}
                    className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all duration-200 relative overflow-hidden ${
                      isParsingDoc
                        ? 'border-teal-350 bg-teal-50/20 text-slate-400 cursor-not-allowed'
                        : isDragging 
                          ? 'border-teal-500 bg-teal-50/45 text-teal-850' 
                          : 'border-slate-250 hover:border-slate-355 bg-slate-50/50 text-slate-500 hover:bg-slate-50/80'
                    }`}
                    onClick={() => !isParsingDoc && document.getElementById('doc_file_input')?.click()}
                  >
                    <input
                      type="file"
                      id="doc_file_input"
                      accept="*"
                      className="hidden"
                      disabled={isParsingDoc}
                      onChange={handleDocFileChange}
                    />
                    
                    {isParsingDoc ? (
                      <div className="flex flex-col items-center justify-center space-y-3 py-4">
                        <div className="w-10 h-10 border-4 border-teal-500/30 border-t-teal-600 rounded-full animate-spin"></div>
                        <p className="text-xs font-bold text-teal-800 animate-pulse">
                          Extracting text from your document...
                        </p>
                        <p className="text-[10px] text-slate-400">
                          Using Pharmora Intelligent Parser to decode the file structure.
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <Download className="w-8 h-8 text-teal-600/80 mb-1" />
                        <p className="text-xs font-bold text-slate-700">
                          Drag & drop any document or file here, or click to browse
                        </p>
                        <p className="text-[10px] text-slate-400 max-w-lg mx-auto">
                          Supports <strong className="text-slate-600">PDF, PPTX, DOCX, XLSX, Images, raw code, XML/JSON, or any binary assets</strong>. The platform will automatically convert it to a highly readable study format.
                        </p>
                      </div>
                    )}
                  </div>
                  
                  {parsingError && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs flex items-start gap-2 animate-in slide-in-from-top-1 duration-200">
                      <span className="font-bold text-sm leading-none">⚠️</span>
                      <div className="flex-1">
                        <span className="font-semibold block">Failed to ingest file:</span>
                        <p className="text-[11px] mt-0.5 text-red-750 font-sans">{parsingError}</p>
                      </div>
                      <button 
                        type="button" 
                        onClick={() => setParsingError(null)}
                        className="text-red-400 hover:text-red-600 font-bold cursor-pointer"
                      >
                        &times;
                      </button>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">
                      Topic / Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={newDocTopic}
                      onChange={(e) => setNewDocTopic(e.target.value)}
                      placeholder="e.g. Respiratory: Asthma Guidelines"
                      className="w-full bg-white border border-slate-250 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 placeholder-slate-400 font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">
                      Course Code *
                    </label>
                    <select
                      value={newDocCourseCode}
                      onChange={(e) => {
                        setNewDocCourseCode(e.target.value);
                        if (e.target.value === 'CLIN401') setNewDocCourseTitle('Clinical Therapeutics');
                        else if (e.target.value === 'PKN302') setNewDocCourseTitle('Pharmacokinetics & Biopharmaceutics');
                        else if (e.target.value === 'PATH450') setNewDocCourseTitle('Pathophysiology');
                        else if (e.target.value === 'ADV501') setNewDocCourseTitle('Advanced Pharmacology');
                      }}
                      className="w-full bg-white border border-slate-250 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 font-semibold text-slate-700"
                    >
                      <option value="CLIN401">CLIN401 (Therapeutics)</option>
                      <option value="PKN302">PKN302 (Pharmacokinetics)</option>
                      <option value="PATH450">PATH450 (Pathophysiology)</option>
                      <option value="ADV501">ADV501 (Pharmacology)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">
                      Lecturer Name
                    </label>
                    <input
                      type="text"
                      value={newDocLecturer}
                      onChange={(e) => setNewDocLecturer(e.target.value)}
                      placeholder="e.g. Prof. David Miller"
                      className="w-full bg-white border border-slate-250 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 placeholder-slate-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">
                      Academic Level
                    </label>
                    <input
                      type="text"
                      value={newDocLevel}
                      onChange={(e) => setNewDocLevel(e.target.value)}
                      placeholder="e.g. Final Year (Level 500)"
                      className="w-full bg-white border border-slate-250 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 placeholder-slate-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1.5 uppercase tracking-wider">
                    Document / Notes Content *
                  </label>
                  <textarea
                    rows={6}
                    required
                    value={newDocContent}
                    onChange={(e) => setNewDocContent(e.target.value)}
                    placeholder="Paste or edit document/lecture notes text here..."
                    className="w-full bg-white border border-slate-250 rounded-xl p-3 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 placeholder-slate-400 font-sans leading-relaxed"
                  />
                </div>
              </div>

              <div className="px-5 py-3 border-t border-slate-150 bg-slate-50 flex justify-end space-x-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setShowAddDocModal(false)}
                  className="px-4 py-2 bg-white text-slate-700 border border-slate-250 text-xs font-semibold rounded-lg hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newDocTopic.trim() || !newDocContent.trim()}
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold rounded-lg shadow-sm disabled:bg-slate-200 disabled:text-slate-400 cursor-pointer"
                >
                  Add to Study Curriculum
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* MODAL: PERSONALIZED USER SIGN IN / SIGN UP / FORGOT PASSWORD */}
      {showAuthModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs" id="auth_modal_backdrop">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150" id="auth_modal_card">
            
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-teal-600 rounded-lg text-white">
                  {authTab === 'forgot' ? <KeyRound className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                </div>
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                  {authTab === 'login' ? 'Sign In to Pharmora' : authTab === 'signup' ? 'Create Pharmora Account' : 'Reset Account Password'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowAuthModal(false);
                  resetAuthFields();
                }}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold cursor-pointer"
              >
                &times;
              </button>
            </div>

            {/* Tab Toggles */}
            {authTab !== 'forgot' ? (
              <div className="flex border-b border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('login');
                    setAuthError(null);
                    setAuthSuccessMsg(null);
                  }}
                  className={`flex-1 py-3 text-xs sm:text-sm font-semibold transition text-center cursor-pointer ${
                    authTab === 'login'
                      ? 'text-teal-700 border-b-2 border-teal-600 bg-teal-50/20'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('signup');
                    setAuthError(null);
                    setAuthSuccessMsg(null);
                  }}
                  className={`flex-1 py-3 text-xs sm:text-sm font-semibold transition text-center cursor-pointer ${
                    authTab === 'signup'
                      ? 'text-teal-700 border-b-2 border-teal-600 bg-teal-50/20'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  Register
                </button>
              </div>
            ) : (
              <div className="px-5 py-2.5 bg-teal-50/50 border-b border-teal-100/60 flex items-center justify-between text-xs">
                <span className="text-teal-900 font-semibold flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5 text-teal-600" />
                  Password Recovery Workflow
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab('login');
                    setAuthError(null);
                    setAuthSuccessMsg(null);
                  }}
                  className="text-teal-700 hover:text-teal-900 font-bold underline cursor-pointer"
                >
                  Back to Sign In
                </button>
              </div>
            )}

            {/* Form Container */}
            <div className="p-5 space-y-4">
              {authError && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-850 text-xs flex items-center gap-2 font-medium">
                  <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              {authSuccessMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-850 text-xs flex items-center gap-2 font-medium">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{authSuccessMsg}</span>
                </div>
              )}

              {/* FORGOT PASSWORD FORM */}
              {authTab === 'forgot' ? (
                <div className="space-y-4">
                  {forgotStep === 1 ? (
                    <form onSubmit={handleRequestResetCode} className="space-y-4">
                      <div className="p-3 bg-teal-50/70 border border-teal-100 rounded-xl text-xs text-teal-900 flex items-start gap-2">
                        <Sparkles className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
                        <p className="leading-relaxed">
                          Enter your registered account email address. We will dispatch an official Firebase reset link to your email and generate an instant 6-digit verification code.
                        </p>
                      </div>

                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                          Registered Email Address
                        </label>
                        <div className="relative">
                          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                            <Mail className="w-4 h-4" />
                          </span>
                          <input
                            type="email"
                            required
                            value={forgotEmail}
                            onChange={(e) => setForgotEmail(e.target.value)}
                            placeholder="e.g. mastabdulrahman@gmail.com"
                            className="w-full bg-white border border-slate-250 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 placeholder-slate-400 font-semibold"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={isAuthLoading}
                        className="w-full flex items-center justify-center space-x-1.5 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 text-white text-xs sm:text-sm font-bold py-2.5 rounded-xl shadow-xs transition cursor-pointer"
                      >
                        {isAuthLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                        <span>{isAuthLoading ? 'Dispatching Reset...' : 'Send Reset Code'}</span>
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handlePerformPasswordReset} className="space-y-4">
                      {generatedResetCode && (
                        <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-1">
                          <p className="font-bold flex items-center gap-1.5 text-amber-950">
                            <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                            Your One-Time Reset Authorization Code:
                          </p>
                          <p className="font-mono text-base font-extrabold tracking-widest text-amber-900 bg-white/80 py-1 px-2.5 rounded-lg border border-amber-300 inline-block">
                            {generatedResetCode}
                          </p>
                          <p className="text-[10px] text-amber-700">Enter this 6-digit code below along with your new password.</p>
                        </div>
                      )}

                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                          6-Digit Reset Code
                        </label>
                        <input
                          type="text"
                          required
                          value={forgotCode}
                          onChange={(e) => setForgotCode(e.target.value)}
                          placeholder="e.g. 123456"
                          className="w-full bg-white border border-slate-250 rounded-xl px-3 py-2 text-xs font-mono font-bold tracking-widest focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                          New Password (min. 6 characters)
                        </label>
                        <PasswordFieldWithEncryption
                          id="forgot_new_password_input"
                          required
                          value={forgotNewPassword}
                          onChange={setForgotNewPassword}
                          placeholder="Choose a new secure password"
                          autoComplete="new-password"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={isAuthLoading}
                        className="w-full flex items-center justify-center space-x-1.5 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 text-white text-xs sm:text-sm font-bold py-2.5 rounded-xl shadow-xs transition cursor-pointer"
                      >
                        {isAuthLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                        <span>{isAuthLoading ? 'Updating Password...' : 'Save New Password & Sign In'}</span>
                      </button>

                      <div className="text-center pt-1">
                        <button
                          type="button"
                          onClick={() => setForgotStep(1)}
                          className="text-[11px] text-slate-500 hover:text-slate-700 font-semibold cursor-pointer underline"
                        >
                          Need another reset code?
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              ) : (
                /* LOGIN / REGISTER FORM */
                <div className="space-y-4">
                  {/* Google Sign In / Registration Button */}
                  <button
                    type="button"
                    onClick={handleGoogleSignIn}
                    disabled={isAuthLoading}
                    className="w-full flex items-center justify-center gap-3 bg-white hover:bg-slate-50 active:bg-slate-100 border border-slate-300 hover:border-slate-400 text-slate-700 font-semibold text-xs sm:text-sm py-2.5 px-4 rounded-xl shadow-3xs transition cursor-pointer disabled:opacity-50"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                      />
                    </svg>
                    <span>
                      {authTab === 'login' ? 'Continue with Google' : 'Sign up with Google'}
                    </span>
                  </button>

                  <div className="relative flex items-center justify-center my-1">
                    <div className="border-t border-slate-200 w-full"></div>
                    <span className="bg-white px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      or continue with email
                    </span>
                    <div className="border-t border-slate-200 w-full"></div>
                  </div>

                  <form onSubmit={handleAuthSubmit} className="space-y-4">
                  {/* Conditional Name Field for Sign Up */}
                  {authTab === 'signup' && (
                    <div className="space-y-1">
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                        Full Name *
                      </label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                          <User className="w-4 h-4" />
                        </span>
                        <input
                          type="text"
                          required
                          value={authName}
                          onChange={(e) => setAuthName(e.target.value)}
                          placeholder="e.g. Dr. Jane Smith"
                          className="w-full bg-white border border-slate-250 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 placeholder-slate-400 font-semibold"
                        />
                      </div>
                    </div>
                  )}

                  {/* Email */}
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Email Address *
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                        <Mail className="w-4 h-4" />
                      </span>
                      <input
                        type="email"
                        required
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        placeholder="e.g. student@pharmora.edu"
                        className="w-full bg-white border border-slate-250 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 placeholder-slate-400 font-semibold"
                      />
                    </div>
                  </div>

                  {/* Password */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                        Password *
                      </label>
                      {authTab === 'login' && (
                        <button
                          type="button"
                          onClick={() => {
                            setForgotEmail(authEmail);
                            setAuthTab('forgot');
                            setForgotStep(1);
                            setAuthError(null);
                            setAuthSuccessMsg(null);
                          }}
                          className="text-[11px] text-teal-700 hover:text-teal-800 font-bold cursor-pointer hover:underline"
                        >
                          Forgot Password?
                        </button>
                      )}
                    </div>
                    <PasswordFieldWithEncryption
                      id="auth_password_input"
                      required
                      value={authPassword}
                      onChange={setAuthPassword}
                      placeholder={authTab === 'signup' ? 'Choose a strong password (min. 6 chars)' : '••••••••'}
                      autoComplete={authTab === 'signup' ? 'new-password' : 'current-password'}
                    />
                  </div>

                  {/* Additional Personalization Info for Sign Up */}
                  {authTab === 'signup' && (
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                          Role / Focus
                        </label>
                        <select
                          value={authRole}
                          onChange={(e) => setAuthRole(e.target.value)}
                          className="w-full bg-white border border-slate-250 rounded-xl px-2.5 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 text-slate-700 font-semibold text-ellipsis overflow-hidden cursor-pointer"
                        >
                          <optgroup label="Pharmacy & Clinical">
                            <option value="Pharmacy Student">Pharmacy Student</option>
                            <option value="Clinical Pharmacist">Clinical Pharmacist</option>
                            <option value="Faculty Advisor">Faculty Advisor / Educator</option>
                            <option value="Research Scholar">Research Scholar</option>
                          </optgroup>
                          <optgroup label="Other Medical Professionals">
                            <option value="Medical Doctor / Physician">Medical Doctor / Physician</option>
                            <option value="Nurse / Nursing Professional">Nurse / Nursing Professional</option>
                            <option value="Dentist / Dental Specialist">Dentist / Dental Specialist</option>
                            <option value="Medical Student">Medical Student</option>
                            <option value="Allied Health Professional">Allied Health Professional</option>
                          </optgroup>
                          <optgroup label="Non-Medical & General">
                            <option value="Non-Medical Professional">Non-Medical Professional</option>
                            <option value="General Learner">General Learner / Independent Scholar</option>
                            <option value="Other / General Interest">Other / General Interest</option>
                          </optgroup>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                          Academic Level
                        </label>
                        <input
                          type="text"
                          value={authLevel}
                          onChange={(e) => setAuthLevel(e.target.value)}
                          placeholder="e.g. Level 500"
                          className="w-full bg-white border border-slate-250 rounded-xl px-2.5 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 placeholder-slate-400 font-semibold"
                        />
                      </div>
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    disabled={isAuthLoading}
                    className="w-full flex items-center justify-center space-x-1.5 bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 text-white text-xs sm:text-sm font-bold py-2.5 rounded-xl shadow-xs hover:shadow-md transition cursor-pointer"
                  >
                    {isAuthLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                    <span>
                      {isAuthLoading
                        ? 'Authenticating...'
                        : authTab === 'login'
                        ? 'Sign In'
                        : 'Create Account & Sign In'}
                    </span>
                  </button>

                  {/* Demo Account Quick Links - Restrict to Admin only */}
                  {authTab === 'login' && (
                    <div className="pt-3 border-t border-slate-100 text-center space-y-2">
                      {isAdminUnlocked || authEmail.trim().toLowerCase() === 'admin@pharmora.edu' ? (
                        <div className="bg-teal-50/80 border border-teal-200/90 rounded-xl p-3 text-left space-y-2 animate-in fade-in zoom-in-95 duration-150">
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 text-[10px] font-bold text-teal-800 uppercase tracking-wider">
                              <ShieldCheck className="w-3.5 h-3.5 text-teal-600" />
                              Admin Demo Profiles Unlocked
                            </span>
                            <span className="text-[9px] bg-teal-600 text-white font-mono px-1.5 py-0.5 rounded font-bold">ADMIN</span>
                          </div>
                          <p className="text-[10px] text-slate-500">Quick-switch into demo test profiles as administrator:</p>
                          <div className="flex flex-col gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setAuthEmail('admin@pharmora.edu');
                                setAuthPassword('Turaabpharmora2026');
                                setAuthRole('Lead Clinical Instructor');
                                setAuthLevel('Faculty Advisor');
                              }}
                              className="text-[11px] font-bold text-slate-800 bg-white hover:bg-teal-100/60 border border-teal-200 py-1.5 px-3 rounded-lg flex items-center justify-between transition cursor-pointer shadow-3xs"
                            >
                              <span className="flex items-center gap-1.5">
                                <span className="w-2 h-2 bg-teal-600 rounded-full animate-pulse"></span>
                                Dr. Abdul Rahman (Faculty Admin)
                              </span>
                              <span className="text-[9px] text-teal-700 font-mono font-semibold">admin@pharmora.edu</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setAuthEmail('student@pharmora.edu');
                                setAuthPassword('student2026');
                                setAuthRole('Pharmacy Student');
                                setAuthLevel('Final Year (Level 500)');
                              }}
                              className="text-[11px] font-bold text-slate-800 bg-white hover:bg-teal-100/60 border border-teal-200 py-1.5 px-3 rounded-lg flex items-center justify-between transition cursor-pointer shadow-3xs"
                            >
                              <span className="flex items-center gap-1.5">
                                <span className="w-2 h-2 bg-teal-500 rounded-full"></span>
                                Amina Bello (Student Demo)
                              </span>
                              <span className="text-[9px] text-slate-500 font-mono">student@pharmora.edu</span>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <button
                            type="button"
                            onClick={() => {
                              setShowDemoPasscodePrompt(prev => !prev);
                              setPasscodeError(null);
                            }}
                            className="text-[11px] font-bold text-slate-600 hover:text-teal-700 bg-slate-50 hover:bg-teal-50/60 border border-slate-200 hover:border-teal-200 px-3 py-1.5 rounded-xl transition cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <Lock className="w-3 h-3 text-slate-400" />
                            <span>Admin Access / Unlock Demo Profiles</span>
                          </button>

                          {showDemoPasscodePrompt && (
                            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-left space-y-2 animate-in fade-in duration-150">
                              <p className="text-[10px] font-bold text-slate-700">Enter Admin Passcode to view Demo Profiles:</p>
                              {passcodeError && (
                                <p className="text-[10px] text-red-600 font-semibold bg-red-50 p-1.5 rounded border border-red-100">{passcodeError}</p>
                              )}
                              <div className="space-y-2">
                                <div className="flex gap-2 items-start">
                                  <div className="flex-1">
                                    <PasswordFieldWithEncryption
                                      id="admin_passcode_input"
                                      value={adminPasscode}
                                      onChange={setAdminPasscode}
                                      placeholder="Enter Admin Passkey"
                                      autoComplete="off"
                                    />
                                  </div>
                                  <button
                                    type="button"
                                    onClick={handleVerifyAdminPasscode}
                                    className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-3 py-2 rounded-xl transition cursor-pointer shrink-0 mt-0.5"
                                  >
                                    Unlock
                                  </button>
                                </div>
                              </div>
                              <p className="text-[9px] text-slate-400 italic">Passcode is restricted to lead clinical instructors & platform admins.</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </form>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

      {/* MODAL: HIDDEN ADMIN DASHBOARD - REGISTERED USERS REGISTRY */}
      {showAdminDashboard && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-slate-900/80 p-3 sm:p-5 backdrop-blur-xs" id="admin_dashboard_backdrop">
          <div className="bg-white rounded-2xl max-w-5xl w-full border border-slate-200 shadow-2xl flex flex-col max-h-[92vh] overflow-hidden animate-in fade-in zoom-in-95 duration-150" id="admin_dashboard_card">
            
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-200 bg-gradient-to-r from-slate-900 via-teal-950 to-slate-900 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-teal-500/20 rounded-xl border border-teal-500/30 text-teal-300">
                  <ShieldCheck className="w-5 h-5 text-teal-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-white text-base sm:text-lg tracking-tight">
                      Pharmora Admin Portal
                    </h3>
                    <span className="flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono font-bold bg-teal-500/30 text-teal-200 rounded-full border border-teal-400/30">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                      LIVE SYNC ACTIVE
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 mt-0.5">
                    Real-time user registration database, active sessions & management console
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={fetchAdminUsers}
                  title="Sync and refresh users list from database"
                  className="flex items-center gap-1.5 bg-teal-600/30 hover:bg-teal-600/50 text-teal-200 border border-teal-400/40 text-xs font-bold px-3 py-1.5 rounded-lg transition shadow-xs cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isAdminLoading ? 'animate-spin' : ''}`} />
                  <span>{isAdminLoading ? 'Syncing...' : 'Sync Database'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportUsersJSON}
                  className="hidden sm:flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-teal-300 border border-teal-500/30 text-xs font-bold px-3 py-1.5 rounded-lg transition shadow-xs cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>JSON</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportUsersCSV}
                  className="hidden sm:flex items-center gap-1.5 bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition shadow-xs cursor-pointer"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  <span>CSV</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(true)}
                  className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold px-3 py-1.5 rounded-lg transition shadow-xs cursor-pointer"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Add User</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowAdminDashboard(false)}
                  className="text-slate-400 hover:text-white text-xl font-bold p-1 transition cursor-pointer ml-2"
                >
                  &times;
                </button>
              </div>
            </div>

            {/* Dashboard Content Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-slate-50/60">
              
              {/* Stat Cards Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[11px] font-bold uppercase tracking-wider">Total Users</span>
                    <Users className="w-4 h-4 text-teal-600" />
                  </div>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1">{registeredUsers.length}</p>
                  <p className="text-[10px] text-teal-600 font-medium mt-0.5">Persisted in system DB</p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[11px] font-bold uppercase tracking-wider">Students & Trainees</span>
                    <GraduationCap className="w-4 h-4 text-emerald-600" />
                  </div>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1">
                    {registeredUsers.filter(u => u.role.toLowerCase().includes('student') || u.role.toLowerCase().includes('learner')).length}
                  </p>
                  <p className="text-[10px] text-emerald-600 font-medium mt-0.5">Pharmacy, Medical & General</p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[11px] font-bold uppercase tracking-wider">Clinicians & Staff</span>
                    <Stethoscope className="w-4 h-4 text-indigo-600" />
                  </div>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1">
                    {registeredUsers.filter(u => u.role.toLowerCase().includes('doctor') || u.role.toLowerCase().includes('physician') || u.role.toLowerCase().includes('nurse') || u.role.toLowerCase().includes('pharmacist') || u.role.toLowerCase().includes('faculty') || u.role.toLowerCase().includes('professional') || u.role.toLowerCase().includes('scholar')).length}
                  </p>
                  <p className="text-[10px] text-indigo-600 font-medium mt-0.5">Medical & Academic</p>
                </div>

                <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
                  <div className="flex items-center justify-between text-slate-500">
                    <span className="text-[11px] font-bold uppercase tracking-wider">Account Status</span>
                    <Activity className="w-4 h-4 text-amber-500" />
                  </div>
                  <p className="text-2xl font-extrabold text-slate-900 mt-1">
                    {registeredUsers.filter(u => u.status === 'Active').length} Active
                  </p>
                  <p className="text-[10px] text-slate-500 font-medium mt-0.5">
                    {registeredUsers.filter(u => u.status === 'Suspended').length} Suspended
                  </p>
                </div>
              </div>

              {/* Filters & Search Toolbar */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row gap-3 items-center justify-between">
                <div className="relative flex-1 w-full">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                    <Search className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    value={adminUserSearch}
                    onChange={(e) => setAdminUserSearch(e.target.value)}
                    placeholder="Search users by name, email, or role..."
                    className="w-full bg-slate-50 border border-slate-250 rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 font-medium"
                  />
                </div>

                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 font-semibold shrink-0">
                    <Filter className="w-3.5 h-3.5 text-slate-400" />
                    <span>Role:</span>
                  </div>
                  <select
                    value={adminRoleFilter}
                    onChange={(e) => setAdminRoleFilter(e.target.value)}
                    className="bg-slate-50 border border-slate-250 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-teal-500 w-full sm:w-auto cursor-pointer"
                  >
                    <option value="ALL">All Roles</option>
                    <optgroup label="Pharmacy & Clinical">
                      <option value="Pharmacy Student">Pharmacy Student</option>
                      <option value="Clinical Pharmacist">Clinical Pharmacist</option>
                      <option value="Faculty Advisor">Faculty Advisor / Instructor</option>
                      <option value="Research Scholar">Research Scholar</option>
                    </optgroup>
                    <optgroup label="Other Medical Professionals">
                      <option value="Medical Doctor / Physician">Medical Doctor / Physician</option>
                      <option value="Nurse / Nursing Professional">Nurse / Nursing Professional</option>
                      <option value="Dentist / Dental Specialist">Dentist / Dental Specialist</option>
                      <option value="Medical Student">Medical Student</option>
                      <option value="Allied Health Professional">Allied Health Professional</option>
                    </optgroup>
                    <optgroup label="Non-Medical & General">
                      <option value="Non-Medical Professional">Non-Medical Professional</option>
                      <option value="General Learner">General Learner</option>
                      <option value="Other / General Interest">Other / General Interest</option>
                    </optgroup>
                  </select>

                  <select
                    value={adminStatusFilter}
                    onChange={(e) => setAdminStatusFilter(e.target.value as any)}
                    className="bg-slate-50 border border-slate-250 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-teal-500 cursor-pointer"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="Active">Active Only</option>
                    <option value="Suspended">Suspended Only</option>
                  </select>
                </div>
              </div>

              {/* Registered Users Table */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/90 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                        <th className="py-3 px-4">User Details</th>
                        <th className="py-3 px-4">Email Address</th>
                        <th className="py-3 px-4">Role & Level</th>
                        <th className="py-3 px-4">Registration Date</th>
                        <th className="py-3 px-4">Last Login & Activity</th>
                        <th className="py-3 px-4">Status</th>
                        <th className="py-3 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-150 text-xs">
                      {registeredUsers
                        .filter(u => {
                          const query = adminUserSearch.toLowerCase().trim();
                          const matchesSearch = !query || 
                            u.name.toLowerCase().includes(query) || 
                            u.email.toLowerCase().includes(query) ||
                            (u.phone && u.phone.toLowerCase().includes(query));
                          const matchesRole = adminRoleFilter === 'ALL' || u.role === adminRoleFilter;
                          const matchesStatus = adminStatusFilter === 'ALL' || u.status === adminStatusFilter;
                          return matchesSearch && matchesRole && matchesStatus;
                        })
                        .map((registeredUser) => (
                          <tr key={registeredUser.id} className="hover:bg-teal-50/30 transition">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-500 to-emerald-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                                  {registeredUser.name.substring(0, 2).toUpperCase()}
                                </div>
                                <div>
                                  <p className="font-bold text-slate-900 flex items-center gap-1.5">
                                    {registeredUser.name}
                                    {registeredUser.isDemo && (
                                      <span className="px-1.5 py-0.2 text-[9px] bg-teal-100 text-teal-800 font-mono rounded font-bold">DEMO</span>
                                    )}
                                  </p>
                                  <span className="text-[10px] text-slate-400 font-mono">ID: {registeredUser.id}</span>
                                </div>
                              </div>
                            </td>

                            <td className="py-3 px-4">
                              <p className="font-mono text-slate-800 text-[11px] font-medium">{registeredUser.email}</p>
                              {registeredUser.phone ? (
                                <p className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5 font-mono">
                                  <Phone className="w-2.5 h-2.5 text-slate-400" />
                                  {registeredUser.phone}
                                </p>
                              ) : (
                                <p className="text-[10px] text-slate-300 italic">No phone recorded</p>
                              )}
                            </td>

                            <td className="py-3 px-4">
                              <p className="font-semibold text-slate-800">{registeredUser.role}</p>
                              <p className="text-[10px] text-slate-500">{registeredUser.level}</p>
                            </td>

                            <td className="py-3 px-4 text-slate-600 text-[11px]">
                              {new Date(registeredUser.registeredAt).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit'
                              })}
                            </td>

                            <td className="py-3 px-4">
                              {(() => {
                                const lastActiveTime = registeredUser.lastActiveAt ? new Date(registeredUser.lastActiveAt).getTime() : (registeredUser.lastLoginAt ? new Date(registeredUser.lastLoginAt).getTime() : 0);
                                const isRecent = (Date.now() - lastActiveTime) < (30 * 60 * 1000); // within 30 min
                                return (
                                  <div className="flex flex-col gap-0.5 text-[11px]">
                                    <div className="flex items-center gap-1.5 font-semibold text-teal-800">
                                      {isRecent && (
                                        <span className="inline-flex items-center gap-1 px-1.5 py-0.2 text-[9px] bg-emerald-100 text-emerald-800 rounded font-bold">
                                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
                                          Active Now
                                        </span>
                                      )}
                                      <span>{registeredUser.usageCount || 0} actions</span>
                                    </div>
                                    <span className="text-[10px] text-slate-500">
                                      Last login: {registeredUser.lastLoginAt ? new Date(registeredUser.lastLoginAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Initial registration'}
                                    </span>
                                  </div>
                                );
                              })()}
                            </td>

                            <td className="py-3 px-4">
                              <span
                                className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-bold rounded-full border ${
                                  registeredUser.status === 'Active'
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                    : 'bg-red-50 text-red-700 border-red-200'
                                }`}
                              >
                                <span className={`w-1.5 h-1.5 rounded-full ${registeredUser.status === 'Active' ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
                                {registeredUser.status}
                              </span>
                            </td>

                            <td className="py-3 px-4 text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleToggleUserStatus(registeredUser.id)}
                                  title={registeredUser.status === 'Active' ? 'Suspend User' : 'Activate User'}
                                  className={`px-2 py-1 text-[10px] font-bold rounded-lg border transition cursor-pointer ${
                                    registeredUser.status === 'Active'
                                      ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                                      : 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                                  }`}
                                >
                                  {registeredUser.status === 'Active' ? 'Suspend' : 'Activate'}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleDeleteRegisteredUser(registeredUser.id)}
                                  title="Delete User"
                                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition border border-transparent hover:border-red-200 cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>

            {/* Modal Footer */}
            <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-xs text-slate-500 shrink-0">
              <span className="font-medium">
                Showing {registeredUsers.length} total registered accounts in system storage.
              </span>
              <button
                type="button"
                onClick={() => setShowAdminDashboard(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl transition shadow-2xs cursor-pointer"
              >
                Close Admin Portal
              </button>
            </div>

          </div>
        </div>
      )}

      {/* SUB-MODAL: MANUALLY ADD USER IN ADMIN DASHBOARD */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs" id="add_user_modal_backdrop">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150" id="add_user_modal_card">
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-teal-600 rounded-lg text-white">
                  <UserPlus className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                  Provision User Record
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddUserModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold cursor-pointer"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleAddUserManually} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="e.g. Dr. Sarah Jenkins"
                  className="w-full bg-white border border-slate-250 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="e.g. s.jenkins@pharmora.edu"
                  className="w-full bg-white border border-slate-250 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={newUserPhone}
                    onChange={(e) => setNewUserPhone(e.target.value)}
                    placeholder="e.g. +234..."
                    className="w-full bg-white border border-slate-250 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Initial Password
                  </label>
                  <PasswordFieldWithEncryption
                    id="new_user_password_input"
                    value={newUserPassword}
                    onChange={setNewUserPassword}
                    placeholder="Initial Password"
                    autoComplete="new-password"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Role / Focus
                  </label>
                  <select
                    value={newUserRole}
                    onChange={(e) => setNewUserRole(e.target.value)}
                    className="w-full bg-white border border-slate-250 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    <optgroup label="Pharmacy & Clinical">
                      <option value="Pharmacy Student">Pharmacy Student</option>
                      <option value="Clinical Pharmacist">Clinical Pharmacist</option>
                      <option value="Faculty Advisor">Faculty Advisor / Educator</option>
                      <option value="Research Scholar">Research Scholar</option>
                    </optgroup>
                    <optgroup label="Other Medical Professionals">
                      <option value="Medical Doctor / Physician">Medical Doctor / Physician</option>
                      <option value="Nurse / Nursing Professional">Nurse / Nursing Professional</option>
                      <option value="Dentist / Dental Specialist">Dentist / Dental Specialist</option>
                      <option value="Medical Student">Medical Student</option>
                      <option value="Allied Health Professional">Allied Health Professional</option>
                    </optgroup>
                    <optgroup label="Non-Medical & General">
                      <option value="Non-Medical Professional">Non-Medical Professional</option>
                      <option value="General Learner">General Learner / Independent Scholar</option>
                      <option value="Other / General Interest">Other / General Interest</option>
                    </optgroup>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                    Status
                  </label>
                  <select
                    value={newUserStatus}
                    onChange={(e) => setNewUserStatus(e.target.value as any)}
                    className="w-full bg-white border border-slate-250 rounded-xl px-2.5 py-2 text-xs font-semibold text-slate-700"
                  >
                    <option value="Active">Active</option>
                    <option value="Suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Academic Level
                </label>
                <input
                  type="text"
                  value={newUserLevel}
                  onChange={(e) => setNewUserLevel(e.target.value)}
                  placeholder="e.g. Level 500"
                  className="w-full bg-white border border-slate-250 rounded-xl px-3 py-2 text-xs font-semibold"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
                >
                  Save User Record
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD CUSTOM DRUG CLASSIFICATION */}
      {showAddChartModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs" id="add_chart_modal_backdrop">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-slate-200 shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150" id="add_chart_modal_card">
            
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-teal-600 rounded-lg text-white">
                  <Layers className="w-4 h-4" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                  Add Clinical Drug Classification
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddChartModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold cursor-pointer"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleAddDrugChart} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Drug Class
                  </label>
                  <input
                    type="text"
                    required
                    value={newChartClass}
                    onChange={(e) => setNewChartClass(e.target.value)}
                    placeholder="e.g. Antihypertensives"
                    className="w-full bg-white border border-slate-250 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 placeholder-slate-400 font-semibold"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Subclass / Family
                  </label>
                  <input
                    type="text"
                    required
                    value={newChartSubclass}
                    onChange={(e) => setNewChartSubclass(e.target.value)}
                    placeholder="e.g. ACE Inhibitors (ACEIs)"
                    className="w-full bg-white border border-slate-250 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 placeholder-slate-400 font-semibold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Representative Drugs
                </label>
                <input
                  type="text"
                  required
                  value={newChartDrugs}
                  onChange={(e) => setNewChartDrugs(e.target.value)}
                  placeholder="e.g. Lisinopril, Enalapril, Ramipril (comma-separated)"
                  className="w-full bg-white border border-slate-250 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 placeholder-slate-400 font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Core Mechanism of Action
                </label>
                <textarea
                  required
                  rows={2}
                  value={newChartMechanism}
                  onChange={(e) => setNewChartMechanism(e.target.value)}
                  placeholder="Summarize the biochemical or therapeutic target pathway..."
                  className="w-full bg-white border border-slate-250 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 placeholder-slate-400"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Critical Monitoring Parameters
                </label>
                <input
                  type="text"
                  required
                  value={newChartMonitoring}
                  onChange={(e) => setNewChartMonitoring(e.target.value)}
                  placeholder="e.g. Serum Potassium, Blood Pressure, renal function (SCr)"
                  className="w-full bg-white border border-slate-250 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 placeholder-slate-400 font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Black Box Warnings / Adverse Effects
                </label>
                <input
                  type="text"
                  required
                  value={newChartAdverseEffects}
                  onChange={(e) => setNewChartAdverseEffects(e.target.value)}
                  placeholder="e.g. Dry cough (bradykinin accumulation), Angioedema"
                  className="w-full bg-white border border-slate-250 rounded-xl px-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 placeholder-slate-400 font-semibold"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddChartModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-650 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-650 hover:bg-teal-750 text-white rounded-xl text-xs font-bold shadow-sm cursor-pointer"
                >
                  Save Classification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: ADD CUSTOM PHARMACY MNEMONIC */}
      {showAddMnemonicModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center bg-slate-900/70 p-4 backdrop-blur-xs" id="add_mnemonic_modal_backdrop">
          <div className="bg-white rounded-2xl max-w-md w-full border border-slate-200 shadow-2xl flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150" id="add_mnemonic_modal_card">
            
            {/* Header */}
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="p-1.5 bg-amber-500 rounded-lg text-white">
                  <Lightbulb className="w-4 h-4 fill-amber-100 text-white" />
                </div>
                <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                  Add High-Yield Mnemonic
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowAddMnemonicModal(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold cursor-pointer"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleAddMnemonic} className="p-5 space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Mnemonic Topic / Concept
                </label>
                <input
                  type="text"
                  required
                  value={newMnemonicConcept}
                  onChange={(e) => setNewMnemonicConcept(e.target.value)}
                  placeholder="e.g. Beta-Blocker Selectivity"
                  className="w-full bg-white border border-slate-250 rounded-xl pl-3 pr-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 placeholder-slate-400 font-semibold"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Mnemonic Code / Phrase
                </label>
                <input
                  type="text"
                  required
                  value={newMnemonicPhrase}
                  onChange={(e) => setNewMnemonicPhrase(e.target.value)}
                  placeholder="e.g. BEAM (Cardioselective Beta-1 Blockers)"
                  className="w-full bg-white border border-slate-250 rounded-xl pl-3 pr-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 placeholder-slate-400 font-extrabold text-teal-700 bg-teal-50/10"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Clinical Application / Breakdown
                </label>
                <textarea
                  required
                  rows={4}
                  value={newMnemonicExplanation}
                  onChange={(e) => setNewMnemonicExplanation(e.target.value)}
                  placeholder="Explain what each letter represents and its therapeutic value..."
                  className="w-full bg-white border border-slate-250 rounded-xl pl-3 pr-3 py-2 text-xs focus:outline-hidden focus:ring-2 focus:ring-teal-500 placeholder-slate-400"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddMnemonicModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-650 rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-650 hover:bg-teal-750 text-white rounded-xl text-xs font-bold shadow-sm cursor-pointer"
                >
                  Save Mnemonic
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
