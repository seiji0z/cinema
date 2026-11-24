import { useParams, Link } from "react-router";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";

export default function NotFoundPage() {
  useDocumentTitle("404 Not Found");
  const params = useParams();

  return (
    <div className="min-h-[50vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="bg-surface border border-line rounded-control p-8 max-w-md w-full">
        <h1 className="text-3xl font-bold text-fg">404</h1>
        <h2 className="text-xl font-semibold text-fg mt-2">NotFoundPage</h2>
        <p className="text-fg-muted mt-2 text-sm">
          Route parameters: {JSON.stringify(params)}
        </p>
        <div className="mt-6">
          <Link
            to="/movies"
            className="inline-block px-4 py-2 bg-primary text-fg text-sm font-medium rounded-control hover:opacity-90"
          >
            Back to Movies
          </Link>
        </div>
      </div>
    </div>
  );
}
