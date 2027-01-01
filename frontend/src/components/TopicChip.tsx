import { Check } from "lucide-react";

interface TopicChipProps {
  topic: {
    id: string;
    shortName: string;
    description: string;
  };
  onClick: () => void;
  completed?: boolean;
}

export function TopicChip({ topic, onClick, completed = false }: TopicChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={completed ? `${topic.shortName}, completed today` : topic.shortName}
      className="flex min-h-15 items-center justify-between gap-2 rounded-2xl border border-border bg-surface px-4 py-3 text-left transition hover:bg-sand active:scale-[0.98]"
    >
      <span>
        <span className="block font-bold leading-tight">{topic.shortName}</span>
        <span className="mt-0.5 block text-sm leading-snug text-text-dim">{topic.description}</span>
      </span>
      {completed && (
        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-correct text-ink">
          <Check size={15} strokeWidth={3} aria-hidden />
        </span>
      )}
    </button>
  );
}
