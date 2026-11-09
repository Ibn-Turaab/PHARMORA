import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import os from 'os';

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  level: string;
  salt: string;
  passwordHash: string;
  status: 'Active' | 'Suspended' | 'Pending Review';
  isAdmin: boolean;
  registeredAt: string;
  lastLoginAt?: string;
  lastActiveAt?: string;
  usageCount: number;
  isDemo?: boolean;
  resetCode?: string;
  resetCodeExpiresAt?: number;
}

export interface SanitizedUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  level: string;
  status: 'Active' | 'Suspended' | 'Pending Review';
  isAdmin: boolean;
  registeredAt: string;
  lastLoginAt?: string;
  lastActiveAt?: string;
  usageCount: number;
  isDemo?: boolean;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const USERS_FILE = path.join(DATA_DIR, 'pharmora_users.json');
const TMP_USERS_FILE = path.join(os.tmpdir(), 'pharmora_users.json');
const JWT_SECRET = process.env.JWT_SECRET || 'pharmora_clinical_platform_jwt_secret_key_2026';

// In-memory cache synced with disk
let usersCache: StoredUser[] = [];
let isInitialized = false;

// Password hashing utility using PBKDF2 with 10,000 iterations and sha256
export function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha256').toString('hex');
  return { salt, hash };
}

export function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const hash = crypto.pbkdf2Sync(password, salt, 10000, 64, 'sha256').toString('hex');
  return crypto.timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(expectedHash, 'hex'));
}

// Token generation and verification using HMAC-SHA256
export function generateToken(payload: { userId: string; email: string; isAdmin: boolean; role: string }): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const exp = Date.now() + 30 * 24 * 60 * 60 * 1000; // 30 days valid
  const body = Buffer.from(JSON.stringify({ ...payload, exp })).toString('base64url');
  const signature = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${signature}`;
}

export function verifyToken(token: string): { userId: string; email: string; isAdmin: boolean; role: string } | null {
  try {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [header, body, signature] = parts;
    const expectedSignature = crypto
      .createHmac('sha256', JWT_SECRET)
      .update(`${header}.${body}`)
      .digest('base64url');

    if (signature !== expectedSignature) {
      return null;
    }

    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (payload.exp && payload.exp < Date.now()) {
      return null; // Expired
    }

    return payload;
  } catch (err) {
    return null;
  }
}

// Strip sensitive fields before returning to client or admin dashboard
export function sanitizeUser(user: StoredUser): SanitizedUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    role: user.role,
    level: user.level,
    status: user.status,
    isAdmin: user.isAdmin,
    registeredAt: user.registeredAt,
    lastLoginAt: user.lastLoginAt,
    lastActiveAt: user.lastActiveAt,
    usageCount: user.usageCount || 0,
    isDemo: user.isDemo || false,
  };
}

// Ensure database file exists and is populated
function ensureInit() {
  if (isInitialized && usersCache.length > 0) return;

  try {
    if (!fs.existsSync(DATA_DIR)) {
      try {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      } catch (e) {}
    }

    let loaded = false;
    if (fs.existsSync(USERS_FILE)) {
      try {
        const data = fs.readFileSync(USERS_FILE, 'utf8');
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) {
          usersCache = parsed;
          loaded = true;
        }
      } catch (e) {
        console.warn('[AuthDB] Failed parsing USERS_FILE:', e);
      }
    }

    if (!loaded && fs.existsSync(TMP_USERS_FILE)) {
      try {
        const data = fs.readFileSync(TMP_USERS_FILE, 'utf8');
        const parsed = JSON.parse(data);
        if (Array.isArray(parsed) && parsed.length > 0) {
          usersCache = parsed;
          loaded = true;
        }
      } catch (e) {}
    }

    if (!Array.isArray(usersCache)) {
      usersCache = [];
    }

    // Seed default admin and initial cohort if empty or missing admin
    const hasAdmin = usersCache.some(u => u.email.toLowerCase() === 'admin@pharmora.edu');
    if (!hasAdmin) {
      const adminCreds = hashPassword('Turaabpharmora2026');
      const studentCreds = hashPassword('student2026');

      const initialUsers: StoredUser[] = [
        {
          id: 'usr-admin-101',
          name: 'Dr. Abdul Rahman',
          email: 'admin@pharmora.edu',
          phone: '+1 (555) 019-2834',
          role: 'Lead Clinical Instructor',
          level: 'Faculty Advisor',
          salt: adminCreds.salt,
          passwordHash: adminCreds.hash,
          status: 'Active',
          isAdmin: true,
          registeredAt: '2026-08-01T08:30:00.000Z',
          lastLoginAt: '2026-08-17T05:30:00.000Z',
          lastActiveAt: '2026-08-17T05:30:00.000Z',
          usageCount: 42,
          isDemo: true,
        },
        {
          id: 'usr-student-102',
          name: 'Amina Bello',
          email: 'student@pharmora.edu',
          phone: '+1 (555) 018-9921',
          role: 'Pharmacy Student',
          level: 'Final Year (Level 500)',
          salt: studentCreds.salt,
          passwordHash: studentCreds.hash,
          status: 'Active',
          isAdmin: false,
          registeredAt: '2026-08-05T10:15:00.000Z',
          lastLoginAt: '2026-08-16T14:20:00.000Z',
          lastActiveAt: '2026-08-16T14:20:00.000Z',
          usageCount: 19,
          isDemo: true,
        },
        {
          id: 'usr-student-103',
          name: 'Samuel Okafor',
          email: 's.okafor@pharmora.edu',
          phone: '+1 (555) 014-4412',
          role: 'Pharmacy Student',
          level: 'Penultimate Year (Level 400)',
          salt: studentCreds.salt,
          passwordHash: studentCreds.hash,
          status: 'Active',
          isAdmin: false,
          registeredAt: '2026-08-08T14:20:00.000Z',
          lastLoginAt: '2026-08-15T09:10:00.000Z',
          lastActiveAt: '2026-08-15T09:10:00.000Z',
          usageCount: 11,
          isDemo: false,
        },
        {
          id: 'usr-pharmacist-104',
          name: 'Dr. Chioma Eze',
          email: 'c.eze@pharmora.edu',
          phone: '+1 (555) 012-7788',
          role: 'Clinical Pharmacist',
          level: 'Post-Graduate Residency',
          salt: studentCreds.salt,
          passwordHash: studentCreds.hash,
          status: 'Active',
          isAdmin: false,
          registeredAt: '2026-08-10T11:05:00.000Z',
          lastLoginAt: '2026-08-16T18:45:00.000Z',
          lastActiveAt: '2026-08-16T18:45:00.000Z',
          usageCount: 28,
          isDemo: false,
        },
        {
          id: 'usr-physician-105',
          name: 'Dr. Marcus Vance',
          email: 'm.vance@pharmora.edu',
          phone: '+1 (555) 013-9934',
          role: 'Medical Doctor / Physician',
          level: 'Internal Medicine Attending',
          salt: studentCreds.salt,
          passwordHash: studentCreds.hash,
          status: 'Active',
          isAdmin: false,
          registeredAt: '2026-08-11T09:15:00.000Z',
          lastLoginAt: '2026-08-14T11:20:00.000Z',
          lastActiveAt: '2026-08-14T11:20:00.000Z',
          usageCount: 15,
          isDemo: false,
        },
        {
          id: 'usr-nurse-106',
          name: 'Sarah Jenkins, RN',
          email: 's.jenkins@pharmora.edu',
          phone: '+1 (555) 017-3321',
          role: 'Nurse / Nursing Professional',
          level: 'Critical Care Clinical Specialist',
          salt: studentCreds.salt,
          passwordHash: studentCreds.hash,
          status: 'Active',
          isAdmin: false,
          registeredAt: '2026-08-11T14:30:00.000Z',
          lastLoginAt: '2026-08-13T16:00:00.000Z',
          lastActiveAt: '2026-08-13T16:00:00.000Z',
          usageCount: 8,
          isDemo: false,
        }
      ];

      usersCache = [...initialUsers, ...usersCache];
      saveUsersToDisk();
    }
  } catch (err) {
    console.error('[AuthDB] Initialization error:', err);
  } finally {
    isInitialized = true;
  }
}

function saveUsersToDisk() {
  try {
    const dataStr = JSON.stringify(usersCache, null, 2);
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      fs.writeFileSync(USERS_FILE, dataStr, 'utf8');
    } catch (err) {
      console.warn('[AuthDB] Error writing to USERS_FILE, falling back to temp:', err);
    }
    try {
      fs.writeFileSync(TMP_USERS_FILE, dataStr, 'utf8');
    } catch (e) {}
  } catch (err) {
    console.error('[AuthDB] Failed to save users database:', err);
  }
}

// Database API operations
export function getAllUsers(): StoredUser[] {
  ensureInit();
  // Check if file on disk has updates
  try {
    if (fs.existsSync(USERS_FILE)) {
      const data = fs.readFileSync(USERS_FILE, 'utf8');
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) {
        usersCache = parsed;
      }
    }
  } catch (e) {}
  return usersCache;
}

export function findUserByEmail(email: string): StoredUser | undefined {
  ensureInit();
  const cleanEmail = email.trim().toLowerCase();
  return usersCache.find(u => u.email.toLowerCase() === cleanEmail);
}

export function findUserById(id: string): StoredUser | undefined {
  ensureInit();
  return usersCache.find(u => u.id === id);
}

export function createUser(userData: {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role?: string;
  level?: string;
  isAdmin?: boolean;
}): StoredUser {
  ensureInit();
  const cleanEmail = userData.email.trim().toLowerCase();

  if (findUserByEmail(cleanEmail)) {
    throw new Error('An account with this email address already exists. Please sign in instead.');
  }

  const { salt, hash } = hashPassword(userData.password);
  const isMasterAdmin = cleanEmail === 'admin@pharmora.edu' || Boolean(userData.isAdmin);

  const newUser: StoredUser = {
    id: `usr_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
    name: userData.name.trim(),
    email: cleanEmail,
    phone: userData.phone?.trim() || '',
    role: userData.role || 'Pharmacy Student',
    level: userData.level?.trim() || 'Final Year (Level 500)',
    salt,
    passwordHash: hash,
    status: 'Active',
    isAdmin: isMasterAdmin,
    registeredAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
    lastActiveAt: new Date().toISOString(),
    usageCount: 0,
    isDemo: false,
  };

  usersCache.unshift(newUser);
  saveUsersToDisk();
  return newUser;
}

export function updateUserLastLogin(id: string): StoredUser | null {
  ensureInit();
  const user = usersCache.find(u => u.id === id);
  if (!user) return null;

  user.lastLoginAt = new Date().toISOString();
  user.lastActiveAt = new Date().toISOString();
  saveUsersToDisk();
  return user;
}

export function incrementUserUsage(id: string): StoredUser | null {
  ensureInit();
  const user = usersCache.find(u => u.id === id);
  if (!user) return null;

  user.usageCount = (user.usageCount || 0) + 1;
  user.lastActiveAt = new Date().toISOString();
  saveUsersToDisk();
  return user;
}

export function updateUserStatus(id: string, status: 'Active' | 'Suspended' | 'Pending Review'): StoredUser | null {
  ensureInit();
  const user = usersCache.find(u => u.id === id);
  if (!user) return null;

  user.status = status;
  saveUsersToDisk();
  return user;
}

export function deleteUser(id: string): boolean {
  ensureInit();
  const index = usersCache.findIndex(u => u.id === id);
  if (index === -1) return false;

  // Prevent deleting primary admin account
  if (usersCache[index].email.toLowerCase() === 'admin@pharmora.edu') {
    throw new Error('The primary administrator account cannot be deleted.');
  }

  usersCache.splice(index, 1);
  saveUsersToDisk();
  return true;
}

export function createPasswordResetCode(email: string): string | null {
  ensureInit();
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail) return null;

  let user = findUserByEmail(cleanEmail);
  if (!user) {
    // If designated admin or registered user not yet in disk cache, create record
    const isMaster = cleanEmail === 'mastabdulrahman@gmail.com' || cleanEmail === 'admin@pharmora.edu';
    const defaultCreds = hashPassword('Turaabpharmora2026');
    user = {
      id: `usr-${Date.now()}`,
      name: isMaster ? 'Abdulrahman Masta' : cleanEmail.split('@')[0],
      email: cleanEmail,
      role: isMaster ? 'Institutional Administrator' : 'Pharmacy Student',
      level: isMaster ? 'Lead Clinical Director' : 'Final Year (Level 500)',
      salt: defaultCreds.salt,
      passwordHash: defaultCreds.hash,
      status: 'Active',
      isAdmin: isMaster,
      registeredAt: new Date().toISOString(),
      usageCount: 1,
      isDemo: false
    };
    usersCache.push(user);
  }

  // Generate 6-digit numeric reset code
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  user.resetCode = code;
  user.resetCodeExpiresAt = Date.now() + 30 * 60 * 1000; // 30 mins expiry
  saveUsersToDisk();
  return code;
}

export function verifyAndResetPassword(email: string, code: string, newPassword: string): boolean {
  ensureInit();
  const cleanEmail = email.trim().toLowerCase();
  let user = findUserByEmail(cleanEmail);
  if (!user) {
    createPasswordResetCode(cleanEmail);
    user = findUserByEmail(cleanEmail);
  }
  if (!user) return false;

  if (!user.resetCode || user.resetCode !== code.trim()) {
    return false;
  }

  if (user.resetCodeExpiresAt && user.resetCodeExpiresAt < Date.now()) {
    throw new Error('The reset code has expired. Please request a new one.');
  }

  const { salt, hash } = hashPassword(newPassword);
  user.salt = salt;
  user.passwordHash = hash;
  user.resetCode = undefined;
  user.resetCodeExpiresAt = undefined;
  saveUsersToDisk();
  return true;
}
