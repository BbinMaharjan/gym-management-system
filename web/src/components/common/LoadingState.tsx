interface LoadingStateProps {
  label?: string;
  fullPage?: boolean;
}

export default function LoadingState({
  label = "Loading",
  fullPage = false,
}: LoadingStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center gap-5 ${
        fullPage ? "min-h-[70vh] pt-24" : "py-24"
      }`}
      role="status"
      aria-live="polite"
    >
      <div
        className="h-10 w-10 animate-spin rounded-full border-2 border-white/15 border-t-accent"
        aria-hidden="true"
      />
      <span className="text-[11px] font-semibold tracking-[0.28em] text-muted uppercase">
        {label}
      </span>
    </div>
  );
}
