import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export const usePurchasesStore = create(
  persist(
    (set, get) => ({
      purchases: [],

      addPurchase: (purchase) => {
        set((state) => ({
          purchases: [purchase, ...state.purchases],
        }));
      },

      getPurchaseByReference: (reference) => {
        return get().purchases.find((p) => p.reference === reference) || null;
      },

      clear: () => set({ purchases: [] }),
    }),
    {
      name: "smc-purchases",
      version: 1,
      storage: createJSONStorage(() => localStorage),
    }
  )
);

export default usePurchasesStore;
