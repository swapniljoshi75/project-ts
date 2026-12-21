import { StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { FieldMessage } from '@/components/forms/FieldMessage';
import { Screen } from '@/components/layout/Screen';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { DateOfBirthField } from '@/features/onboarding/components/DateOfBirthField';
import { GenderSelector } from '@/features/onboarding/components/GenderSelector';
import { UsernameField } from '@/features/onboarding/components/UsernameField';
import { useUsernameAvailability } from '@/features/onboarding/hooks/useUsernameAvailability';
import { Avatar } from '@/features/profile/components/Avatar';
import { getErrorMessage, isAppError } from '@/services/api/errors';
import { toast } from '@/store/toast.store';
import { useUserStore } from '@/store/user.store';
import { fonts, usePalette } from '@/theme';
import { normalizeUsername } from '@/utils/username';
import { profileUpdateSchema, type ProfileUpdateForm } from '@/validation/schemas';

/** Edit profile: username, gender, date of birth (photo coming later). */
export default function EditProfileScreen() {
  const router = useRouter();
  const palette = usePalette();
  const user = useUserStore((state) => state.user);
  const updateProfile = useUserStore((state) => state.updateProfile);

  const { control, handleSubmit, watch, setError, formState } = useForm<ProfileUpdateForm>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: { username: user?.username ?? '', gender: user?.gender, dateOfBirth: user?.dateOfBirth ?? '' },
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });
  const username = watch('username');
  const availability = useUsernameAvailability(username, { current: user?.username, excludeUserId: user?.id });

  if (!user) return null;

  const close = () => (router.canGoBack() ? router.back() : router.replace('/profile'));
  const usernameBlocked = availability.status === 'taken' || availability.status === 'invalid' || availability.status === 'checking';

  const save = handleSubmit(async (values) => {
    if (usernameBlocked) return;
    const changes = {
      ...(normalizeUsername(values.username) !== user.username ? { username: values.username } : {}),
      ...(values.gender !== user.gender ? { gender: values.gender } : {}),
      ...(values.dateOfBirth !== user.dateOfBirth ? { dateOfBirth: values.dateOfBirth } : {}),
    };
    if (Object.keys(changes).length === 0) {
      close();
      return;
    }
    try {
      await updateProfile(changes);
      toast.success('Your profile is updated.');
      close();
    } catch (error) {
      if (isAppError(error, 'USERNAME_TAKEN')) setError('username', { message: 'That username was just taken. Try another.' });
      else setError('root', { message: getErrorMessage(error) });
    }
  });

  return (
    <Screen
      header={<ScreenHeader onBack={close} title="Edit profile" />}
      footer={<Button label="Save changes" onPress={save} loading={formState.isSubmitting} disabled={usernameBlocked} testID="save-profile" />}
    >
      <Card>
        <View style={styles.photo}>
          <Avatar username={username || user.username} size={76} showCamera />
          <Text style={[styles.photoNote, { color: palette.inkMuted }]}>Profile photos are coming soon.</Text>
        </View>
        <Controller
          control={control}
          name="username"
          render={({ field, fieldState }) => (
            <UsernameField value={field.value} onChange={field.onChange} onBlur={field.onBlur} availability={availability} error={fieldState.error?.message} />
          )}
        />
        <View style={styles.gap} />
        <Controller
          control={control}
          name="gender"
          render={({ field, fieldState }) => <GenderSelector value={field.value} onChange={field.onChange} error={fieldState.error?.message} />}
        />
        <View style={styles.gap} />
        <Controller
          control={control}
          name="dateOfBirth"
          render={({ field, fieldState }) => <DateOfBirthField value={field.value} onChange={field.onChange} error={fieldState.error?.message} />}
        />
        <FieldMessage error={formState.errors.root?.message} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  photo: { alignItems: 'center', marginBottom: 24, gap: 14 },
  photoNote: { fontFamily: fonts.sans, fontSize: 12.5 },
  gap: { height: 22 },
});
