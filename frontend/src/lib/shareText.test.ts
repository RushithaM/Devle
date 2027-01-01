import { afterEach, describe, expect, it, vi } from "vitest";
import { evaluateGuess } from "../engine/wordle";
import { buildShareText, shareOrCopy } from "./shareText";

const base = {
  topicShortName: "DSA",
  difficulty: "MEDIUM" as const,
  dayNumber: 12,
  results: [evaluateGuess("STACK", "TRACK"), evaluateGuess("STACK", "STACK")],
  maxAttempts: 6,
  won: true,
  hintsUsed: 1,
  url: "https://devle.example",
};

describe("buildShareText", () => {
  it("shows the score, the clues, a spoiler-free grid and a link", () => {
    expect(buildShareText(base)).toBe(
      "Devle #12: DSA, Medium\n2/6, 1 clue\n\n🟣⚪🟢🟢🟢\n🟢🟢🟢🟢🟢\n\nCan you beat me?\nhttps://devle.example",
    );
  });

  it("marks a loss with an X", () => {
    expect(buildShareText({ ...base, won: false, hintsUsed: 0 })).toContain("X/6, no clues");
  });
});

describe("shareOrCopy", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("does not copy when the player closes the share sheet", async () => {
    const writeText = vi.fn();
    vi.stubGlobal("navigator", {
      share: () => Promise.reject(new DOMException("closed", "AbortError")),
      clipboard: { writeText },
    });
    expect(await shareOrCopy("hi")).toBe("cancelled");
    expect(writeText).not.toHaveBeenCalled();
  });
});
