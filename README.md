# SM Cinema Redesign (Prototype)

A modern, accessible, and high-performance frontend redesign prototype of the **SM Cinema** web application, built for our UI/UX class. This is a static, frontend-only Single Page Application (SPA) deployed to Vercel with zero backend dependencies.

The project emphasizes usability, visual aesthetics, strict adherence to design tokens, and visibly applied UX laws across all user interactions.

---

## Quick Start

### Prerequisites
- **Node.js**: v20+ or v22+
- **npm**: v10+

### Setup & Development
```bash
# 1. Install dependencies
npm install

# 2. Start local development server
npm run dev

# 3. Run unit tests (Node.js built-in test runner)
npm run test

# 4. Check linting (ESLint)
npm run lint

# 5. Build for production (Vite)
npm run build

# 6. Preview production build locally
npm run preview
```

---

## Tech Stack & Architecture

| Layer | Technology |
|---|---|
| **Framework** | [React 19](https://react.dev/) + [Vite 6](https://vite.dev/) (JavaScript only, no TypeScript) |
| **Styling** | [Tailwind CSS v4](https://tailwindcss.com/) via `@tailwindcss/vite` (tokens in `src/styles/theme.css`) |
| **Routing** | [React Router v7](https://reactrouter.com/) (Data mode, code-split lazy routes, route guards) |
| **State Management** | [Zustand v5](https://zustand.docs.pmnd.rs/) with `persist` middleware |
| **Typography & Icons** | Self-hosted `@fontsource-variable/inter` (Inter) & [lucide-react](https://lucide.dev/) |
| **3D Immersive View** | Three.js + `@react-three/fiber` + `@react-three/drei` (Phase 6) |
| **Mapping & Search** | `d3-geo`, `react-zoom-pan-pinch`, and `fuse.js` (Phase 4) |
| **Utilities** | `qrcode.react`, `clsx`, `tailwind-merge` |

---

## Hard Rules & Principles (Read Before Writing Code)

1. **JavaScript Only:** No `.ts` or `.tsx` files. Use JSDoc comments (`@type`, `@typedef`, `@param`) for complex object structures.
2. **Components Never Import from `src/data`:** Only the API abstraction layer (`src/api/*`) reads mock JSON data. Components call async functions like `getMovies()`, `getShowtimes()`, or `createBooking()`.
3. **Storage Access Boundary:** Browser storage is accessed **strictly** in:
   - `src/store/*` (`sessionStorage` for active booking; `localStorage` for tickets and auth).
   - `src/api/auth.js` (`localStorage["smc-users"]` for mock user accounts).
   - Components never call `localStorage` or `sessionStorage` directly.
4. **Tailwind Tokens Only:** Never hardcode hex values (e.g. `#155BCE`) in components or styles. Use semantic tokens (`bg-canvas`, `bg-surface`, `bg-surface-2`, `border-line`, `text-fg`, `text-fg-muted`, `text-fg-subtle`, `text-accent`, `bg-primary`, `bg-primary-hover`, `text-success`, `text-warning`, `text-danger`).
5. **The Three States Rule:** Every data-driven screen or section must implement all three states:
   - **Loading:** Display a layout-matching skeleton preset from `src/components/ui/Skeleton.jsx` (prevents Cumulative Layout Shift).
   - **Error:** Render `src/components/ui/ErrorState.jsx` with an actionable `onRetry` trigger.
   - **Empty:** Render `src/components/ui/EmptyState.jsx` with clear guidance.
6. **No "Saved" Feature:** Bookmarks, saved cinema links, and saved stores are strictly **out of MVP scope**. Booking history is tracked exclusively in `src/store/ticketsStore.js` and displayed under `/tickets`.
7. **Use `@/` Path Alias:** Use `@/` for imports from `src/` (e.g., `import { Button } from "@/components/ui/Button.jsx"`), except inside `src/lib/` and `src/api/_*.js` which use relative imports for direct Node.js test runner compatibility.

---

## Directory Structure

```
cinema/
├── .env.example             # Documented API latency and failure flags
├── AGENTS.md                # Project requirements, rules, and data contract
├── docs/
│   ├── design-tokens.md     # Design token reference table
│   ├── mock-data-notes.md   # Mock data assumptions, assets, and placeholders
│   ├── screens.md           # Route to Figma screen mapping and progress
│   └── ux-laws-checklist.md # Inventory of applied UX laws
├── public/
│   ├── favicon.svg          # Brand SVG favicon
│   ├── geo/                 # GeoJSON map data (philippines.geojson)
│   └── assets/mock/         # Mock image directories (posters, stills, experiences, shop)
├── src/
│   ├── App.jsx              # App root with ToastProvider & RouterProvider
│   ├── main.jsx             # React DOM entry point
│   ├── api/                 # ONLY layer reading src/data; simulated latency/errors
│   │   ├── client.js        # respond(), ApiError, latency & fail simulation
│   │   ├── types.js         # Domain JSDoc typedefs
│   │   ├── movies.js        # getMovies(), getMovie()
│   │   ├── cinemas.js       # getCinemas(), getCinema(), getCinemasForMovie()
│   │   ├── showtimes.js     # getShowtimes(), getCinemaShowtimes() (generated slots)
│   │   ├── seats.js         # getSeatMap() (deterministic availability)
│   │   ├── bookings.js      # createBooking() (validation, test card rules)
│   │   ├── promos.js        # validatePromo()
│   │   ├── auth.js          # signIn(), signUp(), signOut() (SHA-256 password hash)
│   │   └── content.js       # getExperiences(), getFaqs(), getShopItems()
│   ├── components/
│   │   ├── layout/          # RootLayout, AuthLayout, BookingLayout, Navbar, Footer, Stepper, BookingGrid
│   │   ├── shared/          # PageContainer, SectionHeader
│   │   └── ui/              # Button, Input, PasswordInput, Checkbox, Chip, Badge, Accordion,
│   │                        # Skeleton presets, Toast, EmptyState, ErrorState, TurnstileMock
│   ├── data/                # Mock JSON files (movies, cinemas, experiences, faqs, shop, promos)
│   ├── features/            # Feature-scoped modules (movies, booking, seats, immersive, cinemas, etc.)
│   │   ├── booking/guards/  # RequireBookingStep.jsx route guard
│   │   └── immersive/halls/ # 2D hall layouts & future 3D configs (regular.js, index.js)
│   ├── hooks/               # useAsync, useDebounce, useMediaQuery, useDocumentTitle
│   ├── lib/                 # Pure utilities (constants, seeded, availability, haversine,
│   │                        # formatters, dates, pricing, validators) & unit tests (*.test.js)
│   ├── pages/               # NotFoundPage.jsx, DevUiGalleryPage.jsx, DevApiPage.jsx
│   ├── routes/              # router.jsx (data router), paths.js (centralized URL builders)
│   ├── store/               # bookingStore, ticketsStore, authStore, locationStore
│   └── styles/              # index.css (base styles, focus rings, reduced motion), theme.css (tokens)
```

---

## Developer Tooling & Inspection 

When running locally (`npm run dev`), two interactive development inspection workbenches are available. Both routes are automatically excluded from production builds:

### 1. UI Kit Gallery (`/dev/ui`)
- Interactive preview of all 11 UI primitives in every permutation (variants, sizes, states, loading, disabled).
- Live demonstrations of all 7 `Skeleton` presets (`PosterGridSkeleton`, `CardListSkeleton`, `ShowtimeGroupSkeleton`, `SeatMapSkeleton`, `SummarySkeleton`, `MapSkeleton`, `SkeletonText`).
- Interactive testbeds for `ToastProvider`, `Accordion`, filter `ChipGroup`, and `TurnstileMock`.
- Quick viewport testing for mobile (375px), tablet (768px), and desktop (1280px) responsiveness.

### 2. API & Stores Inspector (`/dev/api`)
- Direct invocation buttons for every function in `src/api/*` with formatted JSON response console and millisecond timing output.
- **Run Scripted Booking Flow:** Automatically drives `bookingStore` through movie selection, cinema selection, date pick, showtime slotting, seat toggling, and pricing calculation.
- **Seat Consistency Check:** Automatically tests 20 random showtimes to verify that `seatsLeft` in `getShowtimes()` matches the count of available seats in `getSeatMap()`.
- **Live State Monitor:** Real-time visibility into `bookingStore` (`sessionStorage`), `ticketsStore` (`localStorage`), `authStore` (`localStorage`), and `locationStore` (in-memory).

---

## Simulated Latency, Errors & Test Credentials

The API client (`src/api/client.js`) simulates real-world network latency (default 500–900ms) to ensure skeleton screens and optimistic UI are visually verifiable.

### URL Query Overrides (Works in Dev & Production)
You can append query flags to any page URL to demonstrate loading or failure states in class:
- `?latency=2000`: Forces a 2,000ms delay on all API calls (ideal for demonstrating skeleton screens).
- `?fail=1`: Forces 100% of API calls to reject with `ApiError("network", ...)` (ideal for demonstrating retry buttons and error recovery).
- `?fail=0.3`: Simulates a 30% random failure rate.

### Test Payment Cards (Payment Step)
- `4242 4242 4242 4242`: **Always succeeds**.
- `4000 0000 0000 0002`: **Always fails** with `ApiError("card_declined", "Your card was declined. Try another card or payment method.")`.
- Any other valid Luhn card number succeeds.
- E-Wallets (**GCash** and **Maya**) always succeed.

### Default Demo Account
- **Email:** `demo@smcinema.test`
- **Password:** `Demo1234`
- Initialized automatically in browser `localStorage["smc-users"]` on first access. Passwords are encrypted using Web Crypto SHA-256 before storage.

---

## Key Modules & Usage Guide

### 1. Using the API Layer
Always call API functions through hooks or async functions:
```jsx
import { getMovies } from "@/api/movies.js";
import { useAsync } from "@/hooks/useAsync.js";
import { PosterGridSkeleton } from "@/components/ui/Skeleton.jsx";
import { ErrorState } from "@/components/ui/ErrorState.jsx";
import { EmptyState } from "@/components/ui/EmptyState.jsx";

export function MovieList() {
  const { data: movies, loading, error, reload } = useAsync(
    (signal) => getMovies({ status: "now", signal }),
    []
  );

  if (loading) return <PosterGridSkeleton count={8} />;
  if (error) return <ErrorState message={error.message} onRetry={reload} />;
  if (!movies || movies.length === 0) return <EmptyState title="No movies found" />;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </div>
  );
}
```

### 2. Using the Booking Store
The booking flow state is centralized in `src/store/bookingStore.js` and persisted to `sessionStorage` under `smc-booking`:
```jsx
import { useBookingStore, selectTotals } from "@/store/bookingStore.js";

// Reading store state & totals
const store = useBookingStore();
const totals = selectTotals(store); // { subtotal, discount, bookingFee, total }

// Updating step choices (automatically resets dependent later steps)
store.setMovie(selectedMovie);
store.setCinema(selectedCinema);
store.setDate("2026-06-20");
store.setShowtime(selectedShowtime);

// Toggling seats (respects MAX_SEATS_PER_BOOKING = 8)
const result = store.toggleSeat("E6");
if (!result.ok && result.reason === "max") {
  toast.error("You can select up to 8 seats per booking.");
}
```

### 3. Route Paths Builder
Never hardcode route strings in links or navigations. Use `src/routes/paths.js`:
```jsx
import { paths } from "@/routes/paths.js";
import { Link } from "react-router";

<Link to={paths.bookingCinema(movie.id)}>Book Cinema</Link>
<Link to={paths.bookingSeats(movie.id)}>Select Seats</Link>
<Link to={paths.confirmation(booking.reference)}>View Ticket</Link>
```

### 4. Location & Nearest Cinemas
Geolocation is strictly user-initiated to respect user privacy:
```jsx
import { useLocationStore } from "@/store/locationStore.js";
import { sortByNearest } from "@/lib/haversine.js";

const { coords, status, requestLocation } = useLocationStore();

// On user click:
<Button onClick={requestLocation} loading={status === "loading"}>
  Use your current location
</Button>

// When coords exist, sort cinemas client-side:
const sortedCinemas = coords ? sortByNearest(cinemas, coords) : cinemas;
```

---

## Design System Tokens Cheat Sheet

Defined in `src/styles/theme.css`:

```css
/* Backgrounds */
bg-canvas         /* #0D1523 - page background */
bg-surface        /* #162235 - cards, inputs, standard panels */
bg-surface-2      /* #1B2A42 - raised cards, hover states */
bg-hero-glow      /* Radial/linear gradient for hero backdrops */

/* Borders */
border-line       /* #35465F - standard borders, dividers */

/* Primary & Accents */
bg-primary        /* #155BCE - primary CTAs, active selections */
hover:bg-primary-hover /* #1A66E0 - hover state for primary buttons */
text-accent       /* #6EA0F7 - eyebrow labels, links, focus rings */

/* Typography */
text-fg           /* #FFFFFF - main body and title text */
text-fg-muted     /* #A3AEC2 - secondary descriptions, subtitles */
text-fg-subtle    /* #6B7A93 - placeholders, captions, copyright */

/* Semantic Status */
text-success / bg-success  /* #34D399 - available seats, confirmed */
text-warning / bg-warning  /* #F5B544 - "Few seats left", cautionary notices */
text-danger  / bg-danger   /* #EF4444 - errors, occupied seats, declined cards */

/* Corner Radii */
rounded-control   /* 0.5rem (8px) - buttons, inputs, standard cards */
rounded-panel     /* 0.75rem (12px) - modal dialogs, large panels */
```

---

## Next Steps for Developers (Phase 4+)

When building real page UI in upcoming phases:
1. **Phase 4 (Catalog & 4-Step Booking):**
   - Replace placeholder pages with real layouts:
     - `MoviesPage`: Movie poster grid, Now Showing / Coming Soon chips, fuzzy search (`fuse.js`), genre filter chips.
     - `CinemaStepPage`: Location button, nearest cinema sort, branch selection cards.
     - `ShowtimeStepPage`: 7-day relative date strip, showtime format cards (Standard, IMAX, Director's Club).
     - `SeatsStepPage`: Interactive SVG 2D seat map with keyboard navigation and sticky summary aside (`BookingGrid`).
     - `PaymentPage`: Order review, promo code input, test payment form, countdown timer.
     - `ConfirmationPage`: E-ticket presentation, QR code (`qrcode.react`), "Add to calendar" `.ics` generator.
2. **Phase 5 (Cinema Locator, Experiences, Shop, FAQs, Auth):**
   - Interactive Philippines map with D3 geo-projection (`public/geo/philippines.geojson`).
   - Cinema details and schedule tabs.
   - Experiences showcase, shop vouchers, categorized FAQs with `Accordion`.
   - Sign In / Sign Up form integration with `TurnstileMock` and `authStore`.
   - `MyTicketsPage` rendering local ticket history from `ticketsStore`.
3. **Phase 6 (3D Immersive Seat View):**
   - Three.js / React Three Fiber immersive view from selected seat eye-height in `ImmersiveStepPage`.
4. **Before Committing:**
   - Always run `npm run lint`, `npm run test`, and `npm run build`.
   - Update `docs/screens.md` and `docs/ux-laws-checklist.md` as screens transition from "placeholder" to "implemented".
