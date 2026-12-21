import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/common/Button';
import { Screen } from '@/components/layout/Screen';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { AuthCard } from '@/features/auth/components/AuthCard';
import { DateOfBirthField } from '@/features/onboarding/components/DateOfBirthField';
import { GenderSelector } from '@/features/onboarding/components/GenderSelector';
import { useOnboardingStore } from '@/store/onboarding.store';
import { personalInfoSchema, type PersonalInfoForm } from '@/validation/schemas';

/** Screen 6: gender and date of birth. */
export default function PersonalInfoScreen() {
  const router = useRouter();
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const draft = useOnboardingStore((state) => state.draft);
  const updateDraft = useOnboardingStore((state) => state.update);
  const editing = edit === '1';

  const { control, handleSubmit } = useForm<PersonalInfoForm>({
    resolver: zodResolver(personalInfoSchema),
    // A missing gender fails validation with "Choose an option."
    defaultValues: { gender: draft.gender ?? (undefined as unknown as PersonalInfoForm['gender']), dateOfBirth: draft.dateOfBirth },
    mode: 'onSubmit',
    reValidateMode: 'onChange',
  });

  const next = handleSubmit((values) => {
    updateDraft({ gender: values.gender, dateOfBirth: values.dateOfBirth });
    if (editing) router.back();
    else router.push('/confirmation');
  });

  return (
    <Screen
      header={<ScreenHeader onBack={() => router.back()} step={2} steps={3} />}
      footer={<Button label={editing ? 'Save' : 'Continue'} onPress={next} testID="personal-continue" />}
    >
      <AuthCard overline="Nice to meet you" title="A little about you" subtitle={`Just two more things, @${draft.username}. They stay private.`}>
        <Controller
          control={control}
          name="gender"
          render={({ field, fieldState }) => <GenderSelector value={field.value} onChange={field.onChange} error={fieldState.error?.message} />}
        />
        <View style={{ height: 22 }} />
        <Controller
          control={control}
          name="dateOfBirth"
          render={({ field, fieldState }) => <DateOfBirthField value={field.value} onChange={field.onChange} error={fieldState.error?.message} />}
        />
      </AuthCard>
    </Screen>
  );
}
