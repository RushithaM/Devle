import { CircleHelp, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getDailyChallenge } from "../api/challenges";
import { Board } from "../components/Board";
import { ClueButton, ClueList, ClueSheet } from "../components/HintPanel";
import { Header, StatsLink } from "../components/Header";
import { HowToPlay } from "../components/HowToPlay";
import { Keyboard } from "../components/Keyboard";
import { LetterBalls } from "../components/LetterBalls";
import { Logo } from "../components/Logo";
import { ResultScreen } from "../components/ResultScreen";
import { RiddleTags } from "../components/RiddleTags";
import { guessFeedback, knownLetters } from "../lib/guessFeedback";
import { nextPlay } from "../lib/nextPlay";
import { riddleSize } from "../lib/riddleSize";
import { useAppData } from "../state/AppDataContext";
import { useServerGame } from "../state/useServerGame";

interface GameScreenProps {
  mode: "daily" | "practice";
}

const RIDDLE_CLASS = {
  short: "text-xl leading-snug short:text-lg short:leading-snug lg:text-[2.5rem] lg:leading-[1.14]",
  medium: "text-lg leading-snug lg:text-3xl lg:leading-tight",
  long: "text-base leading-snug lg:text-2xl lg:leading-snug",
};

export function GameScreen({ mode }: GameScreenProps) {
  const { topic: topicParam } = useParams<{ topic: string }>();
  const navigate = useNavigate();
  const { streak, difficulty, topics, refreshProfile, profileReady } = useAppData();
  const game = useServerGame();
  const [showResult, setShowResult] = useState(false);
  const [findingNext, setFindingNext] = useState(false);
  const [clueOpen, setClueOpen] = useState(false);

  useEffect(() => {
    // Wait for the saved difficulty, or a refresh would open (and record) a Medium game for everyone.
    if (!profileReady) return;
    setShowResult(false);
    setClueOpen(false);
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

  const handleNext = async () => {
    if (!session) return;
    setFindingNext(true);
    try {
      navigate(nextPlay(await getDailyChallenge(difficulty), topics, session.topic.id));
    } catch {
      navigate("/");
    } finally {
      setFindingNext(false);
    }
  };

  const handleClue = async () => {
    if (await game.revealHint()) setClueOpen(true);
  };

  if (!session) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
        <Logo className="text-5xl" />
        {game.error ? (
          <>
            <p className="text-lg font-semibold">{game.error}</p>
            <button type="button" onClick={handleDone} className="btn btn-primary">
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
  if (finished && (!game.justFinished || showResult)) {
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
        celebrate={game.justFinished}
        hintsUsed={session.hintsUsed}
        streak={session.mode === "DAILY" ? streak : undefined}
        dayNumber={session.dayNumber}
        topicShortName={session.topic.shortName}
        difficulty={session.difficulty}
        onDone={handleDone}
        onNext={() => void handleNext()}
        findingNext={findingNext}
      />
    );
  }

  const latestClue = session.revealedHints.at(-1);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:max-w-6xl lg:px-12">
      <Header onBack={handleDone} backLabel="Back to today" title="DEVLE">
        <HowToPlay maxAttempts={session.maxAttempts} className="icon-btn">
          <CircleHelp size={23} aria-hidden />
        </HowToPlay>
        <StatsLink />
      </Header>

      <div className="flex flex-1 flex-col gap-3 short:gap-2 lg:grid lg:grid-cols-2 lg:items-center lg:gap-16">
        <section className="flex flex-col gap-3 short:gap-2 lg:gap-6">
          <RiddleTags topic={session.topic.name} difficulty={session.difficulty} />
          <div className="flex flex-col gap-2 rounded-2xl bg-sand px-4.5 py-3.5 short:gap-1 short:py-2.5 lg:min-h-72 lg:justify-center lg:gap-6 lg:rounded-[1.75rem] lg:p-9">
            <h1 className={`font-semibold text-pretty lg:font-extrabold lg:tracking-tight ${RIDDLE_CLASS[riddleSize(session.question)]}`}>
              {session.question}
            </h1>
            <ClueList clues={session.revealedHints} />
          </div>
          <div className="hidden lg:block">
            <LetterBalls
              letters={knownLetters(results, session.answerLength)}
              label={`The answer has ${session.answerLength} letters`}
            />
          </div>
        </section>

        <section className="mx-auto flex w-full flex-1 flex-col justify-between gap-3 short:gap-2 lg:max-w-lg lg:flex-none lg:gap-6">
          <div className="my-auto flex flex-col items-center gap-2 short:gap-1">
            <Board
              answerLength={session.answerLength}
              maxAttempts={session.maxAttempts}
              guesses={session.guesses.map((g) => g.guess)}
              results={results}
              currentInput={game.currentInput}
              invalidShake={game.invalidShake}
              checking={game.checking}
            />
            <p role="status" className="text-center font-bold">
              {game.invalidShake
                ? `The answer has ${session.answerLength} letters`
                : game.checking
                  ? "Checking…"
                  : finished && !won
                    ? "Out of guesses"
                    : guessFeedback(results, session.maxAttempts)}
            </p>
            {game.error && (
              <p role="alert" className="text-center font-semibold text-danger">
                {game.error}
              </p>
            )}
          </div>

          {finished ? (
            <div className="flex animate-rise flex-col gap-5 rounded-[1.75rem] border border-border bg-surface p-6 text-center">
              <p className="text-3xl font-extrabold tracking-tight">{won ? "You got it!" : `It was ${session.answer}`}</p>
              <button type="button" onClick={() => setShowResult(true)} className="btn btn-primary">
                See your result
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2.5 short:gap-2">
              <div className="flex gap-2.5">
                <ClueButton used={session.hintsUsed} onReveal={() => void handleClue()} disabled={game.submitting} />
                <button
                  type="button"
                  data-key
                  onClick={() => void game.submit()}
                  disabled={game.submitting}
                  className="btn btn-primary flex-1 short:min-h-11"
                >
                  <Play size={16} aria-hidden className="fill-current" />
                  Submit guess
                </button>
              </div>
              <Keyboard
                keyboardState={game.keyboardState}
                onKey={game.typeLetter}
                onBackspace={game.backspace}
                disabled={game.submitting}
              />
            </div>
          )}
        </section>
      </div>

      {clueOpen && latestClue && <ClueSheet clue={latestClue} onClose={() => setClueOpen(false)} />}
    </div>
  );
}
