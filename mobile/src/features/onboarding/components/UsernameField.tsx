import { ActivityIndicator, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import { AtSign, CircleAlert, CircleCheck } from 'lucide-react-native';
import { TextField } from '@/components/forms/TextField';
import { USERNAME_MAX } from '@/constants/app';
import { brand, usePalette } from '@/theme';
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
    </View>
  );
}
