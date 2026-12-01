import { Image } from 'expo-image';
import { Redirect, router } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Gate } from '@/components/Gate';
import { Screen } from '@/components/Screen';
import { Body, Button, Muted, Title } from '@/components/ui';
import { errorKey, useAuth } from '@/lib/auth';
import { SUPPORT_PHONE } from '@/lib/config';
import { useI18n } from '@/lib/i18n';
import { LANGUAGES, type StringKey } from '@/lib/strings';
import { colors, fonts, radius, space } from '@/theme';

const INDIAN_MOBILE = /^[6-9]\d{9}$/;

function SignInScreen() {
  const { sendCode } = useAuth();
  const { t, lang, chosen } = useI18n();
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<StringKey | null>(null);
  const [sending, setSending] = useState(false);
  const digits = phone.replace(/\D/g, '').replace(/^(91|0)(?=\d{10}$)/, '');
  const valid = INDIAN_MOBILE.test(digits);

  async function submit() {
    if (!valid) return setError('invalidPhone');
    setError(null);
    setSending(true);
    try {
      const length = await sendCode(digits);
      router.push({ pathname: '/verify', params: { phone: digits, length: String(length) } });
    } catch (e) {
      setError(errorKey(e));
    } finally {
      setSending(false);
    }
  }

  const current = LANGUAGES.find((l) => l.code === lang);
  if (!chosen) return <Redirect href="/language" />;
  return (
    <Screen keyboard>
      <View style={styles.top}>
        <Image source={require('@/assets/images/logo.png')} style={styles.logo} contentFit="contain" accessibilityLabel="HeyNanny" />
        <Title style={styles.title}>{t('signInTitle')}</Title>
        <Body style={styles.sub}>{t('signInSub')}</Body>
      </View>

      <View style={styles.form}>
        <Text style={styles.fieldLabel} nativeID="phoneLabel">
          {t('mobileNumber')}
        </Text>
        <View style={[styles.field, error && { borderColor: colors.danger }]}>
          <Text style={styles.prefix}>+91</Text>
          <View style={styles.divider} />
          <TextInput
            accessibilityLabelledBy="phoneLabel"
            value={phone}
            onChangeText={(v) => {
              setPhone(v.replace(/[^\d\s]/g, ''));
              if (error) setError(null);
            }}
            onSubmitEditing={submit}
            placeholder="98765 43210"
            placeholderTextColor="#A5A3A8"
            keyboardType="phone-pad"
            textContentType="telephoneNumber"
            autoComplete="tel"
            maxLength={14}
            autoFocus
            returnKeyType="done"
            style={styles.input}
          />
        </View>
        {error ? <Text style={styles.error}>{t(error)}</Text> : <Muted style={{ marginTop: space.sm }}>{t('willText')}</Muted>}
        {error === 'notRegistered' && (
          <Button title={t('callHeyNanny')} variant="secondary" icon="call" onPress={() => Linking.openURL(`tel:${SUPPORT_PHONE}`)} style={{ marginTop: space.md }} />
        )}
        <Button title={t('continue')} onPress={submit} loading={sending} disabled={!valid} style={{ marginTop: space.xl }} />
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={() => router.push('/language-change')}
        style={styles.langLink}
        hitSlop={8}>
        <Text style={styles.langText}>
          {t('language')}: {current?.native}
        </Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { paddingTop: space.md },
  logo: { width: 110, height: 90, marginBottom: space.lg },
  title: { fontSize: 30, lineHeight: 36 },
  sub: { color: colors.muted, marginTop: space.md },
  form: { marginTop: space.xxl },
  fieldLabel: { fontFamily: fonts.semibold, fontSize: 14, color: colors.ink, marginBottom: space.sm },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.paper,
    borderWidth: 1.5,
    borderColor: colors.line,
    borderRadius: radius.md,
    height: 58,
    paddingHorizontal: space.lg,
  },
  prefix: { fontFamily: fonts.bold, fontSize: 18, color: colors.ink },
  divider: { width: 1, height: 24, backgroundColor: colors.line, marginHorizontal: space.md },
  input: { flex: 1, fontFamily: fonts.semibold, fontSize: 18, color: colors.ink, letterSpacing: 0.5, height: '100%', outlineWidth: 0 },
  error: { fontFamily: fonts.semibold, fontSize: 14, color: colors.danger, marginTop: space.sm, lineHeight: 20 },
  langLink: { marginTop: 'auto', paddingTop: space.xxl, alignSelf: 'center' },
  langText: { fontFamily: fonts.bold, fontSize: 14, color: colors.plum, textDecorationLine: 'underline' },
});

export default function SignIn() {
  return (
    <Gate need="out">
      <SignInScreen />
    </Gate>
  );
}
