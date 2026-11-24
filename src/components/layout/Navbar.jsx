import React, { useState, useEffect } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/Button.jsx";
import { PageContainer } from "@/components/shared/PageContainer.jsx";
import { cn } from "@/lib/cn.js";

const NAV_LINKS = [
  { name: "Movies", href: "/movies" },
  { name: "Cinemas", href: "/cinemas" },
  { name: "Experiences", href: "/experiences" },
  { name: "Shop", href: "/shop" },
  { name: "FAQs", href: "/faqs" },
];

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  // Close mobile menu on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  // Close mobile menu on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <header className="sticky top-0 z-40 w-full bg-canvas/90 backdrop-blur-md border-b border-line">
      <PageContainer className="flex items-center justify-between h-16">
        {/* Brand Logo */}
        <Link
          to="/movies"
          className="flex items-center gap-2.5 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent py-1"
          aria-label="SM Cinema Home"
        >
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center font-bold text-fg text-xs tracking-tighter shadow-sm select-none">
            SM
          </div>
          <span className="font-bold tracking-widest text-base text-fg uppercase select-none">
            Cinema
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav
          className="hidden md:flex items-center gap-8 h-full"
          aria-label="Main navigation"
        >
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.name}
              to={link.href}
              className={({ isActive }) =>
                cn(
                  "relative flex items-center h-full text-sm font-medium transition-colors hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm px-1",
                  isActive ? "text-fg" : "text-fg-muted"
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span>{link.name}</span>
                  {isActive && (
                    <span
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary"
                      aria-hidden="true"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right CTA */}
        <div className="hidden md:flex items-center">
          <Button as={Link} to="/signin" variant="primary" size="sm">
            Sign in
          </Button>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="md:hidden p-2 rounded-control text-fg-muted hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          aria-expanded={isOpen}
          aria-label="Toggle navigation menu"
        >
          {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </PageContainer>

      {/* Mobile navigation drawer */}
      {isOpen && (
        <div
          className="md:hidden border-b border-line bg-canvas px-4 py-6 shadow-2xl animate-in slide-in-from-top-2 duration-150"
          role="dialog"
          aria-label="Mobile navigation"
        >
          <nav className="flex flex-col gap-4">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.name}
                to={link.href}
                className={({ isActive }) =>
                  cn(
                    "px-3 py-2.5 rounded-control text-base font-medium transition-colors",
                    isActive
                      ? "bg-surface text-fg font-semibold border-l-2 border-primary"
                      : "text-fg-muted hover:text-fg hover:bg-surface/50"
                  )
                }
              >
                {link.name}
              </NavLink>
            ))}

            <div className="pt-4 border-t border-line mt-2">
              <Button as={Link} to="/signin" variant="primary" size="md" fullWidth>
                Sign in
              </Button>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

export default Navbar;
