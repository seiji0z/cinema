import { createBrowserRouter, Navigate } from "react-router";
import RootLayout from "@/components/layout/RootLayout.jsx";
import BookingLayout from "@/components/layout/BookingLayout.jsx";
import AuthLayout from "@/components/layout/AuthLayout.jsx";
import RequireBookingStep from "@/features/booking/guards/RequireBookingStep.jsx";

const devRoutes = import.meta.env.DEV
  ? [
      {
        path: "dev/ui",
        lazy: async () => {
          const { default: Component } = await import(
            "@/pages/DevUiGalleryPage.jsx"
          );
          return { Component };
        },
      },
      {
        path: "dev/api",
        lazy: async () => {
          const { default: Component } = await import(
            "@/pages/DevApiPage.jsx"
          );
          return { Component };
        },
      },
    ]
  : [];

export const router = createBrowserRouter([
  {
    path: "/",
    element: <RootLayout />,
    children: [
      {
        index: true,
        element: <Navigate to="/movies" replace />,
      },
      {
        path: "movies",
        lazy: async () => {
          const { default: Component } = await import(
            "@/features/movies/pages/MoviesPage.jsx"
          );
          return { Component };
        },
      },
      {
        path: "movies/:movieId/book",
        element: <BookingLayout />,
        children: [
          {
            path: "cinema",
            lazy: async () => {
              const { default: Component } = await import(
                "@/features/booking/pages/CinemaStepPage.jsx"
              );
              return { Component };
            },
          },
          {
            element: <RequireBookingStep requires="cinema" />,
            children: [
              {
                path: "showtime",
                lazy: async () => {
                  const { default: Component } = await import(
                    "@/features/booking/pages/ShowtimeStepPage.jsx"
                  );
                  return { Component };
                },
              },
            ],
          },
          {
            element: <RequireBookingStep requires="showtime" />,
            children: [
              {
                path: "seats",
                lazy: async () => {
                  const { default: Component } = await import(
                    "@/features/booking/pages/SeatsStepPage.jsx"
                  );
                  return { Component };
                },
              },
              {
                path: "seats/immersive",
                lazy: async () => {
                  const { default: Component } = await import(
                    "@/features/immersive/pages/ImmersiveStepPage.jsx"
                  );
                  return { Component };
                },
              },
            ],
          },
          {
            element: <RequireBookingStep requires="seats" />,
            children: [
              {
                path: "payment",
                lazy: async () => {
                  const { default: Component } = await import(
                    "@/features/booking/pages/PaymentPage.jsx"
                  );
                  return { Component };
                },
              },
            ],
          },
        ],
      },
      {
        path: "booking/confirmation/:reference",
        lazy: async () => {
          const { default: Component } = await import(
            "@/features/booking/pages/ConfirmationPage.jsx"
          );
          return { Component };
        },
      },
      {
        path: "cinemas",
        lazy: async () => {
          const { default: Component } = await import(
            "@/features/cinemas/pages/CinemasPage.jsx"
          );
          return { Component };
        },
      },
      {
        path: "cinemas/:cinemaId",
        lazy: async () => {
          const { default: Component } = await import(
            "@/features/cinemas/pages/CinemaDetailPage.jsx"
          );
          return { Component };
        },
      },
      {
        path: "experiences",
        lazy: async () => {
          const { default: Component } = await import(
            "@/features/experiences/pages/ExperiencesPage.jsx"
          );
          return { Component };
        },
      },
      {
        path: "shop",
        lazy: async () => {
          const { default: Component } = await import(
            "@/features/shop/pages/ShopPage.jsx"
          );
          return { Component };
        },
      },
      {
        path: "shop/checkout/:giftCardId",
        lazy: async () => {
          const { default: Component } = await import(
            "@/features/shop/pages/GiftCardCheckoutPage.jsx"
          );
          return { Component };
        },
      },
      {
        path: "faqs",
        lazy: async () => {
          const { default: Component } = await import(
            "@/features/faqs/pages/FaqsPage.jsx"
          );
          return { Component };
        },
      },
      {
        path: "tickets",
        lazy: async () => {
          const { default: Component } = await import(
            "@/features/account/pages/MyTicketsPage.jsx"
          );
          return { Component };
        },
      },
      {
        path: "purchases",
        lazy: async () => {
          const { default: Component } = await import(
            "@/features/account/pages/MyPurchasesPage.jsx"
          );
          return { Component };
        },
      },
      ...devRoutes,
    ],
  },
  {
    element: <AuthLayout />,
    children: [
      {
        path: "signin",
        lazy: async () => {
          const { default: Component } = await import(
            "@/features/auth/pages/SignInPage.jsx"
          );
          return { Component };
        },
      },
      {
        path: "signup",
        lazy: async () => {
          const { default: Component } = await import(
            "@/features/auth/pages/SignUpPage.jsx"
          );
          return { Component };
        },
      },
    ],
  },
  {
    path: "*",
    lazy: async () => {
      const { default: Component } = await import(
        "@/pages/NotFoundPage.jsx"
      );
      return { Component };
    },
  },
]);

export default router;
