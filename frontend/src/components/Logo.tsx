/** The wordmark. Sizes with the text around it. */
export function Logo({ className = "text-2xl" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-[0.3em] leading-none font-extrabold tracking-tight ${className}`}>
      <svg viewBox="0 0 30 20" aria-hidden className="h-[0.8em] w-auto fill-none stroke-brand">
        <path
          d="M8 4 2 10l6 6M22 4l6 6-6 6M18 2l-6 16"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      DEVLE
    </span>
  );
}
