import React from "react";
import { Outlet, Link } from "react-router";
import { ArrowLeft } from "lucide-react";

export function AuthLayout({
  heroTitle = "Experience Cinema Like Never Before",
  heroSubtitle = "Book your favorite seats, explore premium experiences, and get exclusive movie deals.",
}) {
  return (
    <div className="min-h-screen w-full flex bg-canvas text-fg">
      {/* Left Column: Image/Brand panel (desktop only) */}
      <div className="hidden md:flex md:w-1/2 relative bg-surface border-r border-line p-12 flex-col justify-between overflow-hidden">
        {/* Subtle background glow effect */}
        <div className="absolute inset-0 bg-hero-glow opacity-80" aria-hidden="true" />
        <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-primary/20 blur-3xl" aria-hidden="true" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-glow-end/30 blur-3xl" aria-hidden="true" />

        {/* Brand logo top left */}
        <div className="relative z-10">
          <Link
            to="/movies"
            className="flex items-center gap-2.5 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent py-1 w-fit"
          >
            <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center font-bold text-fg text-xs tracking-tighter">
              SM
            </div>
            <span className="font-bold tracking-widest text-base text-fg uppercase">
              Cinema
            </span>
          </Link>
        </div>

        {/* Hero copy bottom left */}
        <div className="relative z-10 max-w-md space-y-3">
          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight text-fg leading-tight">
            {heroTitle}
          </h1>
          <p className="text-sm text-fg-muted leading-relaxed">
            {heroSubtitle}
          </p>
        </div>

        {/* Footer info bottom */}
        <div className="relative z-10 text-xs text-fg-subtle">
          &copy; {new Date().getFullYear()} SM Cinema Redesign Prototype
        </div>
      </div>

      {/* Right Column: Form content */}
      <div className="w-full md:w-1/2 min-h-screen p-6 sm:p-12 flex flex-col justify-between">
        {/* Mobile brand logo + Back to movies link */}
        <div className="flex items-center justify-between pb-6">
          <Link
            to="/movies"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:text-fg transition-colors rounded-control focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to movies</span>
          </Link>

          <div className="md:hidden flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center font-bold text-fg text-[10px]">
              SM
            </div>
            <span className="font-bold tracking-wider text-xs text-fg uppercase">
              Cinema
            </span>
          </div>
        </div>

        {/* Main form slot */}
        <div className="my-auto w-full max-w-sm mx-auto">
          <Outlet />
        </div>

        {/* Footer info for mobile */}
        <div className="pt-6 text-center text-xs text-fg-subtle">
          Protected by mock reCAPTCHA / Cloudflare Turnstile
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
