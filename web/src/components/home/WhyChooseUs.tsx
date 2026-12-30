import {
  Award,
  Clock,
  Dumbbell,
  HeartPulse,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  type LucideIcon,
} from "lucide-react";
import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import type { SiteSettings } from "@/types";

const ICONS: Record<string, LucideIcon> = {
  dumbbell: Dumbbell,
  users: Users,
  shield: ShieldCheck,
  target: Target,
  heart: HeartPulse,
  clock: Clock,
  award: Award,
  sparkles: Sparkles,
};

interface WhyChooseUsProps {
  whyChooseUs: SiteSettings["whyChooseUs"];
  titleFallback?: string;
}

export default function WhyChooseUs({
  whyChooseUs,
  titleFallback = "Why Train With Us",
}: WhyChooseUsProps) {
  if (!whyChooseUs.items || whyChooseUs.items.length === 0) return null;

  return (
    <section
      id="why-choose-us"
      className="relative overflow-hidden border-y border-white/8 bg-surface py-24 md:py-32"
    >
      <div
        className="bg-grid pointer-events-none absolute inset-0 opacity-50"
        aria-hidden="true"
      />
      <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal>
          <SectionHeading
            eyebrow="Why Choose Us"
            title={whyChooseUs.heading || titleFallback}
            description={whyChooseUs.subtitle}
          />
        </Reveal>

        <div className="mt-14 grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {whyChooseUs.items.map((item, index) => {
            const Icon = ICONS[item.icon] ?? Dumbbell;
            return (
              <Reveal key={`${item.title}-${index}`} delay={(index % 3) * 0.08}>
                <div className="group border-t border-white/12 pt-6 transition-colors duration-500 hover:border-accent">
                  <div className="flex items-start justify-between">
                    <span className="flex h-11 w-11 items-center justify-center border border-accent/30 bg-accent/10 text-accent transition-colors duration-500 group-hover:bg-accent group-hover:text-ink">
                      <Icon size={20} strokeWidth={2} aria-hidden="true" />
                    </span>
                    <span className="font-display text-2xl leading-none text-white/15">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-bold tracking-tight text-white">
                    {item.title}
                  </h3>
                  {item.description && (
                    <p className="mt-2.5 text-sm leading-relaxed text-muted">
                      {item.description}
                    </p>
                  )}
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
