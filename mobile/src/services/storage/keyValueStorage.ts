import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Non-sensitive local data (preferences, the mock database). Never put tokens,
 * codes or other secrets here: use secureStorage for those.
 */
export const keyValueStorage = {
  async getJSON<T>(key: string): Promise<T | null> {
    const raw = await AsyncStorage.getItem(key);
    if (raw == null) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },
  async setJSON(key: string, value: unknown): Promise<void> {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  },
  async remove(key: string): Promise<void> {
    await AsyncStorage.removeItem(key);
  },
};

export const STORAGE_KEYS = {
  lampOn: 'touchstack:lamp-on',
  mockUsers: 'touchstack:mock-db:users',
} as const;
