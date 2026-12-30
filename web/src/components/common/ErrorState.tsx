"use client";

import { AlertTriangle, RotateCcw } from "lucide-react";

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export default function ErrorState({
  title = "Something went wrong",
  description = "We couldn't load this content right now. Please try again in a moment.",
  onRetry,
  retryLabel = "Try again",
}: ErrorStateProps) {
  return (
    <section className="flex min-h-[55vh] items-center justify-center px-5 py-24">
      <div className="form-panel flex max-w-lg flex-col items-center px-8 py-12 text-center">
        <span className="mb-6 flex h-12 w-12 items-center justify-center border border-accent/30 bg-accent/10 text-accent">
          <AlertTriangle size={22} aria-hidden="true" />
        </span>
        <h1 className="display-title text-4xl text-white">{title}</h1>
        <p className="mt-4 text-sm leading-relaxed text-muted">{description}</p>
        {onRetry && (
          <button type="button" className="btn btn-primary mt-8" onClick={onRetry}>
            <RotateCcw size={15} aria-hidden="true" />
            {retryLabel}
          </button>
        )}
      </div>
    </section>
  );
}
