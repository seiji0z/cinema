import React from "react";
import { Link } from "react-router";
import { PageContainer } from "@/components/shared/PageContainer.jsx";

export function Footer() {
  return (
    <footer className="border-t border-line bg-canvas py-8 text-xs text-fg-subtle">
      <PageContainer className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        {/* Left branding & tagline */}
        <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3">
          <span className="font-bold tracking-widest text-fg uppercase text-sm">
            SM CINEMA
          </span>
          <span className="hidden sm:inline text-line" aria-hidden="true">
            •
          </span>
          <p className="text-fg-muted">
            The big screen is better together.
          </p>
        </div>

        {/* Right help link */}
        <div>
          <span>Need a hand? </span>
          <Link
            to="/faqs"
            className="text-accent hover:underline font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent rounded-sm"
          >
            Visit our help center
          </Link>
        </div>
      </PageContainer>
    </footer>
  );
}

export default Footer;
