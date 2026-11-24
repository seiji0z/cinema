import React from "react";
import { Link, useParams } from "react-router";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { Button } from "@/components/ui/Button.jsx";
import { Input } from "@/components/ui/Input.jsx";
import { PasswordInput } from "@/components/ui/PasswordInput.jsx";
import { TurnstileMock } from "@/components/ui/TurnstileMock.jsx";

export default function SignInPage() {
  useDocumentTitle("Sign In");
  const params = useParams();

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-fg">Sign in to your account</h1>
        <p className="text-sm text-fg-muted">
          Access your bookings, saved cinemas, and movie perks.
        </p>
      </div>

      <div className="space-y-4">
        <Input label="Email or Mobile" placeholder="you@example.com" />
        <PasswordInput label="Password" placeholder="••••••••" />
        <TurnstileMock />
        <Button variant="primary" size="lg" fullWidth>
          Sign In
        </Button>
      </div>

      <div className="text-center text-xs text-fg-muted">
        Don&apos;t have an account?{" "}
        <Link to="/signup" className="text-accent hover:underline font-semibold">
          Create an account
        </Link>
      </div>

      {Object.keys(params).length > 0 && (
        <p className="text-xs text-fg-subtle">Params: {JSON.stringify(params)}</p>
      )}
    </div>
  );
}
