import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '@/components/common/Button';
import { Screen } from '@/components/layout/Screen';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AuthCard } from '@/features/auth/components/AuthCard';
import { UsernameField } from '@/features/onboarding/components/UsernameField';
import { useUsernameAvailability } from '@/features/onboarding/hooks/useUsernameAvailability';
import { useAuthStore } from '@/store/auth.store';
import { useOnboardingStore } from '@/store/onboarding.store';
import { fonts, usePalette } from '@/theme';
import { normalizeUsername } from '@/utils/username';
import { validateUsername } from '@/validation/schemas';

/** Screen 5: choose a unique username. */
export default function UsernameScreen() {
  const router = useRouter();
  const palette = usePalette();
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const draft = useOnboardingStore((state) => state.draft);
  const updateDraft = useOnboardingStore((state) => state.update);
  const signOut = useAuthStore((state) => state.signOut);
  const [username, setUsername] = useState(draft.username);
  const [submitted, setSubmitted] = useState(false);
  const availability = useUsernameAvailability(username);
  const editing = edit === '1';

  const canContinue = availability.status === 'available';
  const submitError = submitted && !username ? validateUsername('') : null;

  const next = () => {
    setSubmitted(true);
    if (!canContinue) return;
    updateDraft({ username: normalizeUsername(username) });
    if (editing) router.back();
    else router.push('/personal-info');
  };

  return (
    <Screen
      header={<ScreenHeader onBack={editing ? () => router.back() : undefined} step={1} steps={3} />}
      footer={
        <Button
          label={editing ? 'Save username' : 'Continue'}
          onPress={next}
          disabled={!canContinue}
          loading={availability.status === 'checking' && submitted}
          testID="username-continue"
        />
      }
    >
      <AuthCard overline="Your profile" title="Pick a username" subtitle="It’s how friends will find your wall, and you can use it to log in.">
        <UsernameField value={username} onChange={setUsername} onSubmit={next} availability={availability} error={submitError} autoFocus />
      </AuthCard>
      {!editing && (
        <Pressable onPress={signOut} accessibilityRole="button" hitSlop={8} style={styles.notYou}>
          <Text style={[styles.notYouText, { color: palette.inkSoft }]}>Not your number? Start over</Text>
        </Pressable>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  notYou: { alignSelf: 'center', marginTop: 18, minHeight: 44, justifyContent: 'center' },
  notYouText: { fontFamily: fonts.sansMedium, fontSize: 13.5 },
});
