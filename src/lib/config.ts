/**
 * App configuration. Override any value with an EXPO_PUBLIC_* env var (in
 * .env, or eas.json for builds). Expo only inlines them when written out in
 * full as process.env.EXPO_PUBLIC_..., so don't destructure.
 */

/** The website backend that hosts /api/partner/* (sign-in and her details). */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'https://heynanny.in').replace(/\/$/, '');

/** Sample data and fake sign-in, no backend. Never set in store builds. */
export const DEMO = process.env.EXPO_PUBLIC_DEMO === '1';

/** Same Firebase project as the website and customer app (staging via .env.staging). */
export const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? 'AIzaSyATmN4_pfGDJFSluN3-qEVQGeMP45mqav8',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? 'hey-nanny-web.firebaseapp.com',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? 'hey-nanny-web',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? 'hey-nanny-web.firebasestorage.app',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '721087730968',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? '1:721087730968:web:89a7020407389da654ba6d',
};

/** HeyNanny helpline for nannies (same number as the customer app for now). */
export const SUPPORT_PHONE = '+917204951999';
