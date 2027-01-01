import { Layers } from "lucide-react";
import type { Difficulty } from "../api/types";
import { difficultyLabel } from "../lib/difficulty";

export function RiddleTags({ topic, difficulty }: { topic: string; difficulty: Difficulty }) {
  return (
    <div className="flex items-center justify-between gap-2 text-sm font-semibold">
      <span className="flex min-w-0 items-center gap-2 rounded-full bg-sand px-3.5 py-1.5">
        <Layers size={17} aria-hidden className="shrink-0" />
        <span className="truncate">{topic}</span>
      </span>
      <span className="rounded-full bg-level px-3.5 py-1.5 text-level-contrast">{difficultyLabel(difficulty)}</span>
    </div>
  );
}
