import { useCallback, useMemo, useRef, useState } from "react";
import { ApiError } from "../api/client";
import { createDailyGame, createPracticeGame, requestHint, submitGuess } from "../api/games";
import type { Difficulty, GameSession } from "../api/types";
import { getKeyboardState, isValidWord } from "../engine/wordle";

interface StartDaily {
  mode: "daily";
  difficulty?: Difficulty;
  topicId?: string;
}

interface StartPractice {
  mode: "practice";
  topicId: string;
  difficulty: Difficulty;
}

export type StartGameInput = StartDaily | StartPractice;

export function useServerGame() {
  const [session, setSession] = useState<GameSession | null>(null);
  const [currentInput, setCurrentInput] = useState("");
  const [invalidShake, setInvalidShake] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  /** A guess is on its way to the server, so the board can show it was received. */
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** True only when the game ended during this visit, not when a finished game is reopened. */
  const [justFinished, setJustFinished] = useState(false);
  const latestStart = useRef(0);

  const start = useCallback(async (input: StartGameInput) => {
    // Changing the topic or difficulty quickly can overlap requests; only the newest one counts.
    const request = ++latestStart.current;
    setLoading(true);
    setError(null);
    setSession(null);
    setJustFinished(false);
    setCurrentInput("");
    try {
      const next =
        input.mode === "daily"
          ? await createDailyGame(input.difficulty, input.topicId)
          : await createPracticeGame(input.topicId, input.difficulty);
      if (request === latestStart.current) setSession(next);
    } catch (err) {
      if (request === latestStart.current) {
        setError(err instanceof ApiError ? err.message : "Could not start the game.");
      }
    } finally {
      if (request === latestStart.current) setLoading(false);
    }
  }, []);

  const typeLetter = useCallback(
    (letter: string) => {
      if (!session || session.status !== "PLAYING" || submitting) return;
      if (!/^[a-zA-Z]$/.test(letter)) return;
      setCurrentInput((prev) =>
        prev.length < session.answerLength ? prev + letter.toUpperCase() : prev,
      );
    },
    [session, submitting],
  );

  const backspace = useCallback(() => {
    if (!session || session.status !== "PLAYING" || submitting) return;
    setCurrentInput((prev) => prev.slice(0, -1));
  }, [session, submitting]);

  const submit = useCallback(async () => {
    if (!session || session.status !== "PLAYING" || submitting) return;
    if (!isValidWord(currentInput, session.answerLength)) {
      setInvalidShake(true);
      window.setTimeout(() => setInvalidShake(false), 500);
      return;
    }

    setSubmitting(true);
    setChecking(true);
    setError(null);
    try {
      const next = await submitGuess(session.id, currentInput);
      setSession(next);
      setJustFinished(next.status !== "PLAYING");
      setCurrentInput("");
    } catch (err) {
      if (err instanceof ApiError && err.code === "INVALID_GUESS") {
        setInvalidShake(true);
        window.setTimeout(() => setInvalidShake(false), 500);
      } else {
        setError(err instanceof ApiError ? err.message : "Could not submit that guess.");
      }
    } finally {
      setChecking(false);
      setSubmitting(false);
    }
  }, [session, currentInput, submitting]);

  /** Resolves to whether a clue was revealed. */
  const revealHint = useCallback(async (): Promise<boolean> => {
    if (!session || session.status !== "PLAYING" || submitting) return false;
    setSubmitting(true);
    setError(null);
    try {
      const hint = await requestHint(session.id);
      setSession((prev) =>
        prev
          ? {
              ...prev,
              hintsUsed: hint.hintsUsed,
              revealedHints: [...prev.revealedHints, hint.text],
            }
          : prev,
      );
      return true;
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not get a clue.");
      return false;
    } finally {
      setSubmitting(false);
    }
  }, [session, submitting]);

  const keyboardState = useMemo(
    () => getKeyboardState(session?.guesses.map((g) => g.result) ?? []),
    [session],
  );

  return {
    session,
    currentInput,
    keyboardState,
    invalidShake,
    loading,
    submitting,
    checking,
    error,
    justFinished,
    start,
    typeLetter,
    backspace,
    submit,
    revealHint,
  };
}
