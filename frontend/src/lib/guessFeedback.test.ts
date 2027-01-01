import { describe, expect, it } from "vitest";
import { evaluateGuess } from "../engine/wordle";
import { guessFeedback, knownLetters } from "./guessFeedback";
import { timeUntilNextRiddle } from "./nextRiddle";

const say = (...guesses: string[]) => guessFeedback(guesses.map((g) => evaluateGuess("STACK", g)), 6);

describe("guessFeedback", () => {
  it("responds to how close the last guess was", () => {
    expect(say()).toBe("You have 6 guesses");
    expect(say("QUEUE")).toBe("Not even warm. Try again!");
    expect(say("ARRAY")).toBe("Right letters, wrong places");
    expect(say("SPLIT")).toBe("One in place. Getting warm!");
    expect(say("TRACK")).toBe("Three in place. Hot!");
    expect(say("SLACK")).toBe("Four in place. So close!");
    expect(say("SLACK", "STACK")).toBe("Nailed it!");
  });
});

describe("knownLetters", () => {
  it("keeps every letter placed in any guess", () => {
    const results = ["SPLIT", "TRACK"].map((g) => evaluateGuess("STACK", g));
    expect(knownLetters(results, 5)).toEqual(["S", null, "A", "C", "K"]);
  });
});

describe("timeUntilNextRiddle", () => {
  it("counts down to midnight UTC", () => {
    expect(timeUntilNextRiddle(new Date("2027-01-01T05:42:00Z"))).toBe("18h 18m");
    expect(timeUntilNextRiddle(new Date("2027-01-01T23:59:30Z"))).toBe("1m");
  });
});
