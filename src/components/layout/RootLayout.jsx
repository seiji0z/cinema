import React from "react";
import { Outlet } from "react-router";
import { Navbar } from "./Navbar.jsx";
import { Footer } from "./Footer.jsx";

export function RootLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-canvas text-fg font-sans">
      {/* Skip to main content link for accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 z-50 bg-primary text-fg px-4 py-2 rounded-control font-medium shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        Skip to main content
      </a>

      <Navbar />

      <main id="main-content" className="flex-1">
        <Outlet />
      </main>

      <Footer />
    </div>
  );
}

export default RootLayout;
