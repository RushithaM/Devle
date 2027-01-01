import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Difficulty, GameSession } from "../api/types";
import { evaluateGuess } from "../engine/wordle";
import { GameScreen } from "./GameScreen";

const api = vi.hoisted(() => ({
  createDailyGame: vi.fn(),
  createPracticeGame: vi.fn(),
  submitGuess: vi.fn(),
  requestHint: vi.fn(),
}));
const appData = vi.hoisted(() => ({
  current: { streak: 3, difficulty: "MEDIUM", refreshProfile: async () => {}, profileReady: true },
}));

vi.mock("../api/games", () => api);
vi.mock("../state/AppDataContext", () => ({ useAppData: () => appData.current }));

function session(guesses: string[], maxAttempts = 6): GameSession {
  const won = guesses.at(-1) === "STACK";
  const status = won ? "WON" : guesses.length >= maxAttempts ? "LOST" : "PLAYING";
  return {
    id: "g1",
    mode: "DAILY",
    status,
    attempts: guesses.length,
    maxAttempts,
    hintsUsed: 0,
    answerLength: 5,
    topic: { id: "dsa", name: "Data Structures", shortName: "DSA" },
    difficulty: "MEDIUM",
    question: "Last one on, first one off?",
    dayNumber: 12,
    revealedHints: [],
    guesses: guesses.map((guess, i) => ({ guess, result: evaluateGuess("STACK", guess), attemptNumber: i + 1 })),
    ...(status === "PLAYING"
      ? {}
      : { answer: "STACK", explanation: "Last in, first out.", relatedConcepts: ["Queue"], interviewTip: null }),
  };
}

function setup(difficulty: Difficulty = "MEDIUM", profileReady = true) {
  appData.current = { ...appData.current, difficulty, profileReady };
  const ui = (
    <MemoryRouter initialEntries={["/play/daily"]}>
      <Routes>
        <Route path="/play/daily" element={<GameScreen mode="daily" />} />
      </Routes>
    </MemoryRouter>
  );
  return { ui, ...render(ui) };
}

describe("GameScreen", () => {
  beforeEach(() => vi.clearAllMocks());
  afterEach(cleanup);

  it("keeps the winning guess on the board until the player moves on", async () => {
    api.createDailyGame.mockResolvedValue(session(["TRACK"]));
    api.submitGuess.mockResolvedValue(session(["TRACK", "STACK"]));
    setup();
    await screen.findByText("Three in place. Hot!");

    await userEvent.keyboard("stack{Enter}");

    expect(await screen.findByText("You got it!")).toBeInTheDocument();
    expect(screen.getByLabelText("S, right place")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "See your result" }));
    expect(screen.getByText("Solved in 2 guesses!")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Learn more" }));
    expect(screen.getByText("Last in, first out.")).toBeInTheDocument();
  });

  it("shows the guess is being checked as soon as it is sent", async () => {
    let answer = (_session: GameSession) => {};
    api.createDailyGame.mockResolvedValue(session([]));
    api.submitGuess.mockReturnValue(new Promise<GameSession>((resolve) => (answer = resolve)));
    setup();
    await screen.findByRole("button", { name: "Clue (2 left)" });

    await userEvent.keyboard("track{Enter}");
    expect(screen.getByText("Checking…")).toBeInTheDocument();

    answer(session(["TRACK"]));
    expect(await screen.findByText("Three in place. Hot!")).toBeInTheDocument();
    expect(screen.queryByText("Checking…")).not.toBeInTheDocument();
  });

  it("opens an already finished game on its result", async () => {
    api.createDailyGame.mockResolvedValue(session(["STACK"]));
    setup();
    expect(await screen.findByText("Solved in 1 guess!")).toBeInTheDocument();
  });

  it("waits for the saved difficulty before starting a game", async () => {
    api.createDailyGame.mockResolvedValue(session([]));
    const { rerender } = setup("MEDIUM", false);
    expect(api.createDailyGame).not.toHaveBeenCalled();

    appData.current = { ...appData.current, difficulty: "HARD", profileReady: true };
    rerender(
      <MemoryRouter initialEntries={["/play/daily"]}>
        <Routes>
          <Route path="/play/daily" element={<GameScreen mode="daily" />} />
        </Routes>
      </MemoryRouter>,
    );
    await waitFor(() => expect(api.createDailyGame).toHaveBeenCalledTimes(1));
    expect(api.createDailyGame).toHaveBeenCalledWith("HARD", undefined);
  });

  it("submits with Enter when typing follows a click on another control", async () => {
    api.createDailyGame.mockResolvedValue(session([]));
    api.requestHint.mockResolvedValue({ hintNumber: 1, text: "Think of plates.", hintsUsed: 1 });
    api.submitGuess.mockResolvedValue(session(["TRACK"]));
    setup();
    const clue = await screen.findByRole("button", { name: "Clue (2 left)" });
    await userEvent.click(clue);
    await userEvent.click(await screen.findByRole("button", { name: "Got it" }));
    screen.getByRole("button", { name: "Clue (1 left)" }).focus();

    await userEvent.keyboard("track{Enter}");

    expect(api.submitGuess).toHaveBeenCalledWith("g1", "TRACK");
    expect(api.requestHint).toHaveBeenCalledTimes(1);
  });

  it("presses a focused control with Enter instead of submitting", async () => {
    api.createDailyGame.mockResolvedValue(session([]));
    api.requestHint.mockResolvedValue({ hintNumber: 1, text: "Think of plates.", hintsUsed: 1 });
    setup();
    const clue = await screen.findByRole("button", { name: "Clue (2 left)" });
    clue.focus();
    await userEvent.keyboard("{Enter}");
    expect(await screen.findByRole("dialog", { name: "Clue" })).toHaveTextContent("Think of plates.");
    await userEvent.click(screen.getByRole("button", { name: "Got it" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByText("Think of plates.")).toBeInTheDocument();
    expect(api.submitGuess).not.toHaveBeenCalled();
  });
});
