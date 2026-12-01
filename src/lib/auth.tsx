import { onIdTokenChanged, signInWithCustomToken, signOut as fbSignOut } from 'firebase/auth';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { ApiError, confirmOtp, fetchMe, requestOtp, saveLanguage } from '@/lib/api';
import { DEMO } from '@/lib/config';
import { DEMO_ME } from '@/lib/demo';
import { auth } from '@/lib/firebase';
import { useI18n } from '@/lib/i18n';
import type { Me, Today } from '@/lib/types';

type AuthState = {
  loading: boolean;
  signedIn: boolean;
  /** Her profile and family (null while loading or after an error). */
  me: Me | null;
  /** Code of the last load error (see ApiError), or null. */
  meError: string | null;
  refresh: () => Promise<void>;
  /** Today's attendance after an action (the server's answer). */
  setToday: (today: Today | null) => void;
  /** Sends the code; returns how many digits it has (4 for the test code, else 6). */
  sendCode: (phone10: string, resend?: boolean) => Promise<number>;
  verifyCode: (phone10: string, otp: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { lang } = useI18n();
  const [loading, setLoading] = useState(!DEMO);
  const [signedIn, setSignedIn] = useState(false);
  const [me, setMe] = useState<Me | null>(null);
  const [meError, setMeError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (DEMO) return setMe(DEMO_ME);
    const user = auth.currentUser;
    if (!user) return;
    setMeError(null);
    try {
      setMe(await fetchMe(await user.getIdToken()));
    } catch (e) {
      setMeError(e instanceof ApiError ? (e.code ?? (e.status === 403 ? 'inactive' : 'generic')) : 'generic');
    }
  }, []);

  useEffect(() => {
    if (DEMO) return;
    return onIdTokenChanged(auth, async (user) => {
      const nannyId = user ? (await user.getIdTokenResult()).claims.nannyId : null;
      setSignedIn(typeof nannyId === 'string');
      if (!user) setMe(null);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    // Load her details once signed in (an outside change: the sign-in).
    if (signedIn) void refresh(); // eslint-disable-line react-hooks/set-state-in-effect
  }, [signedIn, refresh]);

  // Keep her chosen language on her profile (ops sees it; a new phone starts in it).
  useEffect(() => {
    const user = auth.currentUser;
    if (DEMO || !signedIn || !me || !user || me.nanny.language === lang) return;
    user
      .getIdToken()
      .then((t) => saveLanguage(t, lang))
      .catch(() => undefined);
  }, [signedIn, me, lang]);

  const value = useMemo<AuthState>(
    () => ({
      loading,
      signedIn: DEMO ? !!me : signedIn,
      me,
      meError,
      refresh,
      setToday: (today) => setMe((m) => (m ? { ...m, today } : m)),
      sendCode: async (phone10, resend) => {
        if (DEMO) return 4;
        const r = await requestOtp(phone10, resend);
        return r.codeLength === 4 || r.codeLength === 6 ? r.codeLength : 6;
      },
      verifyCode: async (phone10, otp) => {
        if (DEMO) {
          if (otp !== '1993') throw new ApiError('wrong', 'wrong', 401);
          setMe(DEMO_ME);
          return;
        }
        const { token } = await confirmOtp(phone10, otp);
        await signInWithCustomToken(auth, token);
      },
      signOut: async () => {
        if (DEMO) return setMe(null);
        await fbSignOut(auth);
      },
    }),
    [loading, signedIn, me, meError, refresh],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

/** Her wording for an API error code. */
export function errorKey(e: unknown) {
  const code = e instanceof ApiError ? e.code : null;
  switch (code) {
    case 'not_registered':
      return 'notRegistered' as const;
    case 'wrong':
      return 'wrongCode' as const;
    case 'invalid':
      return 'enterAllDigits' as const;
    case 'locked':
    case 'wait':
      return 'tooMany' as const;
    case 'offline':
      return 'offline' as const;
    case 'inactive':
    case 'disabled':
      return 'inactive' as const;
    default:
      return 'genericError' as const;
  }
}
