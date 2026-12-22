import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * Sensitive values (session tokens). On iOS and Android they go to the
 * Keychain / Keystore through expo-secure-store.
 *
 * The web build has no secure store; it falls back to AsyncStorage
 * (localStorage) so the app can be previewed in a browser. The web build is
 * for development only.
 */
const isWeb = Platform.OS === 'web';
const WEB_PREFIX = 'touchstack:secure:';

export const secureStorage = {
  async get(key: string): Promise<string | null> {
    if (isWeb) return AsyncStorage.getItem(WEB_PREFIX + key);
    return SecureStore.getItemAsync(key);
  },
  async set(key: string, value: string): Promise<void> {
    if (isWeb) return AsyncStorage.setItem(WEB_PREFIX + key, value);
    return SecureStore.setItemAsync(key, value, { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK });
  },
  async remove(key: string): Promise<void> {
    if (isWeb) return AsyncStorage.removeItem(WEB_PREFIX + key);
    return SecureStore.deleteItemAsync(key);
  },
  async getJSON<T>(key: string): Promise<T | null> {
    const raw = await this.get(key);
    if (raw == null) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },
  setJSON(key: string, value: unknown): Promise<void> {
    return this.set(key, JSON.stringify(value));
  },
};

/** SecureStore keys may only hold letters, numbers, ".", "-" and "_". */
export const SECURE_KEYS = {
  session: 'touchstack.session',
  /** The last known profile, so the app opens offline. */
  user: 'touchstack.user',
} as const;
