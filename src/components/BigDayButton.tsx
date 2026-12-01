import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, tap } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import type { StringKey } from '@/lib/strings';
import type { Job, Today } from '@/lib/types';
import { useDay, type DayStep } from '@/lib/useDay';
import { colors, fonts, radius, space } from '@/theme';

type Look = { icons: ('walk' | 'home' | 'camera' | 'exit')[]; title: StringKey; sub: StringKey; bg: string; fg: string; outline?: boolean };

const ICON = { walk: 'walk', home: 'home', camera: 'camera', exit: 'exit-outline' } as const;

/**
 * Home's one big button (Sandeep, 2026-11-29: very simple for nannies who
 * don't read much): Start → Reached (selfie) → Going home (selfie); Live-in /
 * Japa: Present (selfie). Above it, one big status line.
 */
export function BigDayButton({ job, today, track }: { job: Job; today: Today | null; track: boolean }) {
  const { t, time } = useI18n();
  const { status, next, busy, error, run } = useDay(job, today, track);

  const look = (step: DayStep): Look =>
    step === 'start'
      ? { icons: ['walk'], title: 'startBtn', sub: 'leavingHome', bg: colors.plum, fg: colors.milk }
      : step === 'checkIn'
        ? job.mode === 'stay'
          ? { icons: ['camera'], title: 'presentBtn', sub: 'takeSelfie', bg: colors.success, fg: colors.white }
          : { icons: ['home', 'camera'], title: 'reachedBtn', sub: 'takeSelfie', bg: colors.success, fg: colors.white }
        : { icons: ['exit', 'camera'], title: 'goingHomeBtn', sub: 'takeSelfie', bg: colors.white, fg: colors.plum, outline: true };

  let line = null;
  if (status === 'on_the_way')
    line = (
      <View style={[styles.status, { backgroundColor: colors.infoSoft }]}>
        <Ionicons name="walk" size={24} color={colors.info} />
        <Text style={[styles.statusText, { color: colors.info }]}>{t('onTheWay')}</Text>
      </View>
    );
  else if (status === 'checked_in' && today?.checkedInAt)
    line = (
      <View style={[styles.status, { backgroundColor: colors.successSoft }]}>
        <View style={styles.tick}>
          <Ionicons name="checkmark" size={22} color={colors.white} />
        </View>
        <Text style={[styles.statusText, { color: colors.success }]}>{t('presentAt', { time: time(today.checkedInAt) })}</Text>
      </View>
    );
  else if (status === 'checked_out' && today?.checkedOutAt)
    line = (
      <View style={[styles.status, { backgroundColor: colors.successSoft }]}>
        <View style={styles.tick}>
          <Ionicons name="checkmark-done" size={22} color={colors.white} />
        </View>
        <Text style={[styles.statusText, { color: colors.success }]}>{t('doneAt', { time: time(today.checkedOutAt) })}</Text>
      </View>
    );
  else if (job.startTime) line = <Text style={styles.hint}>{t('startTimeLine', { time: job.startTime })}</Text>;

  const l = next ? look(next) : null;
  return (
    <View style={{ gap: space.md }}>
      {line}
      {l && next && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t(l.title)}. ${t(l.sub)}`}
          accessibilityState={{ busy: !!busy }}
          disabled={!!busy}
          onPress={() => {
            tap();
            void run(next);
          }}
          style={({ pressed }) => [
            styles.big,
            { backgroundColor: l.bg },
            l.outline && styles.bigOutline,
            next !== 'checkOut' && styles.bigTall,
            pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] },
          ]}>
          {busy ? (
            <>
              <ActivityIndicator color={l.fg} size="large" />
              <Text style={[styles.bigSub, { color: l.fg }]}>{t(busy)}</Text>
            </>
          ) : (
            <>
              <View style={styles.icons}>
                {l.icons.map((i) => (
                  <Ionicons key={i} name={ICON[i]} size={42} color={l.fg} />
                ))}
              </View>
              <Text style={[styles.bigTitle, { color: l.fg }]}>{t(l.title)}</Text>
              <Text style={[styles.bigSub, { color: l.fg }]}>{t(l.sub)}</Text>
            </>
          )}
        </Pressable>
      )}
      {today?.inFence === false && today.distanceM != null && status !== 'on_the_way' && (
        <Text style={styles.flag}>{t('awayFlag', { m: String(today.distanceM) })}</Text>
      )}
      {error && (
        <View>
          <Text style={styles.error}>{t(error)}</Text>
          {(error === 'locationDenied' || error === 'cameraDenied') && (
            <Button title={t('openSettings')} variant="ghost" onPress={() => Linking.openSettings()} />
          )}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  status: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: space.sm, borderRadius: radius.lg, paddingVertical: space.md, paddingHorizontal: space.lg },
  statusText: { fontFamily: fonts.extrabold, fontSize: 20 },
  tick: { width: 34, height: 34, borderRadius: 17, backgroundColor: colors.success, alignItems: 'center', justifyContent: 'center' },
  hint: { fontFamily: fonts.semibold, fontSize: 16, color: colors.muted, textAlign: 'center' },
  big: { borderRadius: 28, alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: space.lg, minHeight: 108 },
  bigTall: { minHeight: 136 },
  bigOutline: { borderWidth: 2.5, borderColor: colors.plum },
  icons: { flexDirection: 'row', gap: space.md },
  bigTitle: { fontFamily: fonts.extrabold, fontSize: 28 },
  bigSub: { fontFamily: fonts.semibold, fontSize: 15, opacity: 0.9 },
  flag: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20, color: colors.warn, textAlign: 'center' },
  error: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 21, color: colors.danger, textAlign: 'center' },
});
