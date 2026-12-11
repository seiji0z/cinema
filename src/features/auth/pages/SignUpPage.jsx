import React, { useState } from "react";
import { Link, useParams } from "react-router";
import { Check, Circle } from "lucide-react";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { Button } from "@/components/ui/Button.jsx";
import { Input } from "@/components/ui/Input.jsx";
import { PasswordInput } from "@/components/ui/PasswordInput.jsx";
import { Checkbox } from "@/components/ui/Checkbox.jsx";
import { TurnstileMock } from "@/components/ui/TurnstileMock.jsx";
import { getPasswordRules } from "@/lib/validators.js";

export default function SignUpPage() {
  useDocumentTitle("Sign Up");
  const params = useParams();
  const [password, setPassword] = useState("");
  const passwordRules = getPasswordRules(password);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-fg">Create your account</h1>
        <p className="text-sm text-fg-muted">
          Join SM Cinema to book faster and track e-tickets.
        </p>
      </div>

      <div className="space-y-4">
        <Input label="Full Name" placeholder="Juan dela Cruz" />
        <Input label="Email address" placeholder="you@example.com" />
        <Input
          label="Mobile number"
          placeholder="917 123 4567"
          leftSlot={<span className="text-xs font-semibold text-fg-subtle">+63</span>}
        />
        <PasswordInput
          id="signup-password"
          label="Password"
          placeholder="••••••••"
          autoComplete="new-password"
          value={password}
          hint="Your password is checked against these requirements as you type."
          onChange={(event) => setPassword(event.target.value)}
        />
        <ul
          aria-label="Password requirements"
          aria-live="polite"
          className="grid gap-2 rounded-control border border-line bg-canvas/60 p-3 sm:grid-cols-2"
        >
          {passwordRules.map((rule) => (
            <li
              key={rule.id}
              className={`flex items-center gap-2 text-sm ${
                rule.passed ? "text-success" : "text-fg-muted"
              }`}
            >
              {rule.passed ? (
                <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              ) : (
                <Circle className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              <span>{rule.label}</span>
              <span className="sr-only">
                {rule.passed ? "Met" : "Not met"}
              </span>
            </li>
          ))}
        </ul>
        <Checkbox>
          I agree to the Terms and Conditions and Privacy Policy.
        </Checkbox>
        <TurnstileMock />
        <Button variant="primary" size="lg" fullWidth>
          Create Account
        </Button>
      </div>

      <div className="text-center text-xs text-fg-muted">
        Already have an account?{" "}
        <Link to="/signin" className="text-accent hover:underline font-semibold">
          Sign In
        </Link>
      </div>

      {Object.keys(params).length > 0 && (
        <p className="text-xs text-fg-subtle">Params: {JSON.stringify(params)}</p>
      )}
    </div>
  );
}
