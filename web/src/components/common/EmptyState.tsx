import type { ReactNode } from "react";
import { Dumbbell } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
}

export default function EmptyState({
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="form-panel flex flex-col items-center px-6 py-16 text-center">
      <span className="mb-5 flex h-12 w-12 items-center justify-center border border-white/10 bg-white/5 text-accent">
        <Dumbbell size={22} aria-hidden="true" />
      </span>
      <h3 className="display-title text-3xl text-white">{title}</h3>
      {description && (
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
          {description}
        </p>
      )}
      {action && <div className="mt-7">{action}</div>}
    </div>
  );
}
