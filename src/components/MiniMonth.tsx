import { useMemo } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { useI18n } from '@/lib/i18n';
import { simpleMark, useMonth } from '@/lib/useMonth';
import { colors, fonts, radius, space } from '@/theme';

/**
 * This month on the home screen: green ✓ checked in, red ✕ not marked
 * (Sandeep, 2026-11-29: only these two colours). No separate attendance
 * screen: this is all she needs.
 */
export function MiniMonth() {
  const { lang, t } = useI18n();
  const { data, loading } = useMonth(null);

  const cells = useMemo(() => {
    if (!data) return [];
    const [y, m] = data.month.split('-').map(Number) as [number, number];
    const first = new Date(y, m - 1, 1).getDay();
    const last = new Date(y, m, 0).getDate();
    const out: { key: string; n: number | null; mark: ReturnType<typeof simpleMark> }[] = Array.from({ length: first }, (_, i) => ({ key: `b${i}`, n: null, mark: null }));
    for (let d = 1; d <= last; d++) {
      const iso = `${data.month}-${String(d).padStart(2, '0')}`;
      out.push({ key: iso, n: d, mark: simpleMark(data.days[iso]?.code) });
    }
    return out;
  }, [data]);

  const yes = cells.filter((c) => c.mark === 'yes').length;
  const no = cells.filter((c) => c.mark === 'no').length;
  let title = '';
  if (data) {
    const [y, m] = data.month.split('-').map(Number) as [number, number];
    try {
      title = new Date(y, m - 1, 1).toLocaleDateString(`${lang}-IN`, { month: 'long' });
    } catch {
      title = data.month;
    }
  }

  return (
    <View accessible accessibilityLabel={`${t('myAttendance')}: ✓ ${yes}, ✕ ${no}`} style={styles.card}>
      <View style={styles.head}>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.counts}>
          <Text style={[styles.count, { color: colors.success }]}>✓ {yes}</Text>
          <Text style={[styles.count, { color: colors.danger }]}>✕ {no}</Text>
        </View>
      </View>
      {loading && !data ? (
        <ActivityIndicator color={colors.plum} style={{ marginVertical: space.lg }} />
      ) : (
        <View style={styles.grid}>
          {cells.map((c) => (
            <View key={c.key} style={styles.wrap}>
              {c.n ? (
                <View
                  style={[
                    styles.dot,
                    c.mark === 'yes' && { backgroundColor: colors.success },
                    c.mark === 'no' && { backgroundColor: colors.danger },
                    c.mark === 'today' && styles.today,
                    c.mark === null && styles.plain,
                  ]}>
                  <Text style={[styles.dotText, (c.mark === 'yes' || c.mark === 'no') && { color: colors.white, fontSize: 16 }]}>
                    {c.mark === 'yes' ? '✓' : c.mark === 'no' ? '✕' : c.n}
                  </Text>
                </View>
              ) : null}
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, padding: space.md },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontFamily: fonts.extrabold, fontSize: 18, color: colors.ink },
  counts: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  count: { fontFamily: fonts.extrabold, fontSize: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginTop: space.sm },
  wrap: { width: `${100 / 7}%`, aspectRatio: 1, padding: 3 },
  dot: { flex: 1, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  plain: { borderWidth: 1.5, borderStyle: 'dashed', borderColor: '#d6cbb5' },
  today: { borderWidth: 3, borderColor: colors.plum, backgroundColor: colors.white },
  dotText: { fontFamily: fonts.bold, fontSize: 12, color: colors.muted },
});
