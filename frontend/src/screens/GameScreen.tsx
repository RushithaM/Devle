import { ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Board } from "../components/Board";
import { ClueButton, ClueList } from "../components/HintPanel";
import { HowToPlay } from "../components/HowToPlay";
import { Keyboard } from "../components/Keyboard";
import { LetterBalls } from "../components/LetterBalls";
import { Logo } from "../components/Logo";
import { ResultScreen } from "../components/ResultScreen";
import { difficultyLabel } from "../lib/difficulty";
import { guessFeedback, knownLetters } from "../lib/guessFeedback";
import { riddleSize } from "../lib/riddleSize";
import { useAppData } from "../state/AppDataContext";
import { useServerGame } from "../state/useServerGame";

interface GameScreenProps {
  mode: "daily" | "practice";
}

const RIDDLE_CLASS = {
  short: "text-[1.55rem] leading-tight lg:text-5xl lg:leading-[1.1]",
  medium: "text-xl leading-snug lg:text-4xl lg:leading-tight",
  long: "text-lg leading-snug lg:text-3xl lg:leading-snug",
};

export function GameScreen({ mode }: GameScreenProps) {
  const { topic: topicParam } = useParams<{ topic: string }>();
  const navigate = useNavigate();
  const { streak, difficulty, refreshProfile, profileReady } = useAppData();
  const game = useServerGame();
  const [showMeaning, setShowMeaning] = useState(false);

  useEffect(() => {
    // Wait for the saved difficulty, or a refresh would open (and record) a Medium game for everyone.
    if (!profileReady) return;
    setShowMeaning(false);
    if (mode === "daily") {
      void game.start({ mode: "daily", difficulty });
      return;
    }
    if (topicParam) {
      void game.start({ mode: "daily", topicId: topicParam, difficulty });
    }
    // start is stable; we only re-run when the play target changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, topicParam, difficulty, profileReady]);

  useEffect(() => {
    if (game.session && game.session.status !== "PLAYING") {
      void refreshProfile();
    }
  }, [game.session, refreshProfile]);

  useEffect(() => {
    if (!game.session || game.session.status !== "PLAYING") return;
    const handler = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target instanceof Element ? e.target : null;
      if (target?.closest("dialog")) return;
      if (e.key === "Enter") {
        // Enter on a focused control (back, clue, help) should press that control.
        if (target?.closest("button:not([data-key]), a")) return;
        e.preventDefault();
        void game.submit();
      } else if (e.key === "Backspace") {
        e.preventDefault();
        game.backspace();
      } else if (/^[a-zA-Z]$/.test(e.key)) {
        // Typing means the player is back on the board, so Enter should submit, not press the last button used.
        target?.closest<HTMLElement>("button, a")?.blur();
        game.typeLetter(e.key);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [game.session, game.submit, game.backspace, game.typeLetter]);

  const handleDone = () => navigate("/");
  const session = game.session;

  if (!session) {
    return (
      <div className="stage flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center text-text">
        <Logo className="w-56" />
        {game.error ? (
          <>
            <p className="text-lg font-semibold">{game.error}</p>
            <button type="button" onClick={handleDone} className="btn-chunky h-13 px-7 text-xl">
              Back to today
            </button>
          </>
        ) : (
          <p className="text-lg font-semibold">Getting your riddle…</p>
        )}
      </div>
    );
  }

  const results = session.guesses.map((g) => g.result);
  const finished = session.status !== "PLAYING";
  const won = session.status === "WON";

  // Let the last guess land on the board before moving on; a reopened game goes straight to its result.
  if (finished && (!game.justFinished || showMeaning)) {
    return (
      <ResultScreen
        challenge={{
          answer: session.answer ?? "",
          explanation: session.explanation ?? "",
          relatedConcepts: session.relatedConcepts ?? [],
          interviewTip: session.interviewTip,
        }}
        results={results}
        maxAttempts={session.maxAttempts}
        won={won}
        hintsUsed={session.hintsUsed}
        streak={session.mode === "DAILY" ? streak : undefined}
        dayNumber={session.dayNumber}
        topicShortName={session.topic.shortName}
        difficulty={session.difficulty}
        onDone={handleDone}
      />
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-bg text-text lg:grid lg:grid-cols-[1fr_1.1fr]">
      <section className="lg:stage mx-auto flex w-full max-w-xl flex-col px-5 pt-2.5 lg:max-w-none lg:px-12 lg:pt-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={handleDone}
            aria-label="Back to today"
            className="-ml-2.5 flex size-11 items-center justify-center rounded-full"
          >
            <ArrowLeft size={24} />
          </button>
          <Logo className="h-12 w-auto lg:h-28" />
          <div className="-mr-2.5">
            <HowToPlay maxAttempts={session.maxAttempts} />
          </div>
        </div>

        <div className="flex flex-col items-center gap-2 py-3 text-center lg:flex-1 lg:justify-center lg:gap-8">
          <h1 className={`max-w-lg font-display text-balance ${RIDDLE_CLASS[riddleSize(session.question)]}`}>
            {session.question}
          </h1>
          <ClueList clues={session.revealedHints} />
          <div className="hidden w-full max-w-md lg:block">
            <LetterBalls
              letters={knownLetters(results, session.answerLength)}
              label={`The answer has ${session.answerLength} letters`}
            />
          </div>
        </div>
        <p className="hidden pb-8 text-center font-semibold lg:block">
          {session.topic.name}, {difficultyLabel(session.difficulty)}
        </p>
      </section>

      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-between gap-3 lg:justify-center lg:gap-6 lg:px-6 lg:py-8">
        <div className="flex flex-1 flex-col items-center gap-3 px-5 pt-1 lg:flex-none">
          <Board
            answerLength={session.answerLength}
            maxAttempts={session.maxAttempts}
            guesses={session.guesses.map((g) => g.guess)}
            results={results}
            currentInput={game.currentInput}
            invalidShake={game.invalidShake}
            checking={game.checking}
          />
          <p role="status" className="text-center font-display text-xl">
            {game.invalidShake
              ? `The answer has ${session.answerLength} letters`
              : game.checking
                ? "Checking…"
                : guessFeedback(results, session.maxAttempts)}
          </p>
          {game.error && (
            <p role="alert" className="text-center font-semibold text-danger">
              {game.error}
            </p>
          )}
        </div>

        {finished ? (
          <div className="animate-rise flex flex-col gap-5 rounded-t-[1.875rem] bg-tray px-5.5 pt-6.5 pb-9 text-center lg:rounded-[2.125rem]">
            <p className="font-display text-4xl">{won ? "You got it!" : `It was ${session.answer}`}</p>
            <button type="button" onClick={() => setShowMeaning(true)} className="btn-chunky h-15 text-[1.45rem]">
              See what it means
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <ClueButton
              used={session.hintsUsed}
              onReveal={() => void game.revealHint()}
              disabled={game.submitting}
            />
            <Keyboard
              keyboardState={game.keyboardState}
              onKey={game.typeLetter}
              onEnter={() => void game.submit()}
              onBackspace={game.backspace}
              disabled={game.submitting}
            />
          </div>
        )}
      </div>
    </div>
  );
}
