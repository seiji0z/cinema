import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export const useTicketsStore = create(
  persist(
    (set, get) => ({
      bookings: [],

      addBooking: (booking) => {
        set((state) => ({
          bookings: [booking, ...state.bookings],
        }));
      },

      getBookingByReference: (reference) => {
        return get().bookings.find((b) => b.reference === reference) || null;
      },

      getReservedSeatIds: (showtimeId) => {
        const matches = get().bookings.filter((b) => b.showtime?.id === showtimeId);
        const setOfIds = new Set();
        matches.forEach((b) => {
          b.seatIds?.forEach((id) => setOfIds.add(id));
        });
        return Array.from(setOfIds);
      },

      clear: () => set({ bookings: [] }),
    }),
    {
      name: "smc-tickets",
      version: 1,
      storage: createJSONStorage(() => localStorage),
    }
  )
);

export default useTicketsStore;
