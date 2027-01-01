import { ArrowLeft, ChartNoAxesColumn, Moon, Sun } from "lucide-react";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useAppData } from "../state/AppDataContext";

interface HeaderProps {
  onBack?: () => void;
  backLabel?: string;
  /** Sits in the exact middle, whatever is on either side. */
  title?: ReactNode;
  children?: ReactNode;
}

export function Header({ onBack, backLabel = "Go back", title, children }: HeaderProps) {
  return (
    <header className="grid h-16 w-full short:h-12 shrink-0 grid-cols-[1fr_auto_1fr] items-center">
      <div>
        {onBack && (
          <button type="button" onClick={onBack} aria-label={backLabel} className="icon-btn -ml-2.5">
            <ArrowLeft size={24} aria-hidden />
          </button>
        )}
      </div>
      <div className="text-xl font-extrabold tracking-tight">{title}</div>
      <div className="-mr-2.5 flex justify-end">{children}</div>
    </header>
  );
}

export function ThemeToggle() {
  const { theme, setTheme } = useAppData();
  const isDark =
    theme === "dark" ||
    (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className="icon-btn"
    >
      {isDark ? <Sun size={22} aria-hidden /> : <Moon size={22} aria-hidden />}
    </button>
  );
}

export function StatsLink() {
  return (
    <Link to="/profile" aria-label="Your profile and stats" className="icon-btn">
      <ChartNoAxesColumn size={23} aria-hidden />
    </Link>
  );
}
