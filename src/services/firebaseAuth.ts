import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  User as FirebaseUser
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  collection,
  query,
  orderBy,
  limit,
  onSnapshot,
  updateDoc,
  deleteDoc,
  addDoc
} from 'firebase/firestore';
import { auth, db } from '../lib/firebase';

export interface UserDocument {
  id: string;
  uid: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  academicLevel: string;
  status: 'active' | 'suspended';
  savedNotesCount?: number;
  completedFlashcards?: number;
  activityCount?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface ActivityDocument {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  action: string;
  category: string;
  details?: string;
  timestamp: string;
}

export const DESIGNATED_ADMIN_EMAILS = [
  'mastabdulrahman@gmail.com',
  'admin@pharmora.edu'
];

export function isDesignatedAdmin(email?: string | null): boolean {
  if (!email) return false;
  return DESIGNATED_ADMIN_EMAILS.includes(email.toLowerCase().trim());
}

/**
 * Listen to real-time auth changes and sync user profile from Firestore
 */
export function subscribeToAuthChanges(
  onUserChange: (user: UserDocument | null) => void,
  onLoadingChange?: (loading: boolean) => void
) {
  if (onLoadingChange) onLoadingChange(true);

  return onAuthStateChanged(auth, async (fbUser: FirebaseUser | null) => {
    if (!fbUser) {
      onUserChange(null);
      if (onLoadingChange) onLoadingChange(false);
      return;
    }

    try {
      const userDocRef = doc(db, 'users', fbUser.uid);
      const docSnap = await getDoc(userDocRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        onUserChange({
          id: fbUser.uid,
          uid: fbUser.uid,
          name: data.name || fbUser.displayName || 'Healthcare Scholar',
          email: fbUser.email || '',
          phone: data.phone || '',
          role: data.role || (isDesignatedAdmin(fbUser.email) ? 'admin' : 'Pharmacy Student'),
          academicLevel: data.academicLevel || 'Final Year (Level 500)',
          status: data.status || 'active',
          savedNotesCount: data.savedNotesCount || 0,
          completedFlashcards: data.completedFlashcards || 0,
          activityCount: data.activityCount || 0,
          createdAt: data.createdAt || new Date().toISOString()
        });
      } else {
        // Document doesn't exist yet, create default entry
        const isMasterAdmin = isDesignatedAdmin(fbUser.email);
        const newUser: UserDocument = {
          id: fbUser.uid,
          uid: fbUser.uid,
          name: fbUser.displayName || (fbUser.email ? fbUser.email.split('@')[0] : 'Healthcare Scholar'),
          email: fbUser.email || '',
          phone: '',
          role: isMasterAdmin ? 'admin' : 'Pharmacy Student',
          academicLevel: 'Final Year (Level 500)',
          status: 'active',
          savedNotesCount: 0,
          completedFlashcards: 0,
          activityCount: 0,
          createdAt: new Date().toISOString()
        };
        await setDoc(userDocRef, newUser);
        onUserChange(newUser);
      }
    } catch (err) {
      console.error('[Firebase Auth] Error fetching user profile:', err);
      // Fallback object from Firebase Auth
      onUserChange({
        id: fbUser.uid,
        uid: fbUser.uid,
        name: fbUser.displayName || fbUser.email?.split('@')[0] || 'User',
        email: fbUser.email || '',
        role: isDesignatedAdmin(fbUser.email) ? 'admin' : 'Pharmacy Student',
        academicLevel: 'Final Year (Level 500)',
        status: 'active',
        createdAt: new Date().toISOString()
      });
    } finally {
      if (onLoadingChange) onLoadingChange(false);
    }
  });
}

/**
 * Register a new user with Firebase Authentication and save document in Firestore
 */
export async function registerWithFirebase(params: {
  email: string;
  password: string;
  name: string;
  phone?: string;
  role: string;
  academicLevel: string;
}): Promise<{ user: UserDocument }> {
  const { email, password, name, phone, role, academicLevel } = params;
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const fbUser = userCredential.user;

  const isMaster = isDesignatedAdmin(email) || role === 'admin';
  const assignedRole = isMaster ? 'admin' : role;

  const newUserDoc: UserDocument = {
    id: fbUser.uid,
    uid: fbUser.uid,
    name,
    email: email.toLowerCase(),
    phone: phone || '',
    role: assignedRole,
    academicLevel,
    status: 'active',
    savedNotesCount: 0,
    completedFlashcards: 0,
    activityCount: 0,
    createdAt: new Date().toISOString()
  };

  await setDoc(doc(db, 'users', fbUser.uid), newUserDoc);

  // Log activity
  logUserActivity({
    userId: fbUser.uid,
    userName: name,
    userEmail: email,
    action: 'New Account Created',
    category: 'Authentication',
    details: `Registered as ${assignedRole} (${academicLevel})`
  });

  return { user: newUserDoc };
}

/**
 * Log in with email and password
 */
export async function loginWithFirebase(
  email: string,
  password: string
): Promise<{ user: UserDocument }> {
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  const fbUser = userCredential.user;

  const userDocRef = doc(db, 'users', fbUser.uid);
  const docSnap = await getDoc(userDocRef);

  let userDoc: UserDocument;
  if (docSnap.exists()) {
    const d = docSnap.data();
    userDoc = {
      id: fbUser.uid,
      uid: fbUser.uid,
      name: d.name || fbUser.displayName || 'Healthcare Scholar',
      email: fbUser.email || email,
      phone: d.phone || '',
      role: d.role || (isDesignatedAdmin(email) ? 'admin' : 'Pharmacy Student'),
      academicLevel: d.academicLevel || 'Final Year (Level 500)',
      status: d.status || 'active',
      savedNotesCount: d.savedNotesCount || 0,
      completedFlashcards: d.completedFlashcards || 0,
      activityCount: d.activityCount || 0,
      createdAt: d.createdAt || new Date().toISOString()
    };
  } else {
    userDoc = {
      id: fbUser.uid,
      uid: fbUser.uid,
      name: fbUser.displayName || email.split('@')[0],
      email: fbUser.email || email,
      role: isDesignatedAdmin(email) ? 'admin' : 'Pharmacy Student',
      academicLevel: 'Final Year (Level 500)',
      status: 'active',
      createdAt: new Date().toISOString()
    };
    await setDoc(userDocRef, userDoc);
  }

  // Log activity
  logUserActivity({
    userId: fbUser.uid,
    userName: userDoc.name,
    userEmail: userDoc.email,
    action: 'User Logged In',
    category: 'Authentication'
  });

  return { user: userDoc };
}

/**
 * Sign in or Register with Google using Firebase Authentication popup
 */
export async function loginWithGoogle(): Promise<{ user: UserDocument }> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(auth, provider);
  const fbUser = result.user;

  const userDocRef = doc(db, 'users', fbUser.uid);
  const docSnap = await getDoc(userDocRef);

  let userDoc: UserDocument;
  const isMaster = isDesignatedAdmin(fbUser.email);

  if (docSnap.exists()) {
    const d = docSnap.data();
    userDoc = {
      id: fbUser.uid,
      uid: fbUser.uid,
      name: d.name || fbUser.displayName || 'Healthcare Scholar',
      email: fbUser.email || '',
      phone: d.phone || fbUser.phoneNumber || '',
      role: d.role || (isMaster ? 'admin' : 'Pharmacy Student'),
      academicLevel: d.academicLevel || 'Final Year (Level 500)',
      status: d.status || 'active',
      savedNotesCount: d.savedNotesCount || 0,
      completedFlashcards: d.completedFlashcards || 0,
      activityCount: d.activityCount || 0,
      createdAt: d.createdAt || new Date().toISOString()
    };
    // If designated admin, ensure admin role is enforced
    if (isMaster && userDoc.role !== 'admin') {
      userDoc.role = 'admin';
      await updateDoc(userDocRef, { role: 'admin' }).catch(() => {});
    }
  } else {
    // Brand new user signing in with Google
    userDoc = {
      id: fbUser.uid,
      uid: fbUser.uid,
      name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Healthcare Scholar',
      email: fbUser.email || '',
      phone: fbUser.phoneNumber || '',
      role: isMaster ? 'admin' : 'Pharmacy Student',
      academicLevel: 'Final Year (Level 500)',
      status: 'active',
      savedNotesCount: 0,
      completedFlashcards: 0,
      activityCount: 0,
      createdAt: new Date().toISOString()
    };
    await setDoc(userDocRef, userDoc);
  }

  // Log activity
  logUserActivity({
    userId: fbUser.uid,
    userName: userDoc.name,
    userEmail: userDoc.email,
    action: 'Google Sign-In',
    category: 'Authentication',
    details: `Signed in via Google as ${userDoc.role}`
  });

  return { user: userDoc };
}

/**
 * Log out
 */
export async function logoutFromFirebase(): Promise<void> {
  await signOut(auth);
}

/**
 * Send password reset email
 */
export async function resetPasswordWithFirebase(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

/**
 * Subscribe to all users in Firestore for Institutional Admin Dashboard
 */
export function subscribeToUsers(onUsersChange: (users: UserDocument[]) => void) {
  const usersRef = collection(db, 'users');
  return onSnapshot(
    usersRef,
    (snapshot) => {
      const users: UserDocument[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        users.push({
          id: docSnap.id,
          uid: docSnap.id,
          name: d.name || 'User',
          email: d.email || '',
          phone: d.phone || '',
          role: d.role || 'Pharmacy Student',
          academicLevel: d.academicLevel || 'Level 500',
          status: d.status || 'active',
          savedNotesCount: d.savedNotesCount || 0,
          completedFlashcards: d.completedFlashcards || 0,
          activityCount: d.activityCount || 0,
          createdAt: d.createdAt || new Date().toISOString()
        });
      });
      onUsersChange(users);
    },
    (err) => {
      console.warn('[Firebase] Firestore users subscription note:', err.message);
    }
  );
}

/**
 * Subscribe to system activity logs
 */
export function subscribeToActivities(onActivitiesChange: (logs: ActivityDocument[]) => void) {
  const logsRef = collection(db, 'activityLogs');
  const q = query(logsRef, orderBy('timestamp', 'desc'), limit(50));

  return onSnapshot(
    q,
    (snapshot) => {
      const logs: ActivityDocument[] = [];
      snapshot.forEach((docSnap) => {
        const d = docSnap.data();
        logs.push({
          id: docSnap.id,
          userId: d.userId || '',
          userName: d.userName || 'Scholar',
          userEmail: d.userEmail || '',
          action: d.action || '',
          category: d.category || 'General',
          details: d.details || '',
          timestamp: d.timestamp || new Date().toISOString()
        });
      });
      onActivitiesChange(logs);
    },
    (err) => {
      console.warn('[Firebase] Firestore activities subscription note:', err.message);
    }
  );
}

/**
 * Log a user action to Firestore
 */
export async function logUserActivity(log: {
  userId: string;
  userName: string;
  userEmail: string;
  action: string;
  category: string;
  details?: string;
}): Promise<void> {
  try {
    const logsRef = collection(db, 'activityLogs');
    await addDoc(logsRef, {
      ...log,
      timestamp: new Date().toISOString()
    });
  } catch (e) {
    // Non-blocking
    console.debug('[Firebase] logUserActivity ignored:', e);
  }
}

/**
 * Admin: Toggle account status between active & suspended
 */
export async function toggleUserStatusInFirestore(
  userId: string,
  newStatus: 'active' | 'suspended'
): Promise<void> {
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, {
    status: newStatus,
    updatedAt: new Date().toISOString()
  });
}

/**
 * Admin: Update clinical role
 */
export async function updateUserRoleInFirestore(
  userId: string,
  newRole: string
): Promise<void> {
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, {
    role: newRole,
    updatedAt: new Date().toISOString()
  });
}

/**
 * Admin: Delete a user document
 */
export async function deleteUserFromFirestore(userId: string): Promise<void> {
  const userRef = doc(db, 'users', userId);
  await deleteDoc(userRef);
}
