import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import type { ComponentProps, ReactNode } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View, type StyleProp, type TextProps, type ViewStyle } from 'react-native';

import type { Tone } from '@/lib/status';
import { colors, fonts, radius, space } from '@/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

export function Title({ style, ...p }: TextProps) {
  return <Text accessibilityRole="header" {...p} style={[styles.title, style]} />;
}
export function Heading({ style, ...p }: TextProps) {
  return <Text accessibilityRole="header" {...p} style={[styles.heading, style]} />;
}
export function Body({ style, ...p }: TextProps) {
  return <Text {...p} style={[styles.body, style]} />;
}
export function Muted({ style, ...p }: TextProps) {
  return <Text {...p} style={[styles.muted, style]} />;
}
export function Label({ style, ...p }: TextProps) {
  return <Text {...p} style={[styles.label, style]} />;
}

export function tap() {
  if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
}

type ButtonProps = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'ghost' | 'light' | 'dark';
  icon?: IconName;
  iconRight?: boolean;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({ title, onPress, variant = 'primary', icon, iconRight, loading, disabled, style }: ButtonProps) {
  const off = disabled || loading;
  const fg = variant === 'primary' || variant === 'dark' ? colors.milk : colors.plum;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: off, busy: loading }}
      disabled={off}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [
        styles.button,
        variant === 'primary' && styles.buttonPrimary,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'ghost' && styles.buttonGhost,
        variant === 'light' && styles.buttonLight,
        variant === 'dark' && styles.buttonDark,
        off && (variant === 'primary' ? { backgroundColor: '#8F92A8' } : { opacity: 0.45 }),
        pressed && { opacity: 0.8, transform: [{ scale: 0.985 }] },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={fg} />
      ) : (
        <>
          {icon && !iconRight ? <Ionicons name={icon} size={18} color={fg} /> : null}
          <Text style={[styles.buttonText, { color: fg, flexShrink: 1 }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8}>
            {title}
          </Text>
          {icon && iconRight ? <Ionicons name={icon} size={20} color={fg} /> : null}
        </>
      )}
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const TONES: Record<Tone, { bg: string; fg: string }> = {
  success: { bg: colors.successSoft, fg: colors.success },
  info: { bg: colors.infoSoft, fg: colors.info },
  rose: { bg: colors.blush, fg: colors.roseDeep },
  warn: { bg: colors.warnSoft, fg: colors.warn },
  danger: { bg: colors.dangerSoft, fg: colors.danger },
  muted: { bg: colors.beige, fg: colors.muted },
};

export function Pill({ label, tone }: { label: string; tone: Tone }) {
  const t = TONES[tone];
  return (
    <View style={[styles.pill, { backgroundColor: t.bg }]}>
      <Text style={[styles.pillText, { color: t.fg }]}>{label}</Text>
    </View>
  );
}

export function Row({ icon, label, value }: { icon: IconName; label: string; value: string }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={18} color={colors.muted} style={{ marginTop: 1 }} />
      <View style={{ flex: 1 }}>
        <Label>{label}</Label>
        <Body>{value}</Body>
      </View>
    </View>
  );
}

/** Label left, value right (plan / booking details). */
export function KV({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.kv}>
      <Text style={styles.kvLabel}>{label}</Text>
      <Text style={styles.kvValue}>{value}</Text>
    </View>
  );
}

export function IconButton({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [styles.iconButton, pressed && { opacity: 0.7 }]}>
      <Ionicons name={icon} size={20} color={colors.plum} />
    </Pressable>
  );
}

export const styles = StyleSheet.create({
  title: { fontFamily: fonts.serif, fontSize: 32, lineHeight: 38, color: colors.ink },
  heading: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 22, color: colors.ink },
  body: { fontFamily: fonts.medium, fontSize: 15, lineHeight: 22, color: colors.ink },
  muted: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20, color: colors.muted },
  label: { fontFamily: fonts.semibold, fontSize: 12, lineHeight: 16, color: colors.muted, letterSpacing: 0.3 },
  button: {
    minHeight: 52,
    borderRadius: radius.pill,
    paddingHorizontal: space.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.sm,
  },
  buttonPrimary: { backgroundColor: colors.plum },
  buttonSecondary: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line },
  buttonGhost: { backgroundColor: 'transparent' },
  buttonLight: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.line },
  buttonDark: { backgroundColor: colors.plumSoft },
  buttonText: { fontFamily: fonts.bold, fontSize: 16 },
  card: {
    backgroundColor: colors.paper,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
    padding: space.lg,
  },
  pill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  pillDot: { width: 6, height: 6, borderRadius: 3 },
  pillText: { fontFamily: fonts.semibold, fontSize: 13 },
  row: { flexDirection: 'row', gap: space.md, paddingVertical: space.sm },
  kv: { flexDirection: 'row', justifyContent: 'space-between', gap: space.lg, paddingVertical: 7 },
  kvLabel: { fontFamily: fonts.medium, fontSize: 15, color: colors.muted },
  kvValue: { fontFamily: fonts.medium, fontSize: 15, color: colors.ink, textAlign: 'right', flexShrink: 1 },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.paper,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.line,
  },
});
