import { useRouter } from 'expo-router';
import { LandingScene } from '@/features/landing/components/LandingScene';

/** Screen 2: the landing page (the web landing page, rebuilt natively). */
export default function LandingScreen() {
  const router = useRouter();
  return <LandingScene onGetStarted={() => router.push('/login')} onLogin={() => router.push({ pathname: '/login', params: { mode: 'returning' } })} />;
}
