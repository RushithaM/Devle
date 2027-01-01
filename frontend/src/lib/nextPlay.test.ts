import { describe, expect, it } from "vitest";
import type { DailyPreview } from "../api/types";
import { nextPlay } from "./nextPlay";

const topics = [{ id: "dsa" }, { id: "dbms" }, { id: "os" }];

function daily(status: "PLAYING" | "WON" | null, completedTopicIds: string[] = []): DailyPreview {
  return {
    date: "",
    dayNumber: 1,
    topic: { id: "dbms", name: "", shortName: "" },
    difficulty: "EASY",
    challenge: { id: "c", topicId: "dbms", question: "", difficulty: "EASY", answerLength: 5 },
    completedTopicIds,
    gameSession: status && { id: "g", status, attempts: 1, maxAttempts: 6, hintsUsed: 0 },
  };
}

describe("nextPlay", () => {
  it("sends the player to today's riddle if it's still open", () => {
    expect(nextPlay(daily(null), topics, "os")).toBe("/play/daily");
    expect(nextPlay(daily("PLAYING"), topics, "os")).toBe("/play/daily");
  });

  it("picks the first topic not played yet", () => {
    expect(nextPlay(daily("WON", ["dbms", "dsa"]), topics, "dbms")).toBe("/play/practice/os");
  });

  it("goes home when everything is played", () => {
    expect(nextPlay(daily("WON", ["dbms", "dsa"]), topics, "os")).toBe("/");
  });
});
