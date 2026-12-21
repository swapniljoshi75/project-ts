import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { Redirect, useRouter } from 'expo-router';
import { Sparkles } from 'lucide-react-native';
import { Button } from '@/components/common/Button';
import { FieldMessage } from '@/components/forms/FieldMessage';
import { Screen } from '@/components/layout/Screen';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AuthCard } from '@/features/auth/components/AuthCard';
import { ProfileDetails } from '@/features/profile/components/ProfileDetails';
import { getErrorMessage, isAppError } from '@/services/api/errors';
import { useAuthStore } from '@/store/auth.store';
import { useOnboardingStore } from '@/store/onboarding.store';
import { toast } from '@/store/toast.store';
import { fonts, usePalette } from '@/theme';
import { GENDER_LABELS } from '@/types/user';
import { formatDisplayDate } from '@/utils/date';
import { formatPhone } from '@/utils/phone';

/** Screen 7: check everything, then create the profile. */
export default function ConfirmationScreen() {
  const router = useRouter();
  const palette = usePalette();
  const draft = useOnboardingStore((state) => state.draft);
  const session = useAuthStore((state) => state.session);
  const completeOnboarding = useAuthStore((state) => state.completeOnboarding);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Arrived here without the earlier steps (e.g. after a restart): go back to the start.
  if (!draft.username) return <Redirect href="/username" />;
  if (!draft.gender || !draft.dateOfBirth) return <Redirect href="/personal-info" />;
  const { username, gender, dateOfBirth } = draft;

  const complete = async () => {
    setSaving(true);
    setError(null);
    try {
      await completeOnboarding({ username, gender, dateOfBirth });
      toast.success(`Welcome to touchstack, @${username}!`);
      // The navigation guards now open the main app.
    } catch (err) {
      setSaving(false);
      if (isAppError(err, 'USERNAME_TAKEN')) {
        setError('Someone just took that username. Please choose another.');
        return;
      }
      setError(getErrorMessage(err));
    }
  };

  return (
    <Screen
      header={<ScreenHeader onBack={() => router.back()} step={3} steps={3} />}
      footer={<Button label="Complete profile" icon={Sparkles} onPress={complete} loading={saving} testID="complete-profile" />}
    >
      <AuthCard overline="Almost there" title="Does this look right?" subtitle="You can change these later from your profile.">
        <ProfileDetails
          rows={[
            { key: 'username', label: 'Username', value: `@${username}`, onEdit: () => router.push({ pathname: '/username', params: { edit: '1' } }) },
            { key: 'mobile', label: 'Mobile number', value: session ? formatPhone(session.phone) : '—' },
            { key: 'gender', label: 'Gender', value: GENDER_LABELS[gender], onEdit: () => router.push({ pathname: '/personal-info', params: { edit: '1' } }) },
            {
              key: 'dateOfBirth',
              label: 'Date of birth',
              value: formatDisplayDate(dateOfBirth),
              onEdit: () => router.push({ pathname: '/personal-info', params: { edit: '1' } }),
            },
          ]}
        />
        <FieldMessage error={error} />
        <Text style={[styles.note, { color: palette.inkMuted }]}>Your mobile number is verified and can’t be changed here.</Text>
      </AuthCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  note: { fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18, textAlign: 'center', marginTop: 14 },
});
