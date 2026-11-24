import React from "react";
import { Navigate, Outlet, useParams } from "react-router";
import { useBookingStore } from "@/store/bookingStore.js";
import { paths } from "@/routes/paths.js";

/**
 * Layout route guard checking whether the booking store satisfies prerequisites.
 * If requirements are not satisfied, redirects to the earliest missing step.
 * @param {{ requires: "cinema" | "showtime" | "seats" }} props
 */
export function RequireBookingStep({ requires }) {
  const { movieId } = useParams();
  const store = useBookingStore();

  // If store.movie is missing or does not match current route :movieId, redirect to cinema step
  if (!store.movie || store.movie.id !== movieId) {
    return <Navigate to={paths.bookingCinema(movieId)} replace />;
  }

  // Check requirements progressively
  if (requires === "cinema") {
    // Cinema step requires a valid movie (already verified above)
    return <Outlet />;
  }

  if (requires === "showtime") {
    // Showtime step requires cinema selected
    if (!store.cinema) {
      return <Navigate to={paths.bookingCinema(movieId)} replace />;
    }
    return <Outlet />;
  }

  if (requires === "seats") {
    // Seats step requires cinema, date, and showtime selected
    if (!store.cinema) {
      return <Navigate to={paths.bookingCinema(movieId)} replace />;
    }
    if (!store.date || !store.showtime) {
      return <Navigate to={paths.bookingShowtime(movieId)} replace />;
    }
    return <Outlet />;
  }

  if (requires === "payment") {
    // Payment step requires cinema, date, showtime, and at least 1 seat selected
    if (!store.cinema) {
      return <Navigate to={paths.bookingCinema(movieId)} replace />;
    }
    if (!store.date || !store.showtime) {
      return <Navigate to={paths.bookingShowtime(movieId)} replace />;
    }
    if (!store.seatIds || store.seatIds.length === 0) {
      return <Navigate to={paths.bookingSeats(movieId)} replace />;
    }
    return <Outlet />;
  }

  return <Outlet />;
}

export default RequireBookingStep;
