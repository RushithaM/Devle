import { ArrowLeft, Moon, Sun, UserRound } from "lucide-react";
import { Link } from "react-router-dom";
import { useAppData } from "../state/AppDataContext";
import { useAuth } from "../state/AuthContext";
import { Logo } from "./Logo";

interface HeaderProps {
  onBack?: () => void;
  showProfile?: boolean;
  showLogo?: boolean;
}

export function Header({ onBack, showProfile, showLogo = true }: HeaderProps) {
  const { theme, setTheme } = useAppData();
  const { user } = useAuth();
  const isDark =
    theme === "dark" ||
    (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);

  return (
    <header className="flex items-center justify-between py-4">
      <div className="flex items-center gap-3">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="-ml-2.5 flex size-11 items-center justify-center rounded-full text-text transition"
          >
            <ArrowLeft size={24} />
          </button>
        )}
        {showLogo && (
          <Link to="/" aria-label="Devle home">
            <Logo className="h-10 w-auto" />
          </Link>
        )}
      </div>
      <div className="flex items-center gap-1">
        {showProfile && user && (
          <Link
            to="/profile"
            aria-label="View profile"
            className="flex size-11 items-center justify-center rounded-full text-text transition"
          >
            <UserRound size={20} />
          </Link>
        )}
        <button
          type="button"
          onClick={() => setTheme(isDark ? "light" : "dark")}
          aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
          className="flex size-11 items-center justify-center rounded-full text-text transition"
        >
          {isDark ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </div>
    </header>
  );
}
