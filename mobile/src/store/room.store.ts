import { create } from 'zustand';
import { STORAGE_KEYS, keyValueStorage } from '@/services/storage/keyValueStorage';

type RoomState = {
  /** The lamp on the sideboard: on = evening (dark) mood, off = daylight. */
  lampOn: boolean;
  hydrate: () => Promise<void>;
  toggleLamp: () => void;
};

/** The living room's mood, remembered on this device (like the web landing page). */
export const useRoomStore = create<RoomState>((set, get) => ({
  lampOn: false,
  async hydrate() {
    const saved = await keyValueStorage.getJSON<boolean>(STORAGE_KEYS.lampOn).catch(() => null);
    set({ lampOn: saved === true });
  },
  toggleLamp() {
    const lampOn = !get().lampOn;
    set({ lampOn });
    keyValueStorage.setJSON(STORAGE_KEYS.lampOn, lampOn).catch(() => undefined);
  },
}));
