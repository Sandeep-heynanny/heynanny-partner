import { Ionicons } from '@expo/vector-icons';
import { router, type Href } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { BigDayButton } from '@/components/BigDayButton';
import { Gate } from '@/components/Gate';
import { MiniMonth } from '@/components/MiniMonth';
import { Screen } from '@/components/Screen';
import { Body, Button, Heading, IconButton, Title, tap, type IconName } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { openDirections } from '@/lib/directions';
import { SUPPORT_PHONE } from '@/lib/config';
import { useI18n } from '@/lib/i18n';
import { colors, fonts, radius, space } from '@/theme';

/** Today's date as YYYY-MM-DD on this phone. */
function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/**
 * Home, made very simple (Sandeep, 2026-11-29: many nannies don't read much):
 * her family, one big button for the next step, three big icon tiles, and
 * this month as green / red circles.
 */
function HomeScreen() {
  const { me, meError, refresh } = useAuth();
  const { t, date } = useI18n();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  if (!me) {
    return (
      <Screen contentContainerStyle={styles.center}>
        {meError ? (
          <>
            <Heading style={{ textAlign: 'center' }}>{t(meError === 'inactive' ? 'inactive' : 'loadError')}</Heading>
            <Button title={t('retry')} onPress={refresh} style={{ marginTop: space.xl, alignSelf: 'stretch' }} />
            <Button title={t('callHeyNanny')} icon="call" variant="secondary" onPress={() => Linking.openURL(`tel:${SUPPORT_PHONE}`)} style={{ marginTop: space.md, alignSelf: 'stretch' }} />
          </>
        ) : (
          <ActivityIndicator color={colors.plum} size="large" />
        )}
      </Screen>
    );
  }

  const { nanny, job } = me;
  const today = todayIso();
  const started = job && (!job.startDate || job.startDate <= today);

  return (
    <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.plum} />}>
      <View style={styles.top}>
        <Avatar name={nanny.name} photoUrl={nanny.photoUrl} size={56} />
        <Title style={styles.hello} numberOfLines={2}>
          {t('hello', { name: nanny.name.split(' ')[0] ?? nanny.name })}
        </Title>
        <IconButton icon="person" label={t('profile')} onPress={() => router.push('/profile')} />
      </View>

      {job ? (
        <View style={{ gap: space.md, marginTop: space.lg }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${t('myFamily')}: ${job.customerName}`}
            onPress={() => {
              tap();
              router.push('/family' as Href);
            }}
            style={({ pressed }) => [styles.family, pressed && { opacity: 0.85 }]}>
            <View style={styles.familyIcon}>
              <Ionicons name="home" size={24} color={colors.roseDeep} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.familyName} numberOfLines={1}>
                {job.customerName}
              </Text>
              {job.area ? <Text style={styles.familyArea}>{job.area}</Text> : null}
            </View>
            <Ionicons name="chevron-forward" size={22} color={colors.muted} />
          </Pressable>

          {started ? (
            <BigDayButton job={job} today={me.today} track />
          ) : (
            <View style={styles.soon}>
              <Ionicons name="calendar" size={28} color={colors.info} />
              <Text style={styles.soonText}>{t('startsOnShort', { date: date(job.startDate!) })}</Text>
            </View>
          )}

          <View style={styles.tiles}>
            <Tile icon="map" label={t('tileWay')} onPress={() => openDirections(job)} />
            {job.customerPhone ? <Tile icon="call" label={t('tileFamily')} onPress={() => Linking.openURL(`tel:${job.customerPhone}`)} /> : null}
            <Tile icon="help-buoy" label={t('tileHeyNanny')} onPress={() => Linking.openURL(`tel:${SUPPORT_PHONE}`)} />
          </View>

          {started && <MiniMonth />}
        </View>
      ) : (
        <View style={{ gap: space.md, marginTop: space.xl }}>
          <View style={styles.family}>
            <View style={{ flex: 1 }}>
              <Heading>{t('noJobTitle')}</Heading>
              <Body style={{ color: colors.muted, marginTop: space.xs }}>{t('noJobBody')}</Body>
            </View>
          </View>
          <View style={styles.tiles}>
            <Tile icon="help-buoy" label={t('tileHeyNanny')} onPress={() => Linking.openURL(`tel:${SUPPORT_PHONE}`)} />
          </View>
        </View>
      )}
    </Screen>
  );
}

function Tile({ icon, label, onPress }: { icon: IconName; label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => [styles.tile, pressed && { opacity: 0.8 }]}>
      <Ionicons name={icon} size={32} color={colors.plum} />
      <Text style={styles.tileText} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  center: { justifyContent: 'center', alignItems: 'center', paddingHorizontal: space.xl },
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  hello: { flex: 1, fontSize: 28, lineHeight: 33 },
  family: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, padding: space.md },
  familyIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.blush, alignItems: 'center', justifyContent: 'center' },
  familyName: { fontFamily: fonts.extrabold, fontSize: 18, color: colors.ink },
  familyArea: { fontFamily: fonts.semibold, fontSize: 14, color: colors.muted },
  soon: { flexDirection: 'row', alignItems: 'center', gap: space.md, backgroundColor: colors.infoSoft, borderRadius: radius.lg, padding: space.lg },
  soonText: { flex: 1, fontFamily: fonts.extrabold, fontSize: 18, color: colors.info },
  tiles: { flexDirection: 'row', gap: space.sm },
  tile: { flex: 1, alignItems: 'center', gap: 6, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: radius.lg, paddingVertical: space.md, minHeight: 88, justifyContent: 'center' },
  tileText: { fontFamily: fonts.bold, fontSize: 14, color: colors.ink },
});

export default function Home() {
  return (
    <Gate need="in">
      <HomeScreen />
    </Gate>
  );
}
