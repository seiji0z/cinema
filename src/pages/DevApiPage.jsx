import React, { useState } from "react";
import { Button } from "@/components/ui/Button.jsx";
import { PageContainer } from "@/components/shared/PageContainer.jsx";
import { SectionHeader } from "@/components/shared/SectionHeader.jsx";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";

// API imports
import { getMovies, getMovie } from "@/api/movies.js";
import { getCinemas, getCinema, getCinemasForMovie } from "@/api/cinemas.js";
import { getShowtimes, getCinemaShowtimes } from "@/api/showtimes.js";
import { getSeatMap } from "@/api/seats.js";
import { createBooking } from "@/api/bookings.js";
import { validatePromo } from "@/api/promos.js";
import { signIn, signUp, signOut } from "@/api/auth.js";
import { getExperiences, getFaqs, getFaqCategories, getShopItems } from "@/api/content.js";

// Store imports
import { useBookingStore, selectTotals } from "@/store/bookingStore.js";
import { useTicketsStore } from "@/store/ticketsStore.js";
import { useAuthStore } from "@/store/authStore.js";
import { useLocationStore } from "@/store/locationStore.js";
import { toISODate } from "@/lib/dates.js";

export default function DevApiPage() {
  useDocumentTitle("API & Stores Inspector (Dev)");

  const bookingStore = useBookingStore();
  const ticketsStore = useTicketsStore();
  const authStore = useAuthStore();
  const locationStore = useLocationStore();

  const [apiOutput, setApiOutput] = useState("");
  const [apiDuration, setApiDuration] = useState(null);
  const [consistencyReport, setConsistencyReport] = useState(null);
  const [loadingAction, setLoadingAction] = useState("");

  const runApiCall = async (label, callFn) => {
    setLoadingAction(label);
    const start = performance.now();
    try {
      const result = await callFn();
      const elapsed = Math.round(performance.now() - start);
      setApiDuration(elapsed);
      setApiOutput(JSON.stringify(result, null, 2));
    } catch (err) {
      const elapsed = Math.round(performance.now() - start);
      setApiDuration(elapsed);
      setApiOutput(`ERROR [${err.code || "unknown"}]: ${err.message}\nRetryable: ${err.retryable}`);
    } finally {
      setLoadingAction("");
    }
  };

  // Run scripted booking flow through the store
  const runScriptedFlow = async () => {
    setLoadingAction("scripted_flow");
    try {
      const movies = await getMovies();
      const movie = movies.find((m) => m.id === "2-valid-ids") || movies[0];
      bookingStore.setMovie(movie);

      const cinemas = await getCinemasForMovie(movie.id);
      const cinema = cinemas[0];
      bookingStore.setCinema(cinema);

      const targetDate = toISODate(new Date());
      bookingStore.setDate(targetDate);

      const groups = await getShowtimes({
        cinemaId: cinema.id,
        movieId: movie.id,
        date: targetDate,
      });

      const firstShowtime = groups[0]?.showtimes[0];
      if (firstShowtime) {
        bookingStore.setShowtime(firstShowtime);
        bookingStore.toggleSeat("E6");
        bookingStore.toggleSeat("E7");
      }

      setApiOutput("Scripted flow successfully executed. See live Booking Store below.");
    } catch (err) {
      setApiOutput(`Flow Error: ${err.message}`);
    } finally {
      setLoadingAction("");
    }
  };

  // Consistency Check for 20 showtimes
  const runConsistencyCheck = async () => {
    setLoadingAction("consistency_check");
    setConsistencyReport(null);
    const results = [];
    const cinemas = await getCinemas();
    const testDate = toISODate(new Date());

    let checkedCount = 0;
    for (const cinema of cinemas) {
      if (checkedCount >= 20) break;
      for (const movieId of cinema.movieIds) {
        if (checkedCount >= 20) break;
        try {
          const groups = await getShowtimes({
            cinemaId: cinema.id,
            movieId,
            date: testDate,
          });

          for (const group of groups) {
            if (checkedCount >= 20) break;
            for (const st of group.showtimes) {
              if (checkedCount >= 20) break;
              checkedCount++;

              // Compare seatsLeft from showtimes with seats count from getSeatMap
              const seatMap = await getSeatMap(st.id);
              const availableInMap = seatMap.seats.filter(
                (s) => s.status === "available"
              ).length;
              const pass = st.seatsLeft === availableInMap;

              results.push({
                showtimeId: st.id,
                seatsLeftShowtimes: st.seatsLeft,
                seatsLeftSeatMap: availableInMap,
                pass,
              });
            }
          }
        } catch {
          // ignore individual test failures
        }
      }
    }

    const allPassed = results.length > 0 && results.every((r) => r.pass);
    setConsistencyReport({
      total: results.length,
      passed: results.filter((r) => r.pass).length,
      allPassed,
      samples: results.slice(0, 5),
    });
    setLoadingAction("");
  };

  return (
    <PageContainer className="py-12 space-y-12">
      <SectionHeader
        eyebrow="Development Only"
        title="API & Store Inspector"
        description="Interactive testing workbench for all data endpoints, latency simulator, scripted flows, and state persistence."
        size="hero"
      />

      {/* 1. API Endpoints Test Grid */}
      <section className="space-y-4">
        <h3 className="text-xl font-bold text-fg border-b border-line pb-2">
          1. API Endpoints
        </h3>
        <div className="flex flex-wrap gap-2.5">
          <Button
            size="sm"
            variant="secondary"
            loading={loadingAction === "movies"}
            onClick={() => runApiCall("movies", () => getMovies({ status: "now" }))}
          >
            getMovies(&quot;now&quot;)
          </Button>

          <Button
            size="sm"
            variant="secondary"
            loading={loadingAction === "movies_soon"}
            onClick={() => runApiCall("movies_soon", () => getMovies({ status: "soon" }))}
          >
            getMovies(&quot;soon&quot;)
          </Button>

          <Button
            size="sm"
            variant="secondary"
            loading={loadingAction === "movie_single"}
            onClick={() => runApiCall("movie_single", () => getMovie("godzilla-minus-zero"))}
          >
            getMovie(&quot;godzilla-minus-zero&quot;)
          </Button>

          <Button
            size="sm"
            variant="secondary"
            loading={loadingAction === "cinemas"}
            onClick={() => runApiCall("cinemas", () => getCinemas())}
          >
            getCinemas()
          </Button>

          <Button
            size="sm"
            variant="secondary"
            loading={loadingAction === "cinema_single"}
            onClick={() => runApiCall("cinema_single", () => getCinema("sm-megamall"))}
          >
            getCinema(&quot;sm-megamall&quot;)
          </Button>

          <Button
            size="sm"
            variant="secondary"
            loading={loadingAction === "cinemas_for_movie"}
            onClick={() => runApiCall("cinemas_for_movie", () => getCinemasForMovie("2-valid-ids"))}
          >
            getCinemasForMovie(&quot;2-valid-ids&quot;)
          </Button>

          <Button
            size="sm"
            variant="secondary"
            loading={loadingAction === "showtimes"}
            onClick={() =>
              runApiCall("showtimes", () =>
                getShowtimes({
                  cinemaId: "sm-megamall",
                  movieId: "2-valid-ids",
                  date: toISODate(new Date()),
                })
              )
            }
          >
            getShowtimes(Megamall, 2 Valid IDs)
          </Button>

          <Button
            size="sm"
            variant="secondary"
            loading={loadingAction === "cinema_showtimes"}
            onClick={() =>
              runApiCall("cinema_showtimes", () =>
                getCinemaShowtimes({
                  cinemaId: "sm-city-baguio",
                  date: toISODate(new Date()),
                })
              )
            }
          >
            getCinemaShowtimes(Baguio)
          </Button>

          <Button
            size="sm"
            variant="secondary"
            loading={loadingAction === "seat_map"}
            onClick={() =>
              runApiCall("seat_map", () =>
                getSeatMap(`sm-megamall_2-valid-ids_${toISODate(new Date())}_1430_cinema-1`)
              )
            }
          >
            getSeatMap(Megamall Sample)
          </Button>

          <Button
            size="sm"
            variant="secondary"
            loading={loadingAction === "booking_success"}
            onClick={() =>
              runApiCall("booking_success", () =>
                createBooking({
                  movie: { id: "2-valid-ids", title: "2 Valid IDs", rating: "PG", runtimeMinutes: 90 },
                  cinema: { id: "sm-megamall", name: "SM Megamall", area: "Mandaluyong", address: "EDSA" },
                  showtime: { id: "test_showtime_1", price: 350, date: toISODate(new Date()), time: "14:30", hallId: "cinema-1" },
                  seatIds: ["E6", "E7"],
                  contact: { email: "patron@example.com", mobile: "+639171234567" },
                  payment: { method: "card", cardNumber: "4242424242424242", expiry: "12/28", cvc: "123" },
                  promo: null,
                })
              )
            }
          >
            createBooking(Valid 4242)
          </Button>

          <Button
            size="sm"
            variant="secondary"
            loading={loadingAction === "booking_declined"}
            onClick={() =>
              runApiCall("booking_declined", () =>
                createBooking({
                  movie: { id: "2-valid-ids", title: "2 Valid IDs", rating: "PG", runtimeMinutes: 90 },
                  cinema: { id: "sm-megamall", name: "SM Megamall", area: "Mandaluyong", address: "EDSA" },
                  showtime: { id: "test_showtime_2", price: 350, date: toISODate(new Date()), time: "14:30", hallId: "cinema-1" },
                  seatIds: ["E6"],
                  contact: { email: "patron@example.com", mobile: "09171234567" },
                  payment: { method: "card", cardNumber: "4000000000000002", expiry: "12/28", cvc: "123" },
                })
              )
            }
          >
            createBooking(Declined 4000...02)
          </Button>

          <Button
            size="sm"
            variant="secondary"
            loading={loadingAction === "promo"}
            onClick={() => runApiCall("promo", () => validatePromo("MOVIENIGHT"))}
          >
            validatePromo(&quot;MOVIENIGHT&quot;)
          </Button>

          <Button
            size="sm"
            variant="secondary"
            loading={loadingAction === "signin_demo"}
            onClick={() => runApiCall("signin_demo", () => signIn({ email: "demo@smcinema.test", password: "Demo1234" }))}
          >
            signIn(Demo Account)
          </Button>

          <Button
            size="sm"
            variant="secondary"
            loading={loadingAction === "signup_sample"}
            onClick={() =>
              runApiCall("signup_sample", () =>
                signUp({
                  email: `user_${Date.now()}@example.com`,
                  password: "Password123",
                  firstName: "Juan",
                  lastName: "Luna",
                  birthDate: "05/15/1990",
                })
              )
            }
          >
            signUp(Sample User)
          </Button>

          <Button
            size="sm"
            variant="secondary"
            loading={loadingAction === "signout"}
            onClick={() => runApiCall("signout", () => signOut())}
          >
            signOut()
          </Button>

          <Button
            size="sm"
            variant="secondary"
            loading={loadingAction === "experiences"}
            onClick={() => runApiCall("experiences", () => getExperiences())}
          >
            getExperiences()
          </Button>

          <Button
            size="sm"
            variant="secondary"
            loading={loadingAction === "faqs"}
            onClick={() => runApiCall("faqs", () => getFaqs())}
          >
            getFaqs()
          </Button>

          <Button
            size="sm"
            variant="secondary"
            loading={loadingAction === "faq_categories"}
            onClick={() => runApiCall("faq_categories", () => getFaqCategories())}
          >
            getFaqCategories()
          </Button>

          <Button
            size="sm"
            variant="secondary"
            loading={loadingAction === "shop"}
            onClick={() => runApiCall("shop", () => getShopItems())}
          >
            getShopItems()
          </Button>
        </div>

        {/* Output Console */}
        <div className="bg-surface-2 border border-line rounded-control p-4">
          <div className="flex items-center justify-between text-xs text-fg-subtle mb-2">
            <span>Response Console</span>
            {apiDuration !== null && <span>Latency: {apiDuration} ms</span>}
          </div>
          <pre className="text-xs text-fg font-mono overflow-auto max-h-72 p-2 bg-canvas rounded-control border border-line">
            {apiOutput || "// Click an endpoint button above to inspect response..."}
          </pre>
        </div>
      </section>

      {/* 2. Automated Consistency Check & Scripted Flow */}
      <section className="space-y-4">
        <h3 className="text-xl font-bold text-fg border-b border-line pb-2">
          2. Automated Consistency & Flow Verification
        </h3>
        <div className="flex flex-wrap gap-4">
          <Button
            variant="primary"
            size="md"
            loading={loadingAction === "consistency_check"}
            onClick={runConsistencyCheck}
          >
            Run 20-Showtime Seat Consistency Check
          </Button>

          <Button
            variant="secondary"
            size="md"
            loading={loadingAction === "scripted_flow"}
            onClick={runScriptedFlow}
          >
            Run Scripted Booking Flow
          </Button>
        </div>

        {consistencyReport && (
          <div
            className={`p-4 rounded-control border text-sm ${
              consistencyReport.allPassed
                ? "border-success bg-success/10 text-success"
                : "border-danger bg-danger/10 text-danger"
            }`}
          >
            <span className="font-bold">
              {consistencyReport.allPassed ? "PASS" : "FAIL"}:{" "}
            </span>
            {consistencyReport.passed} of {consistencyReport.total} showtimes have identical seatsLeft counts in getShowtimes and getSeatMap.
          </div>
        )}
      </section>

      {/* 3. Live Stores Inspector */}
      <section className="space-y-6">
        <h3 className="text-xl font-bold text-fg border-b border-line pb-2">
          3. Live Stores State
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Booking Store */}
          <div className="bg-surface border border-line rounded-control p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-fg">bookingStore (sessionStorage)</span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => bookingStore.reset()}
                >
                  Reset
                </Button>
              </div>
            </div>
            <pre className="text-xs font-mono bg-canvas p-3 rounded-control text-fg-muted overflow-auto max-h-48">
              {JSON.stringify(
                {
                  movie: bookingStore.movie?.title,
                  cinema: bookingStore.cinema?.name,
                  date: bookingStore.date,
                  showtime: bookingStore.showtime?.time,
                  seatIds: bookingStore.seatIds,
                  totals: selectTotals(bookingStore),
                },
                null,
                2
              )}
            </pre>
          </div>

          {/* Tickets Store */}
          <div className="bg-surface border border-line rounded-control p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-fg">ticketsStore (localStorage)</span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => ticketsStore.clear()}
              >
                Clear
              </Button>
            </div>
            <pre className="text-xs font-mono bg-canvas p-3 rounded-control text-fg-muted overflow-auto max-h-48">
              {JSON.stringify({ totalBookings: ticketsStore.bookings.length, bookings: ticketsStore.bookings }, null, 2)}
            </pre>
          </div>

          {/* Auth Store */}
          <div className="bg-surface border border-line rounded-control p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-fg">authStore (localStorage)</span>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => authStore.clearUser()}
              >
                Sign Out
              </Button>
            </div>
            <pre className="text-xs font-mono bg-canvas p-3 rounded-control text-fg-muted overflow-auto max-h-48">
              {JSON.stringify(authStore.user || { status: "Guest (not signed in)" }, null, 2)}
            </pre>
          </div>

          {/* Location Store */}
          <div className="bg-surface border border-line rounded-control p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-fg">locationStore (In-Memory Only)</span>
              <Button
                size="sm"
                variant="primary"
                loading={locationStore.status === "loading"}
                onClick={() => locationStore.requestLocation()}
              >
                Allow Location
              </Button>
            </div>
            <pre className="text-xs font-mono bg-canvas p-3 rounded-control text-fg-muted overflow-auto max-h-48">
              {JSON.stringify(
                {
                  status: locationStore.status,
                  coords: locationStore.coords,
                  error: locationStore.error,
                },
                null,
                2
              )}
            </pre>
          </div>
        </div>
      </section>
    </PageContainer>
  );
}
