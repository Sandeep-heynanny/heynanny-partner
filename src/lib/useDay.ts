import { useEffect, useState } from 'react';
import { Alert, Platform } from 'react-native';

import { dayAction } from '@/lib/api';
import { distanceM, getFix, StepError, takeSelfie, trackJourney } from '@/lib/attendance';
import { errorKey, useAuth } from '@/lib/auth';
import { DEMO } from '@/lib/config';
import { auth } from '@/lib/firebase';
import { useI18n } from '@/lib/i18n';
import type { StringKey } from '@/lib/strings';
import type { Job, Today } from '@/lib/types';

export type DayStep = 'start' | 'checkIn' | 'checkOut';

/** Ask before checking in far from the home (she can still go ahead; ops sees it). */
function confirmAway(title: string, message: string, yes: string, no: string): Promise<boolean> {
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(`${title}\n\n${message}`));
  return new Promise((resolve) =>
    Alert.alert(title, message, [
      { text: no, style: 'cancel', onPress: () => resolve(false) },
      { text: yes, onPress: () => resolve(true) },
    ]),
  );
}

async function token() {
  const user = auth.currentUser;
  if (!user) throw new StepError('genericError');
  return user.getIdToken();
}

/**
 * Her day's steps (Sandeep, 2026-11-29): Start journey → live location →
 * Reached (location + selfie) → Going home (selfie). Live-in / Japa: one
 * "Present" selfie. `track`: send her position while on the way (only the
 * home screen does, so it runs once).
 */
export function useDay(job: Job, today: Today | null, track: boolean) {
  const { setToday } = useAuth();
  const { t } = useI18n();
  const [busy, setBusy] = useState<StringKey | null>(null);
  const [error, setError] = useState<StringKey | null>(null);
  const status = today?.status ?? null;

  useEffect(() => {
    if (!track || status !== 'on_the_way' || DEMO) return;
    let stop: (() => void) | null = null;
    let alive = true;
    trackJourney(async (fix) => {
      const r = await dayAction(await token(), { action: 'location', lat: fix.lat, lng: fix.lng }).catch(() => null);
      if (r && alive && r.today?.status !== 'on_the_way') setToday(r.today);
    })
      .then((s) => (alive ? (stop = s) : s()))
      .catch(() => undefined);
    return () => {
      alive = false;
      stop?.();
    };
  }, [track, status, setToday]);

  /** The next step for her, or null when the day is done. */
  const next: DayStep | null =
    job.mode === 'stay'
      ? status === 'checked_in' || status === 'checked_out'
        ? null
        : 'checkIn'
      : !status
        ? 'start'
        : status === 'on_the_way'
          ? 'checkIn'
          : status === 'checked_in'
            ? 'checkOut'
            : null;

  async function run(kind: DayStep) {
    setError(null);
    try {
      setBusy('gettingLocation');
      const fix = await getFix();
      let photo: string | null = null;
      if (kind !== 'start') {
        const far = job.geo ? distanceM(fix, job.geo) : 0;
        if (far > 150) {
          setBusy(null);
          if (!(await confirmAway(t('awayWarnTitle'), t('awayWarnBody', { m: String(far) }), t('continueAnyway'), t('cancel')))) return;
        }
        setBusy(null);
        photo = await takeSelfie();
        if (!photo) return; // she closed the camera
      }
      setBusy('saving');
      if (DEMO) {
        const now = Date.now();
        setToday({
          date: '',
          status: kind === 'start' ? 'on_the_way' : kind === 'checkIn' ? 'checked_in' : 'checked_out',
          startedAt: today?.startedAt ?? now,
          checkedInAt: kind === 'checkIn' ? now : (today?.checkedInAt ?? null),
          checkedOutAt: kind === 'checkOut' ? now : null,
          inFence: true,
          distanceM: 20,
          minutesWorked: kind === 'checkOut' && today?.checkedInAt ? Math.round((now - today.checkedInAt) / 60_000) : null,
        });
        return;
      }
      const r = await dayAction(
        await token(),
        kind === 'start' ? { action: 'start', lat: fix.lat, lng: fix.lng } : { action: kind, lat: fix.lat, lng: fix.lng, accuracy: fix.accuracy, photo: photo! },
      );
      setToday(r.today);
    } catch (e) {
      setError(e instanceof StepError ? e.key : errorKey(e));
    } finally {
      setBusy(null);
    }
  }

  return { status, next, busy, error, run };
}
