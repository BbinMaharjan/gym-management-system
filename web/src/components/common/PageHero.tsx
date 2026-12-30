import type { ReactNode } from "react";

interface PageHeroProps {
  eyebrow?: string;
  title: string;
  description?: string;
  children?: ReactNode;
}

export default function PageHero({
  eyebrow,
  title,
  description,
  children,
}: PageHeroProps) {
  return (
    <section className="relative overflow-hidden border-b border-white/8 bg-surface pt-36 pb-16 sm:pt-40 md:pb-24">
      <div className="bg-grid pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -top-24 right-[-10%] h-72 w-72 rounded-full bg-accent/10 blur-[120px]"
        aria-hidden="true"
      />
      <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        {eyebrow && <span className="eyebrow mb-5">{eyebrow}</span>}
        <h1 className="display-title max-w-5xl text-[clamp(3.25rem,8vw,6.75rem)] text-white">
          {title}
        </h1>
        {description && (
          <p className="mt-6 max-w-2xl text-[17px] leading-relaxed text-muted">
            {description}
          </p>
        )}
        {children && <div className="mt-9 flex flex-wrap gap-4">{children}</div>}
      </div>
    </section>
  );
}
