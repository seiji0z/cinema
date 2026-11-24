import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,

      setUser: (user) => set({ user }),

      clearUser: () => set({ user: null }),
    }),
    {
      name: "smc-auth",
      version: 1,
      storage: createJSONStorage(() => localStorage),
    }
  )
);

export default useAuthStore;
