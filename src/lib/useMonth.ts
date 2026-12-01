import { useCallback, useEffect, useState } from 'react';

import { fetchAttendance } from '@/lib/api';
import { errorKey, useAuth } from '@/lib/auth';
import { DEMO } from '@/lib/config';
import { auth } from '@/lib/firebase';
import type { StringKey } from '@/lib/strings';
import type { AttendanceCode, MonthAttendance } from '@/lib/types';

/** Present (green) or not marked (red); everything else is a plain day (Sandeep, 2026-11-29). */
export function simpleMark(code: AttendanceCode | undefined): 'yes' | 'no' | 'today' | null {
  if (code === 'ok' || code === 'late' || code === 'family') return 'yes';
  if (code === 'miss') return 'no';
  if (code === 'today') return 'today';
  return null;
}

function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Sample month for EXPO_PUBLIC_DEMO=1. */
function demoMonth(month: string, today: string): MonthAttendance {
  const days: MonthAttendance['days'] = {};
  const [y, m] = month.split('-').map(Number) as [number, number];
  const last = new Date(y, m, 0).getDate();
  for (let d = 1; d <= last; d++) {
    const iso = `${month}-${String(d).padStart(2, '0')}`;
    if (iso > today) break;
    const dow = new Date(y, m - 1, d).getDay();
    const code: AttendanceCode = iso === today ? 'today' : dow === 0 ? 'off' : d % 9 === 0 ? 'late' : d === 26 ? 'miss' : 'ok';
    const worked = code === 'ok' || code === 'late';
    const base = new Date(y, m - 1, d, 9, code === 'late' ? 22 : 0).getTime();
    days[iso] = {
      code,
      startedAt: worked ? base - 30 * 60_000 : null,
      checkedInAt: worked ? base : null,
      checkedOutAt: worked ? base + 9 * 3600_000 : null,
      minutesWorked: worked ? 540 : null,
      lateBy: code === 'late' ? 22 : 0,
    };
  }
  return { month, today, startDate: null, days, summary: { present: 21, workDays: 24, onTime: 18, minutes: 11_400, streak: 6 } };
}

/** Her days for a month (null = this month). Reloads after she marks today. */
export function useMonth(month: string | null) {
  const { me } = useAuth();
  const [data, setData] = useState<MonthAttendance | null>(null);
  const [error, setError] = useState<StringKey | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (DEMO) {
        const today = todayIso();
        setData(demoMonth(month ?? today.slice(0, 7), today));
      } else {
        const user = auth.currentUser;
        if (!user) return;
        setData(await fetchAttendance(await user.getIdToken(), month ?? undefined));
      }
    } catch (e) {
      setError(errorKey(e));
    } finally {
      setLoading(false);
    }
  }, [month]);

  const todayStatus = me?.today?.status ?? null;
  useEffect(() => {
    void load(); // eslint-disable-line react-hooks/set-state-in-effect
  }, [load, todayStatus]);

  return { data, error, loading, load };
}
