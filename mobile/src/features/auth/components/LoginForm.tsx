import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { AtSign } from 'lucide-react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Button } from '@/components/common/Button';
import { PhoneField } from '@/components/forms/PhoneField';
import { SegmentedControl } from '@/components/forms/SegmentedControl';
import { TextField } from '@/components/forms/TextField';
import { DEFAULT_COUNTRY } from '@/constants/countries';
import { getErrorMessage, isAppError } from '@/services/api/errors';
import type { LoginIdentifier } from '@/store/auth.store';
import { fonts, usePalette } from '@/theme';
import { normalizeMobileNumber } from '@/utils/phone';
import { phoneSchema, usernameLoginSchema, type PhoneForm, type UsernameLoginForm } from '@/validation/schemas';

type Method = 'mobile' | 'username';

type Props = {
  initial: LoginIdentifier | null;
  onSubmitPhone: (phone: PhoneForm) => Promise<void>;
  onSubmitUsername: (username: string) => Promise<void>;
};

/** Mobile number or username, then "Continue" to get a one-time code. */
export function LoginForm({ initial, onSubmitPhone, onSubmitUsername }: Props) {
  const palette = usePalette();
  const [method, setMethod] = useState<Method>(initial?.method ?? 'mobile');

  const phoneForm = useForm<PhoneForm>({
    resolver: zodResolver(phoneSchema),
    defaultValues: initial?.method === 'mobile' ? initial.phone : { countryCode: DEFAULT_COUNTRY.code, mobileNumber: '' },
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });
  const usernameForm = useForm<UsernameLoginForm>({
    resolver: zodResolver(usernameLoginSchema),
    defaultValues: { username: initial?.method === 'username' ? initial.username : '' },
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });

  const submitPhone = phoneForm.handleSubmit(async (values) => {
    try {
      await onSubmitPhone(values);
    } catch (error) {
      phoneForm.setError('mobileNumber', { message: getErrorMessage(error) });
    }
  });

  const submitUsername = usernameForm.handleSubmit(async (values) => {
    try {
      await onSubmitUsername(values.username);
    } catch (error) {
      usernameForm.setError('username', {
        message: isAppError(error, 'USER_NOT_FOUND') ? 'We couldn’t find that username. Check it, or continue with your mobile number.' : getErrorMessage(error),
      });
    }
  });

  return (
    <View>
      <SegmentedControl<Method>
        accessibilityLabel="How do you want to log in?"
        value={method}
        onChange={setMethod}
        options={[
          { value: 'mobile', label: 'Mobile number' },
          { value: 'username', label: 'Username' },
        ]}
      />

      {method === 'mobile' ? (
        <Animated.View key="mobile" entering={FadeIn.duration(220)} style={styles.form}>
          <Controller
            control={phoneForm.control}
            name="mobileNumber"
            render={({ field, fieldState }) => (
              <PhoneField
                countryCode={phoneForm.watch('countryCode')}
                mobileNumber={field.value}
                onChangeCountry={(code) => {
                  phoneForm.setValue('countryCode', code);
                  if (phoneForm.formState.isSubmitted) phoneForm.trigger('mobileNumber');
                }}
                onChangeNumber={(text) => field.onChange(normalizeMobileNumber(text, phoneForm.getValues('countryCode')))}
                onBlur={field.onBlur}
                onSubmit={() => submitPhone()}
                error={fieldState.error?.message}
              />
            )}
          />
          <Button label="Continue" onPress={submitPhone} loading={phoneForm.formState.isSubmitting} style={styles.button} testID="login-continue" />
        </Animated.View>
      ) : (
        <Animated.View key="username" entering={FadeIn.duration(220)} style={styles.form}>
          <Controller
            control={usernameForm.control}
            name="username"
            render={({ field, fieldState }) => (
              <TextField
                label="Username"
                value={field.value}
                onChangeText={(text) => field.onChange(text.replace(/\s/g, '').toLowerCase())}
                onBlur={field.onBlur}
                onSubmitEditing={() => submitUsername()}
                placeholder="your.username"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="username"
                textContentType="username"
                returnKeyType="done"
                error={fieldState.error?.message}
                hint="We’ll send the code to the mobile number on your account."
                leading={<AtSign size={18} color={palette.inkMuted} />}
              />
            )}
          />
          <Button label="Continue" onPress={submitUsername} loading={usernameForm.formState.isSubmitting} style={styles.button} testID="login-continue" />
        </Animated.View>
      )}

      <Text style={[styles.note, { color: palette.inkMuted }]}>No passwords. We’ll text you a 6-digit code to confirm it’s you.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { marginTop: 22 },
  button: { marginTop: 22 },
  note: { marginTop: 16, fontFamily: fonts.sans, fontSize: 12.5, lineHeight: 18, textAlign: 'center' },
});
