import { ArrowRight, CalendarDays, ChartNoAxesColumn, Layers } from "lucide-react";
import { Link } from "react-router-dom";
import { Board } from "../components/Board";
import { Header, ThemeToggle } from "../components/Header";
import { HowToPlay } from "../components/HowToPlay";
import { Logo } from "../components/Logo";
import { RiddleTags } from "../components/RiddleTags";
import { evaluateGuess } from "../engine/wordle";

const FEATURES = [
  { icon: CalendarDays, text: "Daily riddles" },
  { icon: ChartNoAxesColumn, text: "Multiple topics" },
  { icon: Layers, text: "3 difficulty levels" },
];

const DEMO = { riddle: "The last plate on my pile is the first one off.", answer: "STACK" };
const DEMO_GUESSES = ["QUEUE", "TRACK", "STACK"];

export function LandingScreen() {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-7 pb-8 lg:max-w-6xl lg:px-12">
      <Header title={<Logo className="text-2xl lg:text-3xl" />}>
        <ThemeToggle />
      </Header>

      <div className="flex flex-1 items-center gap-20 lg:grid lg:grid-cols-2">
        <main className="flex w-full flex-col gap-7 lg:max-w-md lg:gap-9">
          <h1 className="text-[2.75rem] leading-[1.06] font-extrabold tracking-tight lg:text-[4rem]">
            Guess the hidden{" "}
            <span className="relative inline-block">
              word.
              <svg
                viewBox="0 0 120 12"
                preserveAspectRatio="none"
                aria-hidden
                className="absolute -bottom-2.5 left-0 h-2.5 w-full fill-none stroke-present"
              >
                <path d="M4 8C34 3 78 2 116 5" strokeWidth="5" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="text-xl leading-snug text-text-dim">Solve short, developer-themed riddles in 6 guesses.</p>
          <ul className="flex flex-col gap-4 text-lg font-medium">
            {FEATURES.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-4">
                <Icon size={23} aria-hidden />
                {text}
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-col gap-2 text-center">
            <Link to="/register" state={{ from: "/play/daily" }} className="btn btn-primary text-lg">
              Play now
              <ArrowRight size={21} aria-hidden />
            </Link>
            <HowToPlay className="h-12 font-semibold">How to play</HowToPlay>
            <p className="text-text-dim">
              Played before?{" "}
              <Link to="/login" className="font-bold text-text underline underline-offset-4">
                Sign in
              </Link>
            </p>
          </div>
        </main>

        <div
          aria-hidden
          className="mx-auto hidden w-full max-w-md flex-col gap-6 rounded-[2rem] border border-border bg-surface p-8 lg:flex"
        >
          <RiddleTags topic="Data Structures" difficulty="EASY" />
          <p className="rounded-2xl bg-sand p-5 text-xl leading-snug font-semibold">{DEMO.riddle}</p>
          <Board
            answerLength={5}
            maxAttempts={6}
            guesses={DEMO_GUESSES}
            results={DEMO_GUESSES.map((guess) => evaluateGuess(DEMO.answer, guess))}
            currentInput=""
            invalidShake={false}
          />
        </div>
      </div>
    </div>
  );
}
