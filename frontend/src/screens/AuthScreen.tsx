import { Eye, EyeOff, Lock, Mail, UserRound, type LucideIcon } from "lucide-react";
import { useState, type FormEvent, type InputHTMLAttributes, type ReactNode } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { ApiError } from "../api/client";
import { Header } from "../components/Header";
import { Logo } from "../components/Logo";
import { useAuth } from "../state/AuthContext";
import { devleStorage } from "../storage/persistence";

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon: LucideIcon;
  children?: ReactNode;
}

function Field({ label, icon: Icon, children, ...input }: FieldProps) {
  return (
    <div className="flex h-14 items-center rounded-2xl border border-border bg-surface pl-4.5 focus-within:border-text focus-within:ring-1 focus-within:ring-text">
      <label className="flex h-full min-w-0 flex-1 items-center gap-3.5">
        <Icon size={20} aria-hidden className="shrink-0" />
        <span className="sr-only">{label}</span>
        <input
          {...input}
          placeholder={label}
          className="h-full w-full min-w-0 bg-transparent pr-3 outline-none placeholder:text-text-dim"
        />
      </label>
      {children}
    </div>
  );
}

export function AuthScreen({ mode }: { mode: "login" | "register" }) {
  const { ready, user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const hasLocalProgress = devleStorage.hasLocalProgress();

  const from = (location.state as { from?: string } | null)?.from ?? "/";

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-text-dim">
        Loading…
      </div>
    );
  }

  if (user) {
    return <Navigate to={from} replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      if (mode === "register") {
        await register(name, email, password);
      } else {
        await login(email, password);
      }
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const registering = mode === "register";

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-7 pb-8">
      <Header onBack={() => navigate("/")} title={<Logo />} />

      <main className="flex flex-col gap-6 pt-10 sm:my-auto sm:pt-0 sm:pb-16">
        <h1 className="text-3xl font-extrabold tracking-tight">{registering ? "Create account" : "Sign in"}</h1>

        {hasLocalProgress && <p className="rounded-2xl bg-sand px-4.5 py-3.5">Sign in to save your Devle progress.</p>}

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {registering && (
            <Field
              label="Name"
              icon={UserRound}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoComplete="name"
            />
          )}
          <Field
            label="Email"
            icon={Mail}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
          <Field
            label="Password"
            icon={Lock}
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={registering ? 8 : 1}
            autoComplete={registering ? "new-password" : "current-password"}
            aria-describedby={registering ? "password-rule" : undefined}
          >
            <button
              type="button"
              onClick={() => setShowPassword((shown) => !shown)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="icon-btn mr-1.5 shrink-0"
            >
              {showPassword ? <EyeOff size={20} aria-hidden /> : <Eye size={20} aria-hidden />}
            </button>
          </Field>
          {registering && (
            <p id="password-rule" className="text-sm text-text-dim">
              Use at least 8 characters.
            </p>
          )}

          {error && (
            <p role="alert" className="font-medium text-danger">
              {error}
            </p>
          )}

          <button type="submit" disabled={submitting} className="btn btn-primary mt-3">
            {submitting ? "One moment…" : registering ? "Create account" : "Sign in"}
          </button>
        </form>

        <p className="text-center text-text-dim">
          {registering ? "Already have an account? " : "New to Devle? "}
          <Link
            to={registering ? "/login" : "/register"}
            state={location.state}
            replace
            onClick={() => setError(null)}
            className="font-bold text-text underline underline-offset-4"
          >
            {registering ? "Sign in" : "Create account"}
          </Link>
        </p>
      </main>
    </div>
  );
}
