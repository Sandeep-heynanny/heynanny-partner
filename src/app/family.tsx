import { router } from 'expo-router';
import { Linking, StyleSheet, Text, View } from 'react-native';

import { Gate } from '@/components/Gate';
import { IconRows, SoftCard } from '@/components/Kit';
import { Screen } from '@/components/Screen';
import { Button, Heading, IconButton, Title } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { openDirections } from '@/lib/directions';
import { useI18n } from '@/lib/i18n';
import { colors, fonts, space } from '@/theme';


/** "My family": the details that used to be on the home screen. */
function FamilyScreen() {
  const { me } = useAuth();
  const { t, date } = useI18n();
  const job = me?.job;
  return (
    <Screen header={<IconButton icon="chevron-back" label={t('back')} onPress={() => router.back()} />}>
      <Title style={{ marginBottom: space.lg }}>{t('myFamily')}</Title>
      {job && (
        <SoftCard>
          <Heading>{job.customerName}</Heading>
          {job.startDate && <Text style={styles.start}>{t('startsOnShort', { date: date(job.startDate) })}</Text>}
          <View style={{ marginTop: space.lg }}>
            <IconRows
              rows={[
                ...(job.careType ? [{ icon: 'heart-outline' as const, label: t('careType'), value: job.careType }] : []),
                ...(job.workingHours ? [{ icon: 'time-outline' as const, label: t('workingHours'), value: job.workingHours }] : []),
                ...(job.startTime ? [{ icon: 'alarm-outline' as const, label: t('startTime'), value: job.startTime }] : []),
                ...(job.babyAge || job.twins
                  ? [{ icon: 'happy-outline' as const, label: t('child'), value: [job.babyAge, job.twins ? t('twins') : null].filter(Boolean).join(' · ') }]
                  : []),
                ...(job.address || job.area ? [{ icon: 'location-outline' as const, label: t('address'), value: job.address ?? job.area ?? '', stacked: true }] : []),
              ]}
            />
          </View>
          <View style={{ gap: space.sm, marginTop: space.lg }}>
            {(job.geo || job.address) && <Button title={t('directions')} icon="navigate" onPress={() => openDirections(job)} />}
            {job.customerPhone && <Button title={t('callFamily')} icon="call" variant="secondary" onPress={() => Linking.openURL(`tel:${job.customerPhone}`)} />}
          </View>
        </SoftCard>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  start: { fontFamily: fonts.bold, fontSize: 15, color: colors.success, marginTop: space.xs },
});

export default function Family() {
  return (
    <Gate need="in">
      <FamilyScreen />
    </Gate>
  );
}
