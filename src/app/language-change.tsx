import { router } from 'expo-router';

import { LanguageList } from '@/components/LanguageList';
import { Screen } from '@/components/Screen';
import { IconButton, Title } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import { space } from '@/theme';

/** Switch language (saved on this phone and, once signed in, on her profile). */
export default function LanguageChange() {
  const { t, lang, setLang } = useI18n();
  return (
    <Screen header={<IconButton icon="close" label={t('back')} onPress={() => router.back()} />}>
      <Title style={{ marginBottom: space.xl }}>{t('language')}</Title>
      <LanguageList
        value={lang}
        onChange={(code) => {
          setLang(code);
          router.back();
        }}
      />
    </Screen>
  );
}
