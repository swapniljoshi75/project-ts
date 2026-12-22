import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { ChevronLeft } from 'lucide-react-native';
import { Button } from '@/components/common/Button';
import { FieldMessage } from '@/components/forms/FieldMessage';
import { Screen } from '@/components/layout/Screen';
import { IconButton } from '@/components/common/IconButton';
import { UsernameField } from '@/features/onboarding/components/UsernameField';
import { useUsernameAvailability } from '@/features/onboarding/hooks/useUsernameAvailability';
import { profileApi } from '@/features/profile/services/profileApi';
import { getErrorMessage, isAppError } from '@/services/api/errors';
import { useAuthStore } from '@/store/auth.store';
import { toast } from '@/store/toast.store';
import { fonts, usePalette } from '@/theme';
import { normalizeUsername } from '@/utils/username';
import { validateUsername } from '@/validation/schemas';

/**
 * Sign-up step 2: the username. Suggestions come from the person's name (only
 * ones still free); the first is filled in, and any can be picked or edited.
 */
export default function ChooseUsernameScreen() {
  const palette = usePalette();
  const token = useAuthStore((state) => state.token);
  const saveUsername = useAuthStore((state) => state.saveUsername);
  const editDetails = useAuthStore((state) => state.editDetails);
  const [username, setUsername] = useState('');
  const [suggestions, setSuggestions] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const availability = useUsernameAvailability(username);
  // When what they typed is taken, suggest variations on it instead.
  const [takenIdeas, setTakenIdeas] = useState<{ for: string; list: string[] } | null>(null);
  const typed = normalizeUsername(username);
  const showTaken = availability.status === 'taken' && takenIdeas?.for === typed && takenIdeas.list.length > 0;
  const shown = showTaken ? takenIdeas!.list : suggestions;

  useEffect(() => {
    if (!token || availability.status !== 'taken' || suggestions?.includes(typed)) return;
    let cancelled = false;
    profileApi
      .usernameSuggestions(token, typed)
      .then((list) => !cancelled && setTakenIdeas({ for: typed, list }))
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [token, availability.status, typed, suggestions]);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    profileApi
      .usernameSuggestions(token)
      .then((list) => {
        if (cancelled) return;
        setSuggestions(list);
        setUsername((current) => current || list[0] || '');
      })
      .catch(() => !cancelled && setSuggestions([]));
    return () => {
      cancelled = true;
    };
  }, [token]);

  const ready = availability.status === 'available' && !saving;

  const submit = async () => {
    const name = normalizeUsername(username);
    const problem = validateUsername(name);
    if (problem) return setError(problem);
    setError(null);
    setSaving(true);
    try {
      await saveUsername(name);
      toast.success(`Welcome to touchstack, @${name}.`);
    } catch (failure) {
      setError(isAppError(failure, 'USERNAME_TAKEN') ? 'That username was just taken. Try another.' : getErrorMessage(failure));
      setSaving(false);
    }
  };

  return (
    <Screen
      footer={<Button label="Continue" onPress={submit} loading={saving} disabled={!ready} testID="username-submit" />}
    >
      <Animated.View entering={FadeInDown.duration(450)} style={styles.intro}>
        <View style={styles.titleRow}>
          <IconButton icon={ChevronLeft} onPress={editDetails} accessibilityLabel="Back to your details" />
          <Text style={[styles.title, { color: palette.ink }]} accessibilityRole="header">
            Pick a username
          </Text>
        </View>
        <Text style={[styles.body, { color: palette.inkSoft }]}>This is how friends find you. You can change it later.</Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(80).duration(450)}>
        <UsernameField
          value={username}
          onChange={(value) => (setError(null), setUsername(value))}
          onSubmit={submit}
          availability={availability}
          error={error}
        />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(160).duration(450)} style={styles.suggestions}>
        <Text style={[styles.suggestLabel, { color: palette.inkMuted }]}>
          {showTaken ? `@${typed} is taken. Try one of these` : 'Suggestions'}
        </Text>
        {shown === null ? (
          <ActivityIndicator color={palette.inkMuted} style={styles.loading} />
        ) : shown.length === 0 ? (
          <FieldMessage hint="No suggestions right now. Type your own." />
        ) : (
          <View style={styles.chips}>
            {shown.map((name) => {
              const selected = normalizeUsername(username) === name;
              return (
                <Animated.View key={name} entering={FadeIn.duration(200)}>
                  <Pressable
                    onPress={() => (setError(null), setUsername(name))}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    accessibilityLabel={`Use ${name}`}
                    style={({ pressed }) => [
                      styles.chip,
                      {
                        backgroundColor: selected ? palette.ink : palette.cream,
                        borderColor: selected ? palette.ink : palette.divider,
                      },
                      pressed && { opacity: 0.75 },
                    ]}
                    testID={`suggestion-${name}`}
                  >
                    <Text style={[styles.chipText, { color: selected ? '#fff' : palette.ink }]}>@{name}</Text>
                  </Pressable>
                </Animated.View>
              );
            })}
          </View>
        )}
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: { marginTop: 16, marginBottom: 28 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginLeft: -4 },
  title: {
    fontFamily: fonts.serif,
    fontSize: 32,
    lineHeight: 38,
    marginTop: 6,
  },
  body: { fontFamily: fonts.sans, fontSize: 15, lineHeight: 22, marginTop: 8 },
  suggestions: { marginTop: 26 },
  suggestLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    marginBottom: 12,
    marginLeft: 4,
  },
  loading: { alignSelf: 'flex-start', marginLeft: 8 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 16,
    minHeight: 40,
    justifyContent: 'center',
  },
  chipText: { fontFamily: fonts.sansMedium, fontSize: 14.5 },
});
