import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet } from 'react-native';

import { LanguageList } from '@/components/LanguageList';
import { Screen } from '@/components/Screen';
import { Body, Button, Title } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import { STRINGS } from '@/lib/strings';
import type { LangCode } from '@/lib/types';
import { colors, space } from '@/theme';

/** First launch: she picks her language; everything after is in it. */
export default function Language() {
  const { lang, setLang } = useI18n();
  const [pick, setPick] = useState<LangCode>(lang);
  const s = STRINGS[pick];
  return (
    <Screen>
      <Image source={require('@/assets/images/logo.png')} style={styles.logo} contentFit="contain" accessibilityLabel="HeyNanny" />
      <Title style={styles.title}>{s.chooseLanguage}</Title>
      <Body style={styles.sub}>{s.chooseLanguageSub}</Body>
      <LanguageList value={pick} onChange={setPick} />
      <Button title={s.continue} icon="arrow-forward" iconRight onPress={() => {
          setLang(pick);
          router.replace('/sign-in');
        }} style={{ marginTop: space.xl }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  logo: { width: 110, height: 90, marginBottom: space.lg },
  title: { fontSize: 30, lineHeight: 36 },
  sub: { color: colors.muted, marginTop: space.sm, marginBottom: space.xl },
});
