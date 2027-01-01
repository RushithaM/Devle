import { describe, expect, it } from "vitest";
import { averageAttempts, winRate, type StatTotals } from "./statistics.logic";

const ZERO: StatTotals = { gamesPlayed: 0, gamesWon: 0, totalAttemptsOnWins: 0, totalHintsUsed: 0 };

describe("winRate", () => {
  it("is 0 with no games played", () => {
    expect(winRate(ZERO)).toBe(0);
  });

  it("computes wins over games played", () => {
    expect(winRate({ ...ZERO, gamesPlayed: 2, gamesWon: 1, totalAttemptsOnWins: 3 })).toBe(0.5);
  });
});

describe("averageAttempts", () => {
  it("is null with no wins", () => {
    expect(averageAttempts(ZERO)).toBeNull();
  });

  it("averages attempts across wins only", () => {
    expect(averageAttempts({ ...ZERO, gamesPlayed: 3, gamesWon: 2, totalAttemptsOnWins: 6 })).toBe(3);
  });
});
