import { Ionicons } from '@expo/vector-icons';
import { Fragment, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { tap, type IconName } from '@/components/ui';
import { colors, fonts, radius, space } from '@/theme';

/**
 * Building blocks for the journey and plan screens: soft cards with a tinted
 * header, icon tiles and icon rows, the icon journey, round icon buttons.
 * Brand colours only (theme.ts).
 */

/** Cream band for card headers and icon tiles (brand beige, no pink). */
export const TINT = 'rgba(232, 220, 197, 0.45)';
export const TILE = colors.milk;

export const shadow: ViewStyle = {
  shadowColor: '#212842',
  shadowOpacity: 0.06,
  shadowRadius: 14,
  shadowOffset: { width: 0, height: 6 },
  elevation: 2,
};

/** White card; `header` sits in a tinted band on top. */
export function SoftCard({ header, children, style }: { header?: ReactNode; children?: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[k.card, style]}>
      {header ? (
        <View style={[k.cardHeader, !children && { borderBottomWidth: 0 }]}>
          {header}
        </View>
      ) : null}
      {children ? <View style={k.cardBody}>{children}</View> : null}
    </View>
  );
}

export function Eyebrow({ children, color = colors.roseDeep }: { children: string; color?: string }) {
  return <Text style={[k.eyebrow, { color }]}>{children.toUpperCase()}</Text>;
}

/** Small pill with an icon ("1 shared", "Matching in progress"). */
export function TagPill({ icon, label, tone = 'rose' }: { icon?: IconName; label: string; tone?: 'rose' | 'info' | 'success' | 'warn' | 'muted' }) {
  const t = {
    rose: [colors.blush, colors.roseDeep],
    info: [colors.infoSoft, colors.info],
    success: [colors.successSoft, colors.success],
    warn: [colors.warnSoft, colors.warn],
    muted: [colors.beige, colors.muted],
  }[tone];
  return (
    <View style={[k.tag, { backgroundColor: t[0] }]}>
      {icon ? <Ionicons name={icon} size={14} color={t[1]} /> : null}
      <Text style={[k.tagText, { color: t[1] }]}>{label}</Text>
    </View>
  );
}

export function IconTile({ icon, size = 44 }: { icon: IconName; size?: number }) {
  return (
    <View style={[k.tile, { width: size, height: size, borderRadius: size * 0.3 }]}>
      <Ionicons name={icon} size={size * 0.48} color={colors.plum} />
    </View>
  );
}

/** Icon, label, value; rows are separated by hairlines. */
export function IconRows({ rows, tiles = false }: { rows: { icon: IconName; label: string; value: string; onPress?: () => void; stacked?: boolean }[]; tiles?: boolean }) {
  return (
    <View>
      {rows.map((r, i) => {
        const inner = (
          <View style={[k.iconRow, i > 0 && k.divider, tiles && { paddingVertical: space.md }]}>
            {tiles ? <IconTile icon={r.icon} /> : <Ionicons name={r.icon} size={20} color={colors.muted} style={{ width: 24 }} />}
            {r.stacked ? (
              <View style={{ flex: 1 }}>
                <Text style={k.rowLabel}>{r.label}</Text>
                <Text style={[k.rowValue, { textAlign: 'left', marginTop: 2 }]}>{r.value}</Text>
              </View>
            ) : (
              <>
                <Text style={[k.rowLabel, { flex: 1 }]}>{r.label}</Text>
                <Text style={[k.rowValue, { flexShrink: 1 }]}>{r.value}</Text>
              </>
            )}
            {r.onPress ? (
              <View style={k.chev}>
                <Ionicons name="chevron-forward" size={16} color={colors.ink} />
              </View>
            ) : null}
          </View>
        );
        return r.onPress ? (
          <Pressable
            key={r.label}
            accessibilityRole="button"
            onPress={() => {
              tap();
              r.onPress!();
            }}>
            {inner}
          </Pressable>
        ) : (
          <Fragment key={r.label}>{inner}</Fragment>
        );
      })}
    </View>
  );
}

/** Icon + short text pairs in two columns (nanny facts). */
export function FactGrid({ items }: { items: { icon: IconName; text: string }[] }) {
  return (
    <View style={k.facts}>
      {items.map((f) => (
        <View key={f.text} style={k.fact}>
          <Ionicons name={f.icon} size={16} color={colors.muted} />
          <Text style={k.factText} numberOfLines={1}>
            {f.text}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function RoundButton({ icon, label, onPress, filled }: { icon: IconName; label: string; onPress: () => void; filled?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [k.round, filled && { backgroundColor: colors.roseDeep }, pressed && { opacity: 0.7 }]}>
      <Ionicons name={icon} size={22} color={filled ? colors.white : colors.roseDeep} />
    </Pressable>
  );
}

/** Step journey with an icon per step: done ✓, the current step ringed. */
export function JourneySteps({ steps, current, status }: { steps: { label: string; icon: IconName }[]; current: number; status?: { label: string; icon: IconName; tone?: 'info' | 'warn' | 'muted' | 'success' } }) {
  return (
    <SoftCard>
      <View style={k.journeyHead}>
        <Eyebrow color={colors.ink}>Your journey</Eyebrow>
        {status ? <TagPill icon={status.icon} label={status.label} tone={status.tone ?? 'info'} /> : null}
      </View>
      <View style={k.steps} accessibilityLabel={`Step ${current + 1} of ${steps.length}: ${steps[current]?.label ?? ''}`}>
        {steps.map((st, i) => {
          const done = i < current;
          const now = i === current;
          return (
            <View key={st.label} style={k.step}>
              {i > 0 ? <View style={[k.stepLine, { backgroundColor: i <= current ? colors.success : colors.line }]} /> : null}
              <View style={[k.stepDot, done && k.stepDone, now && k.stepNow]}>
                {done ? <Ionicons name="checkmark" size={16} color={colors.white} /> : <Ionicons name={st.icon} size={now ? 18 : 15} color={now ? colors.ink : colors.muted} />}
              </View>
              <Text style={[k.stepLabel, now && { color: colors.ink, fontFamily: fonts.bold }]} numberOfLines={1}>
                {st.label}
              </Text>
            </View>
          );
        })}
      </View>
    </SoftCard>
  );
}

export function Dots({ count, index }: { count: number; index: number }) {
  if (count < 2) return null;
  return (
    <View style={k.dots}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={[k.dot, i === index && k.dotOn]} />
      ))}
    </View>
  );
}

const k = StyleSheet.create({
  card: { backgroundColor: colors.paper, borderRadius: 26, overflow: 'hidden', borderWidth: 1, borderColor: colors.line },
  cardHeader: { backgroundColor: TINT, padding: space.xl, borderBottomWidth: 1, borderBottomColor: colors.line },
  cardBody: { padding: space.xl },
  eyebrow: { fontFamily: fonts.bold, fontSize: 13, letterSpacing: 1.1 },
  tag: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, height: 30, borderRadius: radius.pill },
  tagText: { fontFamily: fonts.semibold, fontSize: 13 },
  tile: { backgroundColor: TILE, alignItems: 'center', justifyContent: 'center' },
  iconRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: 14 },
  divider: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  rowLabel: { fontFamily: fonts.medium, fontSize: 15, color: colors.muted },
  rowValue: { fontFamily: fonts.semibold, fontSize: 15, color: colors.ink, textAlign: 'right' },
  chev: { width: 30, height: 30, borderRadius: 15, backgroundColor: TINT, alignItems: 'center', justifyContent: 'center' },
  facts: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 8, columnGap: space.lg, marginTop: space.sm },
  fact: { flexDirection: 'row', alignItems: 'center', gap: 6, minWidth: '42%' },
  factText: { fontFamily: fonts.medium, fontSize: 14, color: colors.muted, flexShrink: 1 },
  round: { width: 56, height: 56, borderRadius: 28, backgroundColor: TILE, alignItems: 'center', justifyContent: 'center' },
  journeyHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.sm, flexWrap: 'wrap' },
  steps: { flexDirection: 'row', marginTop: space.lg },
  step: { flex: 1, alignItems: 'center' },
  stepLine: { position: 'absolute', top: 15, right: '50%', width: '100%', height: 2 },
  stepDot: { width: 32, height: 32, borderRadius: 16, borderWidth: 1.5, borderColor: colors.line, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center' },
  stepDone: { backgroundColor: colors.success, borderColor: colors.success },
  stepNow: { width: 38, height: 38, borderRadius: 19, borderWidth: 2, borderColor: colors.ink, marginTop: -3, marginBottom: -3 },
  stepLabel: { fontFamily: fonts.medium, fontSize: 11, color: colors.muted, marginTop: 8 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 6, marginTop: space.md },
  dot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.line },
  dotOn: { width: 18, backgroundColor: colors.ink },
});
