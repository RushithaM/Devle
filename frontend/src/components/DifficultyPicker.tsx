import type { Difficulty } from "../api/types";

const OPTIONS: { id: Difficulty; label: string }[] = [
  { id: "EASY", label: "Easy" },
  { id: "MEDIUM", label: "Medium" },
  { id: "HARD", label: "Hard" },
];

interface DifficultyPickerProps {
  value: Difficulty;
  onChange: (difficulty: Difficulty) => void;
  disabled?: boolean;
}

export function DifficultyPicker({ value, onChange, disabled }: DifficultyPickerProps) {
  return (
    <div
      className="flex gap-2"
      role="group"
      aria-label="Choose difficulty"
    >
      {OPTIONS.map((option) => {
        const selected = option.id === value;
        return (
          <button
            key={option.id}
            type="button"
            disabled={disabled}
            aria-pressed={selected}
            onClick={() => onChange(option.id)}
            className={`h-11 flex-1 rounded-full px-4 text-[0.9375rem] font-semibold transition disabled:opacity-60 ${
              selected ? "bg-accent text-accent-contrast" : "bg-sand hover:bg-border"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
