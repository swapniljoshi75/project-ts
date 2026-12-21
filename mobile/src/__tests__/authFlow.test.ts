import AsyncStorage from '@react-native-async-storage/async-storage';
import { sessionService } from '@/features/auth/services/sessionService';
import { userRepository } from '@/services/repositories';
import { useAuthStore } from '@/store/auth.store';
import { useUserStore } from '@/store/user.store';
import { SECURE_KEYS } from '@/services/storage/secureStorage';
import * as SecureStore from 'expo-secure-store';

const phone = { countryCode: 'IN', mobileNumber: '9876543210' };
const profile = { username: 'swapnil', gender: 'male' as const, dateOfBirth: '1995-06-14' };

/** Simulates closing and reopening the app: in-memory state is gone, storage remains. */
function restartApp() {
  useAuthStore.setState({ status: 'restoring', session: null, challenge: null, lastIdentifier: null });
  useUserStore.setState({ user: null });
}

async function signUp() {
  const auth = useAuthStore.getState();
  await auth.requestOtpForPhone(phone);
  expect(await useAuthStore.getState().verifyOtp('123456')).toBe('onboarding');
  await useAuthStore.getState().completeOnboarding(profile);
}

async function logInWith(code = '123456') {
  await useAuthStore.getState().requestOtpForPhone(phone);
  return useAuthStore.getState().verifyOtp(code);
}

beforeAll(async () => {
  await AsyncStorage.clear();
});

describe('authentication flow', () => {
  it('a new user verifies the OTP, completes onboarding and is signed in', async () => {
    await signUp();
    const state = useAuthStore.getState();
    expect(state.status).toBe('signedIn');
    expect(state.session?.userId).toEqual(expect.any(String));
    expect(useUserStore.getState().user).toMatchObject({ username: 'swapnil', isProfileCompleted: true });
    // The session is in the secure store, never in AsyncStorage.
    expect(await SecureStore.getItemAsync(SECURE_KEYS.session)).toContain(state.session!.accessToken);
    const plain = await AsyncStorage.multiGet(await AsyncStorage.getAllKeys());
    expect(JSON.stringify(plain)).not.toContain(state.session!.accessToken);
    expect(JSON.stringify(plain)).not.toContain('123456');
  });

  it('restores the session after an app restart', async () => {
    restartApp();
    await useAuthStore.getState().restoreSession();
    expect(useAuthStore.getState().status).toBe('signedIn');
    expect(useUserStore.getState().user?.username).toBe('swapnil');
  });

  it('logging out clears the session but keeps the user', async () => {
    await useAuthStore.getState().signOut();
    expect(useAuthStore.getState().status).toBe('signedOut');
    expect(useUserStore.getState().user).toBeNull();
    expect(await sessionService.restore()).toBeNull();
    expect(await userRepository.findByUsername('swapnil')).not.toBeNull();

    restartApp();
    await useAuthStore.getState().restoreSession();
    expect(useAuthStore.getState().status).toBe('signedOut');
  });

  it('an existing user logs in again without onboarding or a duplicate record', async () => {
    expect(await logInWith()).toBe('signedIn');
    expect(useUserStore.getState().user?.username).toBe('swapnil');
    await useAuthStore.getState().signOut();

    // And by username.
    await useAuthStore.getState().requestOtpForUsername('swapnil');
    expect(await useAuthStore.getState().verifyOtp('123456')).toBe('signedIn');
    expect(await userRepository.findByPhone(phone)).toMatchObject({ username: 'swapnil' });
  });

  it('a wrong OTP does not sign anyone in', async () => {
    await useAuthStore.getState().signOut();
    await expect(logInWith('654321')).rejects.toMatchObject({ code: 'INVALID_OTP' });
    expect(useAuthStore.getState().status).toBe('signedOut');
  });

  it('an expired saved session is discarded on restore', async () => {
    await logInWith();
    const session = useAuthStore.getState().session!;
    await sessionService.save({ ...session, expiresAt: new Date(Date.now() - 1000).toISOString() });
    restartApp();
    await useAuthStore.getState().restoreSession();
    expect(useAuthStore.getState().status).toBe('signedOut');
  });

  it('a verified user who has not finished onboarding resumes onboarding after a restart', async () => {
    await useAuthStore.getState().requestOtpForPhone({ countryCode: 'IN', mobileNumber: '9123456780' });
    expect(await useAuthStore.getState().verifyOtp('123456')).toBe('onboarding');
    restartApp();
    await useAuthStore.getState().restoreSession();
    expect(useAuthStore.getState().status).toBe('onboarding');
    await expect(useAuthStore.getState().completeOnboarding(profile)).rejects.toMatchObject({ code: 'USERNAME_TAKEN' });
  });
});
