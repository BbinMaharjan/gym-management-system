"use client";

import ErrorState from "@/components/common/ErrorState";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="bg-ink">
      <ErrorState
        title="Something went wrong"
        description="An unexpected error occurred while loading this page. Please try again."
        onRetry={reset}
      />
    </div>
  );
}
