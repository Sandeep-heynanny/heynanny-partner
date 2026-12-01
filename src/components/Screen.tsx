import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, space } from '@/theme';

/** Scrollable page with safe-area padding and a readable max width. */
export function Screen({ children, header, keyboard, contentContainerStyle, ...scroll }: { children: ReactNode; header?: ReactNode; keyboard?: boolean } & ScrollViewProps) {
  const insets = useSafeAreaInsets();
  const body = (
    <View style={styles.root}>
      {header ? <View style={[styles.header, { paddingTop: insets.top + space.sm }]}>{header}</View> : null}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingTop: header ? space.sm : insets.top + space.lg, paddingBottom: insets.bottom + space.xxl },
          contentContainerStyle,
        ]}
        {...scroll}>
        <View style={styles.inner}>{children}</View>
      </ScrollView>
    </View>
  );
  return keyboard ? (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {body}
    </KeyboardAvoidingView>
  ) : (
    body
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.milk },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.lg,
    paddingBottom: space.sm,
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  content: { flexGrow: 1, paddingHorizontal: space.lg },
  inner: { width: '100%', maxWidth: 640, alignSelf: 'center', flexGrow: 1 },
});
