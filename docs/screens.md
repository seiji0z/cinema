# Screens & Route Mapping

| Route | Figma Screen Name | Layout / Template | Status |
|---|---|---|---|
| `/` | Redirect (`/movies`) | RootLayout | Redirect configured |
| `/movies` | Movies List / Browse | RootLayout | Implemented (studio-sourced Coming Soon titles and release-aware booking preview) |
| `/movies/:movieId/book/cinema` | Booking: Select Cinema (Step 1) | RootLayout > BookingLayout (BookingGrid) | Implemented |
| `/movies/:movieId/book/showtime` | Booking: Select Showtime (Step 2) | RootLayout > BookingLayout (BookingGrid) | Guarded (`cinema`), Implemented |
| `/movies/:movieId/book/seats` | Booking: 2D Seat Selection (Step 3) | RootLayout > BookingLayout (BookingGrid) | Guarded (`showtime`), Implemented |
| `/movies/:movieId/book/seats/immersive` | Booking: 3D Immersive Seat View | RootLayout > BookingLayout (BookingGrid) | Guarded (`showtime`), Implemented (Regular, IMAX, Director's Club, ScreenX) |
| `/movies/:movieId/book/payment` | Booking: Payment & Summary (Step 4) | RootLayout > BookingLayout (BookingGrid) | Guarded (`seats`), Implemented |
| `/booking/confirmation/:reference` | Booking Confirmation & E-Ticket | RootLayout > PageContainer (BookingGrid) | Implemented |
| `/cinemas` | Cinema Directory & Map | RootLayout > PageContainer | Implemented (OpenStreetMap + Leaflet) |
| `/cinemas/:cinemaId` | Cinema Detail | RootLayout > PageContainer | Implemented |
| `/experiences` | Cinema Experiences (IMAX, ScreenX) | RootLayout > PageContainer | Implemented (format index, alternating feature rows, branch availability, local image placeholders) |
| `/shop` | Popcorn & Merchandise | RootLayout > PageContainer | Implemented (Gift Shop & SMAC Membership) |
| `/shop/checkout/:giftCardId` | Gift Card Checkout | RootLayout > BookingGrid | Implemented |
| `/faqs` | FAQs & Help Center | RootLayout > PageContainer | Implemented |
| `/tickets` | My Tickets | RootLayout > PageContainer | Implemented (browser-persisted receipts and QR e-tickets) |
| `/purchases` | My Purchases | RootLayout > PageContainer | Implemented (browser-persisted gift card vouchers and receipts) |
| `/signin` | Authentication: Sign In | AuthLayout (Split-screen) | Layout ready, placeholder |
| `/signup` | Authentication: Sign Up | AuthLayout (Split-screen) | Layout ready, placeholder |
| `/dev/ui` | Design System & UI Kit Gallery | RootLayout > PageContainer | Active in DEV mode |
| `/dev/api` | API & Stores Inspector Workbench | RootLayout > PageContainer | Active in DEV mode |
| `*` | 404 Not Found | RootLayout | Layout ready, placeholder |
