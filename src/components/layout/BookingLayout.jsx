import React from "react";
import { Outlet, useLocation, useParams, Link } from "react-router";
import { ArrowLeft } from "lucide-react";
import { Stepper } from "./Stepper.jsx";
import { PageContainer } from "@/components/shared/PageContainer.jsx";
import { paths } from "@/routes/paths.js";

export function BookingLayout() {
  const location = useLocation();
  const { movieId } = useParams();

  // Derive current step from route
  const pathname = location.pathname;
  let currentStep = 1;
  let backLabel = "Back to Movies";
  let backHref = paths.movies();

  if (pathname.includes("/book/cinema")) {
    currentStep = 1;
    backLabel = "Back to Movies";
    backHref = paths.movies();
  } else if (pathname.includes("/book/showtime")) {
    currentStep = 2;
    backLabel = "Back to Select Cinema";
    backHref = paths.bookingCinema(movieId);
  } else if (pathname.includes("/book/seats/immersive")) {
    currentStep = 3;
    backLabel = "Back to 2D Seat Map";
    backHref = paths.bookingSeats(movieId);
  } else if (pathname.includes("/book/seats")) {
    currentStep = 3;
    backLabel = "Back to Select Showtime";
    backHref = paths.bookingShowtime(movieId);
  } else if (pathname.includes("/book/payment")) {
    currentStep = 4;
    backLabel = "Back to Select Seats";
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
      {/* Navigation header row: Back button + Stepper */}
      <div className="flex flex-col gap-4 border-b border-line pb-4">
        <Link
          to={backHref}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:text-fg transition-colors w-fit rounded-control focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{backLabel}</span>
        </Link>

        <Stepper current={currentStep} hrefs={stepHrefs} />
      </div>

      <Outlet />
    </PageContainer>
  );
}

export default BookingLayout;
