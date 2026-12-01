import { getApp, getApps, initializeApp } from 'firebase/app';
import { getAuth, initializeAuth, type Auth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

import { authPersistence } from '@/lib/auth-persistence';
import { firebaseConfig } from '@/lib/config';

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

let authInstance: Auth;
try {
  authInstance = initializeAuth(app, { persistence: authPersistence });
} catch {
  // Already initialised (fast refresh).
  authInstance = getAuth(app);
}

export const auth = authInstance;
export const db = getFirestore(app);
