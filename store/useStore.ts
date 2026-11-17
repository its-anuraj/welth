import { create } from "zustand";

interface userStore {
  currency: string;
  setCurrency: (values: string) => void;
  needsOnboarding: boolean | null;
  setNeedsOnboarding: (values: boolean | null) => void;
}

export const useUserStore = create<userStore>((set) => ({
  currency: "INR",
  setCurrency: (value) => set({ currency: value }),
  needsOnboarding: null,
  setNeedsOnboarding: (value) => set({ needsOnboarding: value }),
}));
