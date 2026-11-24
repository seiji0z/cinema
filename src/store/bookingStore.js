import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { MAX_SEATS_PER_BOOKING } from "@/lib/constants.js";
import { calcTotals } from "@/lib/pricing.js";

export const useBookingStore = create(
  persist(
    (set, get) => ({
      // State
      movie: null,
      cinema: null,
      date: null,
      showtime: null,
      seatIds: [],

      // Actions
      setMovie: (movie) => {
        const currentMovieId = get().movie?.id;
        if (currentMovieId !== movie?.id) {
          // Reset subsequent steps only if movie changed
          set({
            movie,
            cinema: null,
            date: null,
            showtime: null,
            seatIds: [],
          });
        } else {
          set({ movie });
        }
      },

      setCinema: (cinema) => {
        const currentCinemaId = get().cinema?.id;
        if (currentCinemaId !== cinema?.id) {
          set({
            cinema,
            date: null,
            showtime: null,
            seatIds: [],
          });
        } else {
          set({ cinema });
        }
      },

      setDate: (date) => {
        const currentDate = get().date;
        if (currentDate !== date) {
          set({
            date,
            showtime: null,
            seatIds: [],
          });
        }
      },

      setShowtime: (showtime) => {
        const currentShowtimeId = get().showtime?.id;
        if (currentShowtimeId !== showtime?.id) {
          set({
            showtime,
            seatIds: [],
          });
        }
      },

      toggleSeat: (seatId) => {
        const currentSeats = get().seatIds;
        const exists = currentSeats.includes(seatId);

        if (exists) {
          set({ seatIds: currentSeats.filter((id) => id !== seatId) });
          return { ok: true, action: "removed" };
        }

        if (currentSeats.length >= MAX_SEATS_PER_BOOKING) {
          return { ok: false, reason: "max" };
        }

        set({ seatIds: [...currentSeats, seatId] });
        return { ok: true, action: "added" };
      },

      clearSeats: () => set({ seatIds: [] }),

      reset: () =>
        set({
          movie: null,
          cinema: null,
          date: null,
          showtime: null,
          seatIds: [],
        }),
    }),
    {
      name: "smc-booking",
      version: 1,
      storage: createJSONStorage(() => sessionStorage),
      partialize: (state) => ({
        movie: state.movie,
        cinema: state.cinema,
        date: state.date,
        showtime: state.showtime,
        seatIds: state.seatIds,
      }),
    }
  )
);

// Selectors
export const selectUnitPrice = (state) => state.showtime?.price || 0;

export const selectTotals = (state, promo = null) => {
  return calcTotals({
    unitPrice: selectUnitPrice(state),
    seatCount: state.seatIds.length,
    promo,
  });
};

export const selectFurthestStep = (state) => {
  if (!state.movie) return "movie";
  if (!state.cinema) return "cinema";
  if (!state.date || !state.showtime) return "showtime";
  if (!state.seatIds || state.seatIds.length === 0) return "seats";
  return "payment";
};

export default useBookingStore;
