import { Redirect } from 'expo-router';
import type { ReactNode } from 'react';

import { useAuth } from '@/lib/auth';

/** Signed-in screens send her to sign-in, and sign-in screens send her home, when that changes. */
export function Gate({ need, children }: { need: 'in' | 'out'; children: ReactNode }) {
  const { signedIn } = useAuth();
  if (need === 'in' && !signedIn) return <Redirect href="/sign-in" />;
  if (need === 'out' && signedIn) return <Redirect href="/home" />;
  return <>{children}</>;
}
