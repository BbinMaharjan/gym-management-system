import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { formatDuration, formatPrice } from "@/utils/format";
import type { MembershipPlan } from "@/types";

interface PlanCardProps {
  plan: MembershipPlan;
  action: ReactNode;
}

export default function PlanCard({ plan, action }: PlanCardProps) {
  const featured = Boolean(plan.isFeatured);
  const features = plan.features ?? [];

  return (
    <article
      className={`relative flex h-full flex-col border p-7 transition-colors duration-500 sm:p-8 ${
        featured
          ? "border-accent bg-card"
          : "border-white/10 bg-surface hover:border-white/25"
      }`}
    >
      {featured && (
        <span className="absolute -top-3 left-7 bg-accent px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-ink">
          Featured
        </span>
      )}

      <h3 className="display-title text-[34px] leading-none text-white">
        {plan.name}
      </h3>
      <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
        {formatDuration(plan.durationInDays)}
      </p>

      <div className="mt-6 flex items-end gap-1.5">
        <span
          className={`display-title text-[52px] leading-none ${
            featured ? "text-accent" : "text-white"
          }`}
        >
          {formatPrice(plan.price)}
        </span>
        <span className="pb-1.5 text-xs text-muted">/ plan</span>
      </div>

      {plan.description && (
        <p className="mt-4 text-sm leading-relaxed text-muted">
          {plan.description}
        </p>
      )}

      {features.length > 0 && (
        <ul className="mt-6 flex flex-col gap-3 border-t border-white/10 pt-6">
          {features.map((feature, index) => (
            <li
              key={`${feature}-${index}`}
              className="flex items-start gap-3 text-sm leading-snug text-white/85"
            >
              <Check
                size={16}
                strokeWidth={2.6}
                className="mt-0.5 shrink-0 text-accent"
                aria-hidden="true"
              />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto pt-8">{action}</div>
    </article>
  );
}
