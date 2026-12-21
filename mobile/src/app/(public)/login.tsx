import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Screen } from '@/components/layout/Screen';
import { ScreenHeader } from '@/components/layout/ScreenHeader';
import { PinnedPhotos } from '@/components/layout/PinnedPhotos';
import { AuthCard } from '@/features/auth/components/AuthCard';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { useAuthStore } from '@/store/auth.store';

/** Screen 3: log in or sign up with a mobile number or a username. */
export default function LoginScreen() {
  const router = useRouter();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const lastIdentifier = useAuthStore((state) => state.lastIdentifier);
  const requestOtpForPhone = useAuthStore((state) => state.requestOtpForPhone);
  const requestOtpForUsername = useAuthStore((state) => state.requestOtpForUsername);
  const returning = mode === 'returning';

  const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <Screen header={<ScreenHeader onBack={goBack} />} backdrop={<PinnedPhotos top={44} opacity={0.85} />}>
      <View style={{ height: 120 }} />
      <AuthCard
        overline={returning ? 'Welcome back' : 'Let’s begin'}
        title={returning ? 'Log in to your wall' : 'Start your wall'}
        subtitle={returning ? 'Use your mobile number or username.' : 'Sign up or log in with your mobile number.'}
      >
        <LoginForm
          initial={lastIdentifier}
          onSubmitPhone={async (phone) => {
            await requestOtpForPhone(phone);
            router.push('/otp');
          }}
          onSubmitUsername={async (username) => {
            await requestOtpForUsername(username);
            router.push('/otp');
          }}
        />
      </AuthCard>
    </Screen>
  );
}
