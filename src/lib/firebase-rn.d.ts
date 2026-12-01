import type { Persistence } from 'firebase/auth';

// firebase/auth exports getReactNativePersistence at runtime in React Native
// (Metro picks @firebase/auth's "react-native" build), but its public types
// don't include it.
declare module 'firebase/auth' {
  export function getReactNativePersistence(storage: {
    setItem(key: string, value: string): Promise<void>;
    getItem(key: string): Promise<string | null>;
    removeItem(key: string): Promise<void>;
  }): Persistence;
}
