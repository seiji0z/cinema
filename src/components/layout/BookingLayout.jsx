import React from "react";
import { Outlet, Navigate, useLocation, useParams, Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import { Stepper } from "./Stepper.jsx";
import { PageContainer } from "@/components/shared/PageContainer.jsx";
import { useAuthStore } from "@/store/authStore.js";
import { paths } from "@/routes/paths.js";

export function BookingLayout() {
  const location = useLocation();
  const { movieId } = useParams();
  const user = useAuthStore((s) => s.user);

  if (!user) {
    return (
      <Navigate
        to={paths.signIn()}
        state={{
          from: `${location.pathname}${location.search}`,
          reason: "booking",
        }}
        replace
      />
    );
  }

  // Derive current step from route
  const pathname = location.pathname;
  let currentStep = 1;
  let backLabel = "Back to movies";
  let backHref = paths.movies();

  if (pathname.includes("/book/cinema")) {
    currentStep = 1;
    backLabel = "Back to movies";
    backHref = paths.movies();
  } else if (pathname.includes("/book/showtime")) {
    currentStep = 2;
    backLabel = "Back to cinemas";
    backHref = paths.bookingCinema(movieId);
  } else if (pathname.includes("/book/seats/immersive")) {
    currentStep = 3;
    backLabel = "Back to 2D seat map";
    backHref = paths.bookingSeats(movieId);
  } else if (pathname.includes("/book/seats")) {
    currentStep = 3;
    backLabel = "Back to showtimes";
    backHref = paths.bookingShowtime(movieId);
  } else if (pathname.includes("/book/payment")) {
    currentStep = 4;
    backLabel = "Back to seats";
    backHref = paths.bookingSeats(movieId);
  }

  // Pre-fill valid completed step hrefs
  const stepHrefs = {
    1: movieId ? paths.bookingCinema(movieId) : undefined,
    2: movieId && currentStep > 2 ? paths.bookingShowtime(movieId) : undefined,
    3: movieId && currentStep > 3 ? paths.bookingSeats(movieId) : undefined,
  };

  return (
    <PageContainer className="py-6 space-y-6">
      {/* Navigation header row: Back button (left) + centered Stepper */}
      <div className="flex flex-col lg:grid lg:grid-cols-[1fr_minmax(0,42rem)_1fr] lg:items-center gap-3 pb-2">
        <Link
          to={backHref}
          className="inline-flex items-center gap-2 text-xs font-medium text-fg-muted hover:text-fg transition-colors w-fit py-1.5 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent lg:justify-self-start"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{backLabel}</span>
        </Link>

        <Stepper current={currentStep} hrefs={stepHrefs} className="py-1" />

        <div className="hidden lg:block" aria-hidden="true" />
      </div>

      <Outlet />
    </PageContainer>
  );
}

export default BookingLayout;
