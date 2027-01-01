import type { ReactNode } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../state/AuthContext";

interface RequireAuthProps {
  /** Shown to signed-out visitors instead of sending them to sign in. */
  fallback?: ReactNode;
}

export function RequireAuth({ fallback }: RequireAuthProps) {
  const { ready, user } = useAuth();
  const location = useLocation();

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-text-dim">
        Loading…
      </div>
    );
  }

  if (!user) {
    if (fallback) return fallback;
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
