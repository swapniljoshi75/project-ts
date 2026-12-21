import { create } from 'zustand';
import type { Gender } from '@/types/user';

export type OnboardingDraft = {
  username: string;
  gender: Gender | null;
  dateOfBirth: string;
};

const EMPTY: OnboardingDraft = { username: '', gender: null, dateOfBirth: '' };

type OnboardingState = {
  /** The new profile, filled in step by step and only saved on "Complete profile". */
  draft: OnboardingDraft;
  update: (changes: Partial<OnboardingDraft>) => void;
  reset: () => void;
};

export const useOnboardingStore = create<OnboardingState>((set) => ({
  draft: EMPTY,
  update: (changes) => set((state) => ({ draft: { ...state.draft, ...changes } })),
  reset: () => set({ draft: EMPTY }),
}));
