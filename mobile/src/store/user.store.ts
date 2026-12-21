import { create } from 'zustand';
import { userRepository } from '@/services/repositories';
import type { ProfileUpdate, User } from '@/types/user';

type UserState = {
  /** The signed-in person's profile, or null when signed out. */
  user: User | null;
  setUser: (user: User | null) => void;
  /** Saves profile changes to the repository and keeps the new copy. */
  updateProfile: (changes: ProfileUpdate) => Promise<User>;
};

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  setUser: (user) => set({ user }),
  async updateProfile(changes) {
    const current = get().user;
    if (!current) throw new Error('No signed-in user to update.');
    const updated = await userRepository.update(current.id, changes);
    set({ user: updated });
    return updated;
  },
}));
