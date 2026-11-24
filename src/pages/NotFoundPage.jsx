import React from "react";
import { useParams, Link } from "react-router";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { Button } from "@/components/ui/Button.jsx";

export default function NotFoundPage() {
  useDocumentTitle("404 Not Found");
  const params = useParams();

  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-6 text-center">
      <div className="bg-surface border border-line rounded-control p-8 max-w-md w-full shadow-lg space-y-4">
        <span className="text-5xl font-extrabold text-primary block tracking-tighter">
          404
        </span>
        <h1 className="text-xl font-bold text-fg">Page Not Found</h1>
        <p className="text-fg-muted text-sm leading-relaxed">
          The cinema page or feature you were looking for doesn&apos;t exist or has moved.
        </p>

        {Object.keys(params).length > 0 && (
          <p className="text-xs text-fg-subtle">
            Route parameters: {JSON.stringify(params)}
          </p>
        )}

        <div className="pt-2">
          <Button as={Link} to="/movies" variant="primary" size="md">
            Back to Movies
          </Button>
        </div>
      </div>
    </div>
  );
}
