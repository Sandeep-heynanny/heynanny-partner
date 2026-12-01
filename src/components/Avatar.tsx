import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { colors, fonts } from '@/theme';

/** Her photo, or her initials on a blush circle. */
export function Avatar({ name, photoUrl, size = 56 }: { name: string; photoUrl: string | null; size?: number }) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join('');
  return photoUrl ? (
    <Image source={{ uri: photoUrl }} style={[styles.base, { width: size, height: size, borderRadius: size / 2 }]} contentFit="cover" accessibilityIgnoresInvertColors />
  ) : (
    <View style={[styles.base, styles.fallback, { width: size, height: size, borderRadius: size / 2 }]}>
      <Text style={[styles.initials, { fontSize: size * 0.36 }]}>{initials || '?'}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: { backgroundColor: colors.blush },
  fallback: { alignItems: 'center', justifyContent: 'center' },
  initials: { fontFamily: fonts.bold, color: colors.roseDeep },
});
