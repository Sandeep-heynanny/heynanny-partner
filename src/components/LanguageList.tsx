import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { tap } from '@/components/ui';
import { LANGUAGES } from '@/lib/strings';
import type { LangCode } from '@/lib/types';
import { colors, fonts, radius, space } from '@/theme';

/** Big tappable rows, each language written in its own script. */
export function LanguageList({ value, onChange }: { value: LangCode; onChange: (code: LangCode) => void }) {
  return (
    <View accessibilityRole="radiogroup" style={{ gap: space.sm }}>
      {LANGUAGES.map((l) => {
        const on = l.code === value;
        return (
          <Pressable
            key={l.code}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            accessibilityLabel={`${l.native}, ${l.english}`}
            onPress={() => {
              tap();
              onChange(l.code);
            }}
            style={({ pressed }) => [styles.row, on && styles.rowOn, pressed && { opacity: 0.85 }]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.native}>{l.native}</Text>
              {l.code !== 'en' && <Text style={styles.english}>{l.english}</Text>}
            </View>
            <Ionicons name={on ? 'checkmark-circle' : 'ellipse-outline'} size={26} color={on ? colors.plum : colors.line} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 64,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.paper,
  },
  rowOn: { borderColor: colors.plum, backgroundColor: colors.white },
  native: { fontFamily: fonts.bold, fontSize: 20, color: colors.ink },
  english: { fontFamily: fonts.medium, fontSize: 13, color: colors.muted, marginTop: 2 },
});
