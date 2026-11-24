import React from "react";
import { Link, useParams } from "react-router";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { Button } from "@/components/ui/Button.jsx";
import { Input } from "@/components/ui/Input.jsx";
import { PasswordInput } from "@/components/ui/PasswordInput.jsx";
import { Checkbox } from "@/components/ui/Checkbox.jsx";
import { TurnstileMock } from "@/components/ui/TurnstileMock.jsx";

export default function SignUpPage() {
  useDocumentTitle("Sign Up");
  const params = useParams();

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
        <PasswordInput label="Password" placeholder="••••••••" />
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
