import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Pencil } from 'lucide-react-native';
import { Button } from '@/components/common/Button';
import { FieldMessage } from '@/components/forms/FieldMessage';
import { OtpInput, type OtpInputHandle } from '@/components/forms/OtpInput';
import { PinnedPhotos } from '@/components/layout/PinnedPhotos';
import { Screen } from '@/components/layout/Screen';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { env } from '@/config/env';
import { OTP_LENGTH } from '@/constants/app';
import { AuthCard } from '@/features/auth/components/AuthCard';
import { formatCountdown, useCountdown } from '@/hooks/useCountdown';
import { getErrorMessage, isAppError } from '@/services/api/errors';
import { useAuthStore } from '@/store/auth.store';
import { toast } from '@/store/toast.store';
import { brand, fonts, usePalette } from '@/theme';
import { wait } from '@/utils/wait';
import { validateOtp } from '@/validation/schemas';

/** Screen 4: enter the six-digit code. */
export default function OtpScreen() {
  const router = useRouter();
  const palette = usePalette();
  const challenge = useAuthStore((state) => state.challenge);
  const verifyOtp = useAuthStore((state) => state.verifyOtp);
  const resendOtp = useAuthStore((state) => state.resendOtp);
  const otpRef = useRef<OtpInputHandle>(null);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [resending, setResending] = useState(false);
  const secondsLeft = useCountdown(challenge?.resendAvailableAt);

  // Opened without a pending code (e.g. after an app restart): start again.
  if (!challenge && !verified) return <Redirect href="/login" />;

  const editNumber = () => (router.canGoBack() ? router.back() : router.replace('/login'));

  const verify = async (value = code) => {
    if (verifying || verified) return;
    const invalid = validateOtp(value);
    if (invalid) {
      setError(invalid);
      otpRef.current?.shake();
      return;
    }
    setError(null);
    setVerifying(true);
    try {
      await verifyOtp(value, {
        beforeCommit: async () => {
          setVerified(true);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
          await wait(650);
        },
      });
      // The navigation guards take it from here (main app, or onboarding for a new profile).
    } catch (err) {
      setVerifying(false);
      setError(getErrorMessage(err));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
      otpRef.current?.shake();
      if (isAppError(err, 'INVALID_OTP')) setCode('');
    }
  };

  const resend = async () => {
    setResending(true);
    try {
      await resendOtp();
      setCode('');
      setError(null);
      toast.success('We’ve sent you a new code.');
      otpRef.current?.focus();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  return (
    <Screen header={<ScreenHeader onBack={editNumber} />} backdrop={<PinnedPhotos top={44} opacity={0.85} />}>
      <View style={{ height: 120 }} />
      <AuthCard
        overline="Verify it’s you"
        title="Enter your code"
        subtitle={
          <>
            We sent a {OTP_LENGTH}-digit code to{'\n'}
            <Text style={[styles.phone, { color: palette.ink }]}>{challenge?.maskedPhone}</Text>
          </>
        }
      >
        <Pressable onPress={editNumber} accessibilityRole="button" hitSlop={8} style={styles.edit}>
          <Pencil size={14} color={brand.accent} strokeWidth={2.2} />
          <Text style={styles.editText}>{challenge?.method === 'username' ? 'Use a different username' : 'Edit mobile number'}</Text>
        </Pressable>

        <OtpInput
          ref={otpRef}
          value={code}
          onChange={(next) => {
            setCode(next);
            if (error) setError(null);
          }}
          onComplete={verify}
          error={!!error}
          success={verified}
          disabled={verifying}
          autoFocus
        />
        <FieldMessage error={error} success={verified ? 'Verified! Opening your wall…' : null} />

        <Button
          label={verified ? 'Verified' : 'Verify'}
          onPress={() => verify()}
          loading={verifying && !verified}
          disabled={code.length < OTP_LENGTH || verified}
          style={styles.verify}
          testID="otp-verify"
        />

        <View style={styles.resendRow}>
          {secondsLeft > 0 ? (
            <Text style={[styles.resendText, { color: palette.inkMuted }]} accessibilityLiveRegion="polite">
              Didn’t get it? Resend in {formatCountdown(secondsLeft)}
            </Text>
          ) : (
            <Button label={resending ? 'Sending…' : 'Resend code'} variant="ghost" onPress={resend} disabled={resending || verifying} fullWidth={false} />
          )}
        </View>

        {env.apiMode === 'mock' && (
          <View style={[styles.devNote, { backgroundColor: palette.cream, borderColor: palette.divider }]}>
            <Text style={[styles.devText, { color: palette.inkSoft }]}>
              Development build: no SMS is sent. Use code <Text style={styles.devCode}>123456</Text>.
            </Text>
          </View>
        )}
      </AuthCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  phone: { fontFamily: fonts.sansSemiBold, letterSpacing: 0.5 },
  edit: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: -10, marginBottom: 22, minHeight: 32 },
  editText: { fontFamily: fonts.sansSemiBold, fontSize: 13.5, color: brand.accent },
  verify: { marginTop: 22 },
  resendRow: { marginTop: 10, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  resendText: { fontFamily: fonts.sans, fontSize: 13.5 },
  devNote: { marginTop: 14, borderRadius: 12, borderWidth: 1, borderStyle: 'dashed', paddingVertical: 10, paddingHorizontal: 12 },
  devText: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18, textAlign: 'center' },
  devCode: { fontFamily: fonts.sansBold, letterSpacing: 1.5 },
});
