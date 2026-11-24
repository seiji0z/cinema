import { Link, Outlet } from "react-router";

export default function RootLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-canvas text-fg font-sans">
      <header className="border-b border-line px-6 py-4 flex items-center justify-between">
        <Link to="/movies" className="text-xl font-bold tracking-tight text-fg">
          SM Cinema
        </Link>
        <nav className="flex items-center gap-6 text-sm text-fg-muted">
          <Link to="/movies" className="hover:text-fg">Movies</Link>
          <Link to="/cinemas" className="hover:text-fg">Cinemas</Link>
          <Link to="/experiences" className="hover:text-fg">Experiences</Link>
          <Link to="/shop" className="hover:text-fg">Shop</Link>
          <Link to="/faqs" className="hover:text-fg">FAQs</Link>
        </nav>
      </header>
      <main className="flex-1 p-6">
        <Outlet />
      </main>
      <footer className="border-t border-line px-6 py-4 text-center text-xs text-fg-subtle">
        &copy; {new Date().getFullYear()} SM Cinema Redesign (Prototype)
      </footer>
    </div>
  );
}
