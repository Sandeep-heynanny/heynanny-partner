import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { STRINGS, type StringKey } from '@/lib/strings';
import type { LangCode } from '@/lib/types';

const KEY = 'hn-partner-language';

type I18n = {
  /** Still reading the saved language. */
  loading: boolean;
  lang: LangCode;
  /** She has picked a language on this phone (else the language screen shows first). */
  chosen: boolean;
  setLang: (code: LangCode) => void;
  t: (key: StringKey, vars?: Record<string, string>) => string;
  /** "29 Nov 2026" in her language, from YYYY-MM-DD. */
  date: (iso: string) => string;
  /** "9:05 am" in her language. */
  time: (ms: number) => string;
};

const Ctx = createContext<I18n | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LangCode>('en');
  const [chosen, setChosen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => {
        if (v && v in STRINGS) {
          setLangState(v as LangCode);
          setChosen(true);
        }
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  const setLang = useCallback((code: LangCode) => {
    setLangState(code);
    setChosen(true);
    AsyncStorage.setItem(KEY, code).catch(() => undefined);
  }, []);

  const value = useMemo<I18n>(
    () => ({
      loading,
      lang,
      chosen,
      setLang,
      t: (key, vars) => {
        let s = STRINGS[lang][key] ?? STRINGS.en[key];
        for (const [k, v] of Object.entries(vars ?? {})) s = s.replace(`{${k}}`, v);
        return s;
      },
      date: (iso) => {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
        if (!m) return iso;
        const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
        try {
          return d.toLocaleDateString(`${lang}-IN`, { day: 'numeric', month: 'short', year: 'numeric' });
        } catch {
          return d.toDateString();
        }
      },
      time: (ms) => {
        try {
          return new Date(ms).toLocaleTimeString(`${lang}-IN`, { hour: 'numeric', minute: '2-digit' });
        } catch {
          return new Date(ms).toTimeString().slice(0, 5);
        }
      },
    }),
    [loading, lang, chosen, setLang],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider');
  return ctx;
}
