import React, { useState, useEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router";
import { Menu, X, User, LogOut, Ticket, ChevronDown, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/Button.jsx";
import { PageContainer } from "@/components/shared/PageContainer.jsx";
import { useAuthStore } from "@/store/authStore.js";
import { useToast } from "@/components/ui/Toast.jsx";
import { paths } from "@/routes/paths.js";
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
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);
  const location = useLocation();
  const user = useAuthStore((s) => s.user);
  const clearUser = useAuthStore((s) => s.clearUser);
  const toast = useToast();

  const handleSignOut = () => {
    clearUser();
    setIsOpen(false);
    setUserMenuOpen(false);
    toast.info("You have been signed out.");
  };

  const displayName = user
    ? [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email
    : "";

  // Close menus on route change
  useEffect(() => {
    setIsOpen(false);
    setUserMenuOpen(false);
  }, [location.pathname]);

  // Close menus on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        if (isOpen) setIsOpen(false);
        if (userMenuOpen) setUserMenuOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, userMenuOpen]);

  // Close user dropdown on outside click
  useEffect(() => {
    if (!userMenuOpen) return;
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [userMenuOpen]);

  return (
    <header className="sticky top-0 z-40 w-full bg-canvas/90 backdrop-blur-md border-b border-line">
      <PageContainer className="flex items-center justify-between h-16">
        {/* Brand Logo */}
        <Link
          to="/movies"
          className="flex items-center gap-2.5 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent py-1"
          aria-label="SM Cinema Home"
        >
          <img
            src="/sm.svg"
            alt=""
            aria-hidden="true"
            className="w-8 h-8 object-contain select-none shrink-0"
          />
          <span className="text-base text-fg uppercase select-none">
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
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <Link
                to={paths.tickets()}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-fg-muted hover:text-fg transition-colors px-2 py-1.5 rounded-control"
              >
              </Link>

              <div ref={userMenuRef} className="relative">
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={userMenuOpen}
                  onClick={() => setUserMenuOpen((prev) => !prev)}
                  className={cn(
                    "inline-flex items-center gap-2 rounded-control border border-line bg-surface px-3 py-1.5 min-h-[38px] text-sm font-medium text-fg transition-colors cursor-pointer",
                    "hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  )}
                >
                  <User className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                  <span className="max-w-[140px] truncate">{displayName}</span>
                  <ChevronDown
                    className={cn(
                      "w-3.5 h-3.5 text-fg-muted transition-transform duration-150",
                      userMenuOpen && "rotate-180"
                    )}
                    aria-hidden="true"
                  />
                </button>

                {userMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Account menu"
                    className="absolute right-0 mt-2 w-56 rounded-control border border-line bg-surface shadow-xl py-1.5 z-50"
                  >
                    <div className="px-3.5 py-2 border-b border-line/60">
                      <p className="text-sm font-semibold text-fg truncate">
                        {displayName}
                      </p>
                      <p className="text-sm text-fg-muted truncate">
                        {user.email}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-b border-line/60 px-3.5 py-3">
                      <span className="text-sm font-medium text-fg-muted">
                        Cinema Points
                      </span>
                      <span className="text-sm font-bold text-fg">0 points</span>
                    </div>

                    <Link
                      to={paths.tickets()}
                      role="menuitem"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-fg-muted hover:text-fg hover:bg-surface-2 transition-colors"
                    >
                      <Ticket className="w-4 h-4 text-accent" aria-hidden="true" />
                      <span>My Tickets</span>
                    </Link>

                    <Link
                      to={paths.purchases()}
                      role="menuitem"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2.5 text-sm text-fg-muted hover:text-fg hover:bg-surface-2 transition-colors"
                    >
                      <ShoppingBag className="w-4 h-4 text-accent" aria-hidden="true" />
                      <span>My Purchases</span>
                    </Link>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOut}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-left text-sm text-danger hover:bg-surface-2 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" aria-hidden="true" />
                      <span>Sign out</span>
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <Button as={Link} to={paths.signIn()} variant="primary" size="sm">
              Sign in
            </Button>
          )}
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

            <div className="pt-4 border-t border-line mt-2 space-y-3">
              {user ? (
                <>
                  <div className="rounded-control bg-surface border border-line px-3 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sm font-semibold text-fg min-w-0">
                        <User className="w-4 h-4 text-accent shrink-0" aria-hidden="true" />
                        <span className="truncate">{displayName}</span>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <Link
                          to={paths.tickets()}
                          className="text-sm font-medium text-accent hover:underline"
                        >
                          My Tickets
                        </Link>
                        <Link
                          to={paths.purchases()}
                          className="text-sm font-medium text-accent hover:underline"
                        >
                          My Purchases
                        </Link>
                      </div>
                    </div>
                    <div className="mt-2 flex items-center justify-between border-t border-line/60 pt-2 text-sm">
                      <span className="text-fg-muted">Cinema Points</span>
                      <span className="font-bold text-fg">0 points</span>
                    </div>
                  </div>
                  <Button
                    variant="secondary"
                    size="md"
                    fullWidth
                    onClick={handleSignOut}
                    leftIcon={<LogOut className="w-4 h-4" aria-hidden="true" />}
                  >
                    Sign out
                  </Button>
                </>
              ) : (
                <Button as={Link} to={paths.signIn()} variant="primary" size="md" fullWidth>
                  Sign in
                </Button>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}

export default Navbar;
