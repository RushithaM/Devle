import { Flame, Gamepad2, Target, Trophy } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Difficulty } from "../api/types";
import { DifficultyPicker } from "../components/DifficultyPicker";
import { Header, ThemeToggle } from "../components/Header";
import { useAppData } from "../state/AppDataContext";
import { initials } from "../lib/initials";
import { useAuth } from "../state/AuthContext";

export function ProfileScreen() {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const {
    profileName,
    profileEmail,
    streak,
    bestStreak,
    stats,
    winRate,
    difficulty,
    setDifficulty,
  } = useAppData();
  const [loggingOut, setLoggingOut] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleDifficulty = async (next: Difficulty) => {
    if (next === difficulty) return;
    setSaving(true);
    try {
      await setDifficulty(next);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    navigate("/login", { replace: true });
  };

  const rows = [
    { icon: Flame, value: `${streak}-day`, label: "streak", fill: "fill-present" },
    { icon: Trophy, value: `${bestStreak}-day`, label: "best streak" },
    { icon: Gamepad2, value: stats.gamesPlayed, label: stats.gamesPlayed === 1 ? "game played" : "games played" },
    { icon: Target, value: `${Math.round(winRate * 100)}%`, label: "win rate" },
  ];

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5.5 pb-8">
      <Header onBack={() => navigate("/")} title="Profile">
        <ThemeToggle />
      </Header>

      <main className="flex flex-1 flex-col gap-7 pt-4 sm:my-auto sm:flex-none sm:pb-16">
        <div className="flex flex-col items-center text-center">
          <span
            aria-hidden
            className="flex size-22 items-center justify-center rounded-full bg-correct/25 text-3xl font-bold"
          >
            {initials(profileName)}
          </span>
          <p className="mt-4 text-2xl font-extrabold tracking-tight">{profileName}</p>
          <p className="text-text-dim">{profileEmail}</p>
        </div>

        <ul className="flex flex-col gap-4.5 border-y border-border py-6 text-lg">
          {rows.map(({ icon: Icon, value, label, fill }) => (
            <li key={label} className="flex items-center gap-4">
              <Icon size={25} aria-hidden className={fill} />
              <span>
                <strong className="font-bold">{value}</strong> {label}
              </span>
            </li>
          ))}
        </ul>

        <div>
          <h2 className="mb-3.5 text-lg font-extrabold">Difficulty</h2>
          <DifficultyPicker value={difficulty} onChange={handleDifficulty} disabled={saving} />
        </div>

        <button
          type="button"
          onClick={() => void handleLogout()}
          disabled={loggingOut}
          className="btn btn-outline mt-auto sm:mt-2"
        >
          {loggingOut ? "Logging out…" : "Log out"}
        </button>
      </main>
    </div>
  );
}
