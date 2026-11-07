import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, doc, getDocFromServer, setDoc } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

// Initialize Firebase App singleton
export const firebaseApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Initialize Firebase Auth
export const auth = getAuth(firebaseApp);

// Initialize Cloud Firestore (supporting named database if configured)
export const db = (firebaseConfig as any).firestoreDatabaseId
  ? getFirestore(firebaseApp, (firebaseConfig as any).firestoreDatabaseId)
  : getFirestore(firebaseApp);

// Connection test helper
export async function testFirestoreConnection(): Promise<boolean> {
  try {
    const testRef = doc(db, 'test', 'connection');
    await setDoc(testRef, {
      status: 'online',
      lastPing: new Date().toISOString()
    }, { merge: true });
    await getDocFromServer(testRef);
    console.log('[Firebase] Cloud Firestore connection verified successfully.');
    return true;
  } catch (error: any) {
    if (error?.message?.includes('the client is offline')) {
      console.warn('[Firebase] Client is offline or database initializing.');
    } else {
      console.warn('[Firebase] Firestore test note:', error?.message || error);
    }
    return false;
  }
}

// Automatically test connection on boot
testFirestoreConnection();
