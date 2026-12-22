import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState } from 'react';
import { Controller, useForm, type Resolver } from 'react-hook-form';
import { Platform, StyleSheet, View, type TextInputInstance } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Button } from '@/components/common/Button';
import { FieldMessage } from '@/components/forms/FieldMessage';
import { TextField } from '@/components/forms/TextField';
import { NAME_MAX } from '@/constants/app';
import { DateOfBirthField } from '@/features/onboarding/components/DateOfBirthField';
import { GenderSelector } from '@/features/onboarding/components/GenderSelector';
import { UsernameField } from '@/features/onboarding/components/UsernameField';
import { useUsernameAvailability } from '@/features/onboarding/hooks/useUsernameAvailability';
import { getErrorMessage, isAppError } from '@/services/api/errors';
import type { Gender, ProfileInput } from '@/types/user';
import { detailsSchema, profileSchema, type ProfileFormOutput, type ProfileFormValues } from '@/validation/schemas';

type Props = {
  initial: ProfileFormValues;
  /** With the username field (edit profile), or only name, date of birth and gender (sign-up step 1). */
  withUsername: boolean;
  /** The person's username now (editing), so keeping it counts as fine. */
  currentUsername?: string | null;
  submitLabel: string;
  onSubmit: (values: ProfileInput) => Promise<void>;
};

const FIELDS = ['username', 'firstName', 'lastName', 'dateOfBirth', 'gender'] as const;

/**
 * The profile form: first and last name, date of birth and gender, plus the
 * username (checked live) when editing the profile.
 */
export function ProfileForm({ initial, withUsername, currentUsername, submitLabel, onSubmit }: Props) {
  const [formError, setFormError] = useState<string | null>(null);
  const firstNameRef = useRef<TextInputInstance>(null);
  const lastNameRef = useRef<TextInputInstance>(null);
  const { control, handleSubmit, watch, setError, formState } = useForm<ProfileFormValues, unknown, ProfileFormOutput>({
    // The form allows an unset gender while editing; the schema rejects it on submit.
    resolver: zodResolver(withUsername ? profileSchema : detailsSchema) as unknown as Resolver<
      ProfileFormValues,
      unknown,
      ProfileFormOutput
    >,
    defaultValues: initial,
    mode: 'onTouched',
  });
  const availability = useUsernameAvailability(withUsername ? watch('username') : '', currentUsername);
  const usernameBlocked = withUsername && (availability.status === 'taken' || availability.status === 'checking');

  const submit = handleSubmit(async (values) => {
    setFormError(null);
    if (withUsername && availability.status === 'taken') return;
    try {
      await onSubmit(values);
    } catch (error) {
      if (isAppError(error)) {
        let placed = false;
        for (const field of FIELDS) {
          const message = error.fields[field] ?? (field === 'username' && error.code === 'USERNAME_TAKEN' ? error.message : undefined);
          if (message) {
            setError(field, { message });
            placed = true;
          }
        }
        if (placed) return;
      }
      setFormError(getErrorMessage(error));
    }
  });

  // No entrance animation on Android: layout animations around a TextInput make it
  // lose focus there (the keyboard opens and closes straight away).
  const step = (index: number) => (Platform.OS === 'android' ? undefined : FadeInDown.delay(60 * index).duration(380));

  return (
    <View style={styles.form}>
      {withUsername ? (
        <Animated.View entering={step(0)}>
          <Controller
            control={control}
            name="username"
            render={({ field, fieldState }) => (
              <UsernameField
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                onSubmit={() => firstNameRef.current?.focus()}
                availability={availability}
                error={fieldState.error?.message}
              />
            )}
          />
        </Animated.View>
      ) : null}

      <Animated.View entering={step(1)} style={styles.row}>
        <View style={styles.half}>
          <Controller
            control={control}
            name="firstName"
            render={({ field, fieldState }) => (
              <TextField
                ref={firstNameRef}
                label="First name"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                onSubmitEditing={() => lastNameRef.current?.focus()}
                autoCapitalize="words"
                autoComplete="given-name"
                textContentType="givenName"
                returnKeyType="next"
                maxLength={NAME_MAX}
                error={fieldState.error?.message}
                testID="first-name-input"
              />
            )}
          />
        </View>
        <View style={styles.half}>
          <Controller
            control={control}
            name="lastName"
            render={({ field, fieldState }) => (
              <TextField
                ref={lastNameRef}
                label="Last name"
                value={field.value}
                onChangeText={field.onChange}
                onBlur={field.onBlur}
                autoCapitalize="words"
                autoComplete="family-name"
                textContentType="familyName"
                returnKeyType="done"
                maxLength={NAME_MAX}
                error={fieldState.error?.message}
                testID="last-name-input"
              />
            )}
          />
        </View>
      </Animated.View>

      <Animated.View entering={step(2)}>
        <Controller
          control={control}
          name="dateOfBirth"
          render={({ field, fieldState }) => (
            <DateOfBirthField value={field.value} onChange={field.onChange} error={fieldState.error?.message} />
          )}
        />
      </Animated.View>

      <Animated.View entering={step(3)}>
        <Controller
          control={control}
          name="gender"
          render={({ field, fieldState }) => (
            <GenderSelector value={field.value as Gender | null} onChange={field.onChange} error={fieldState.error?.message} />
          )}
        />
      </Animated.View>

      <Animated.View entering={step(4)} style={styles.actions}>
        {formError ? <FieldMessage error={formError} /> : null}
        <Button label={submitLabel} onPress={submit} loading={formState.isSubmitting} disabled={usernameBlocked} testID="profile-submit" />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Fills the screen, so the button sits at the bottom of the page.
  form: { flexGrow: 1, gap: 22 },
  row: { flexDirection: 'row', gap: 12 },
  half: { flex: 1 },
  actions: { gap: 12, marginTop: 'auto', paddingTop: 12 },
});
