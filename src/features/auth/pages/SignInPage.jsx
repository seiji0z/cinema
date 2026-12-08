import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router";
import { AlertCircle, Info } from "lucide-react";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { Button } from "@/components/ui/Button.jsx";
import { Input } from "@/components/ui/Input.jsx";
import { PasswordInput } from "@/components/ui/PasswordInput.jsx";
import { TurnstileMock } from "@/components/ui/TurnstileMock.jsx";
import { useToast } from "@/components/ui/Toast.jsx";
import { signIn } from "@/api/auth.js";
import { useAuthStore } from "@/store/authStore.js";
import { validateEmail } from "@/lib/validators.js";
import { paths } from "@/routes/paths.js";

export default function SignInPage() {
  useDocumentTitle("Sign In | SM Cinema");
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const setUser = useAuthStore((s) => s.setUser);
  const redirectTo = location.state?.from || paths.movies();
  const fromBooking = location.state?.reason === "booking";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [humanVerified, setHumanVerified] = useState(false);
  const [errors, setErrors] = useState({});
  const [authError, setAuthError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setAuthError("");

    const nextErrors = {};
    const emailCheck = validateEmail(email);
    if (!emailCheck.valid) {
      nextErrors.email = emailCheck.message;
    }
    if (!password) {
      nextErrors.password = "Password is required.";
    }
    if (!humanVerified) {
      nextErrors.human = "Please complete the verification check.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setLoading(true);
    try {
      const user = await signIn({ email: emailCheck.value, password });
      setUser(user);
      toast.success(`Welcome back, ${user.firstName}!`);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setAuthError(err.message || "Email or password is incorrect.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-fg">Sign in to your account</h1>
        <p className="text-sm text-fg-muted">
          Access your bookings, e-tickets, and movie perks.
        </p>
      </div>

      {fromBooking && !authError && (
        <div
          role="status"
          className="rounded-control border border-accent/40 bg-accent/10 p-3 flex items-start gap-2.5 text-xs text-fg"
        >
          <Info
            className="w-4 h-4 text-accent shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <span>Please sign in to continue booking your tickets.</span>
        </div>
      )}

      {authError && (
        <div
          role="alert"
          className="rounded-control border border-danger/40 bg-danger/10 p-3 flex items-start gap-2.5 text-xs text-fg"
        >
          <AlertCircle
            className="w-4 h-4 text-danger shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <span>{authError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <Input
          id="signin-email"
          type="email"
          label="Email"
          autoComplete="email"
          placeholder="demo@smcinema.test"
          value={email}
          error={errors.email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
          }}
        />

        <PasswordInput
          id="signin-password"
          label="Password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          error={errors.password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((p) => ({ ...p, password: undefined }));
          }}
        />

        <TurnstileMock
          error={errors.human}
          onVerify={(verified) => {
            setHumanVerified(verified);
            if (verified && errors.human) {
              setErrors((p) => ({ ...p, human: undefined }));
            }
          }}
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          loading={loading}
        >
          Sign In
        </Button>

        <p className="text-[11px] text-fg-muted text-center">
          Demo account: <span className="text-fg font-mono">demo@smcinema.test</span> /{" "}
          <span className="text-fg font-mono">Demo1234</span>
        </p>
      </form>

      <div className="text-center text-xs text-fg-muted">
        Don&apos;t have an account?{" "}
        <Link to={paths.signUp()} className="text-accent hover:underline font-semibold">
          Create an account
        </Link>
      </div>
    </div>
  );
}
