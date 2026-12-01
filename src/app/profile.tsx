import { router } from 'expo-router';
import { Linking, StyleSheet, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { IconRows, SoftCard } from '@/components/Kit';
import { Gate } from '@/components/Gate';
import { Screen } from '@/components/Screen';
import { Button, Heading, IconButton, Muted } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { SUPPORT_PHONE } from '@/lib/config';
import { useI18n } from '@/lib/i18n';
import { LANGUAGES } from '@/lib/strings';
import { space } from '@/theme';

function ProfileScreen() {
  const { me, signOut } = useAuth();
  const { t, lang } = useI18n();
  const nanny = me?.nanny;
  return (
    <Screen header={<IconButton icon="chevron-back" label={t('back')} onPress={() => router.back()} />}>
      {nanny && (
        <View style={styles.who}>
          <Avatar name={nanny.name} photoUrl={nanny.photoUrl} size={88} />
          <Heading style={{ marginTop: space.md, textAlign: 'center' }}>{nanny.name}</Heading>
          {nanny.languages.length > 0 && <Muted style={{ textAlign: 'center' }}>{nanny.languages.join(' · ')}</Muted>}
        </View>
      )}
      <SoftCard style={{ marginTop: space.xl }}>
        <IconRows
          rows={[
            { icon: 'language-outline', label: t('language'), value: LANGUAGES.find((l) => l.code === lang)?.native ?? '', onPress: () => router.push('/language-change') },
            { icon: 'call-outline', label: t('callHeyNanny'), value: SUPPORT_PHONE.replace(/^\+91/, '+91 '), onPress: () => Linking.openURL(`tel:${SUPPORT_PHONE}`) },
          ]}
        />
      </SoftCard>
      <Button title={t('signOut')} icon="log-out-outline" variant="ghost" onPress={signOut} style={{ marginTop: space.xl }} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  who: { alignItems: 'center', marginTop: space.lg },
});

export default function Profile() {
  return (
    <Gate need="in">
      <ProfileScreen />
    </Gate>
  );
}
