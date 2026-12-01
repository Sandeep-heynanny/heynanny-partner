import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Gate } from '@/components/Gate';
import { Screen } from '@/components/Screen';
import { Body, Button, IconButton, Title } from '@/components/ui';
import { errorKey, useAuth } from '@/lib/auth';
import { DEMO } from '@/lib/config';
import { useI18n } from '@/lib/i18n';
import type { StringKey } from '@/lib/strings';
import { colors, fonts, radius, space } from '@/theme';

const RESEND_AFTER = 30;

function VerifyScreen() {
  const { phone = '', length: lengthParam } = useLocalSearchParams<{ phone: string; length?: string }>();
  // 6 digits from MSG91; 4 while the test code (1993) is on. The website says which.
  const LENGTH = lengthParam === '4' ? 4 : 6;
  const { sendCode, verifyCode } = useAuth();
  const { t } = useI18n();
  const [code, setCode] = useState('');
  const [error, setError] = useState<StringKey | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [wait, setWait] = useState(RESEND_AFTER);
  const [notice, setNotice] = useState(false);
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  async function verify(value = code) {
    if (verifying) return;
    if (value.length !== LENGTH) return setError('enterAllDigits');
    setVerifying(true);
    setError(null);
    try {
      await verifyCode(phone, value);
      // The root layout switches to the home screen once signed in.
    } catch (e) {
      setError(errorKey(e));
      setCode('');
      input.current?.focus();
    } finally {
      setVerifying(false);
    }
  }

  async function resend() {
    setError(null);
    setNotice(false);
    try {
      await sendCode(phone, true);
      setWait(RESEND_AFTER);
      setNotice(true);
    } catch (e) {
      setError(errorKey(e));
    }
  }

  const shown = `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`;
  return (
    <Screen keyboard header={<IconButton icon="chevron-back" label={t('back')} onPress={() => router.back()} />}>
      <Title>{t('enterCode')}</Title>
      <Body style={{ color: colors.muted, marginTop: space.sm }}>
        {t('sentTo', { phone: shown })}
        {DEMO ? '  (demo: 1993)' : ''}
      </Body>

      <Pressable onPress={() => input.current?.focus()} style={styles.boxes} accessibilityLabel={t('enterCode')}>
        {Array.from({ length: LENGTH }, (_, i) => {
          const filled = i < code.length;
          const active = i === code.length && !verifying;
          return (
            <View key={i} style={[styles.box, active && styles.boxActive, error && styles.boxError]}>
              <Text style={styles.digit}>{code[i] ?? ''}</Text>
              {!filled && active ? <View style={styles.caret} /> : null}
            </View>
          );
        })}
        <TextInput
          ref={input}
          value={code}
          onChangeText={(v) => {
            const d = v.replace(/\D/g, '').slice(0, LENGTH);
            setCode(d);
            if (error) setError(null);
            if (d.length === LENGTH) verify(d);
          }}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="sms-otp"
          autoFocus
          maxLength={LENGTH}
          caretHidden
          style={styles.hiddenInput}
          accessibilityLabel={t('enterCode')}
        />
      </Pressable>

      {error ? <Text style={styles.error}>{t(error)}</Text> : notice ? <Text style={styles.notice}>{t('newCodeSent')}</Text> : null}

      <Button title={t('verify')} onPress={() => verify()} loading={verifying} style={{ marginTop: space.xl }} />

      <View style={styles.resendRow}>
        {wait > 0 ? (
          <Text style={styles.resendWait}>{t('resendIn', { time: `0:${String(wait).padStart(2, '0')}` })}</Text>
        ) : (
          <Button title={t('resend')} variant="ghost" onPress={resend} />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  boxes: { flexDirection: 'row', gap: space.sm, marginTop: space.xxl },
  box: {
    flex: 1,
    aspectRatio: 0.82,
    maxHeight: 64,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.paper,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxActive: { borderColor: colors.plum },
  boxError: { borderColor: colors.danger },
  digit: { fontFamily: fonts.bold, fontSize: 24, color: colors.ink },
  caret: { position: 'absolute', width: 2, height: 24, backgroundColor: colors.plum },
  hiddenInput: { position: 'absolute', width: '100%', height: '100%', opacity: 0.01, color: 'transparent' },
  error: { fontFamily: fonts.semibold, fontSize: 14, color: colors.danger, marginTop: space.md },
  notice: { fontFamily: fonts.semibold, fontSize: 14, color: colors.success, marginTop: space.md },
  resendRow: { alignItems: 'center', marginTop: space.md, minHeight: 52, justifyContent: 'center' },
  resendWait: { fontFamily: fonts.semibold, fontSize: 14, color: colors.muted },
});

export default function Verify() {
  return (
    <Gate need="out">
      <VerifyScreen />
    </Gate>
  );
}
