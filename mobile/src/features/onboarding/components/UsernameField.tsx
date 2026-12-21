import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, ZoomIn } from 'react-native-reanimated';
import { AtSign, CircleAlert, CircleCheck } from 'lucide-react-native';
import { TextField } from '@/components/forms/TextField';
import { USERNAME_MAX } from '@/constants/app';
import { brand, fonts, usePalette } from '@/theme';
import { USERNAME_RULES } from '@/validation/schemas';
import type { Availability } from '../hooks/useUsernameAvailability';

type Props = {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  onSubmit?: () => void;
  availability: Availability;
  /** A server-side error (e.g. taken at submit time), shown over the live state. */
  error?: string | null;
  autoFocus?: boolean;
};

/** Instagram-style username input with live rules and availability. */
export function UsernameField({ value, onChange, onBlur, onSubmit, availability, error, autoFocus }: Props) {
  const palette = usePalette();

  const trailing =
    availability.status === 'checking' ? (
      <ActivityIndicator size="small" color={palette.inkMuted} />
    ) : availability.status === 'available' || availability.status === 'unchanged' ? (
      <Animated.View entering={ZoomIn.springify()}>
        <CircleCheck size={22} color={brand.success} strokeWidth={2.2} />
      </Animated.View>
    ) : availability.status === 'taken' || availability.status === 'invalid' ? (
      <Animated.View entering={ZoomIn.springify()}>
        <CircleAlert size={22} color={brand.danger} strokeWidth={2.2} />
      </Animated.View>
    ) : null;

  const message =
    error ??
    (availability.status === 'invalid'
      ? availability.message
      : availability.status === 'taken'
        ? `@${value} is already taken.`
        : availability.status === 'error'
          ? 'We couldn’t check that username. Try again in a moment.'
          : null);

  const success =
    availability.status === 'available' ? `@${value} is available.` : availability.status === 'unchanged' ? 'This is your current username.' : null;

  return (
    <View>
      <TextField
        label="Username"
        value={value}
        // No spaces, always lower case, just like Instagram.
        onChangeText={(text) => onChange(text.replace(/\s/g, '').toLowerCase())}
        onBlur={onBlur}
        onSubmitEditing={onSubmit}
        placeholder="your.username"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username-new"
        textContentType="username"
        returnKeyType="next"
        maxLength={USERNAME_MAX + 5}
        autoFocus={autoFocus}
        leading={<AtSign size={18} color={palette.inkMuted} />}
        trailing={trailing}
        error={message}
        success={success}
        hint={USERNAME_RULES}
        testID="username-input"
      />
      {availability.status === 'taken' && availability.suggestions.length > 0 && !error ? (
        <Animated.View entering={FadeIn.duration(200)} style={styles.suggestions}>
          <Text style={[styles.suggestLabel, { color: palette.inkMuted }]}>Try:</Text>
          {availability.suggestions.map((name) => (
            <Pressable
              key={name}
              onPress={() => onChange(name)}
              accessibilityRole="button"
              accessibilityLabel={`Use ${name}`}
              style={({ pressed }) => [styles.chip, { backgroundColor: palette.cream, borderColor: palette.divider }, pressed && { opacity: 0.7 }]}
            >
              <Text style={[styles.chipText, { color: palette.ink }]}>@{name}</Text>
            </Pressable>
          ))}
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  suggestions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 10, paddingHorizontal: 4 },
  suggestLabel: { fontFamily: fonts.sans, fontSize: 13 },
  chip: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 12, minHeight: 34, justifyContent: 'center' },
  chipText: { fontFamily: fonts.sansMedium, fontSize: 13.5 },
});
