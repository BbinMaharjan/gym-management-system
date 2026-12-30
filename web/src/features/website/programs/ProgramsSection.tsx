import CTAButton from "@/components/common/CTAButton";
import EmptyState from "@/components/common/EmptyState";
import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import ProgramCard from "./ProgramCard";
import type { Program } from "@/types";

interface ProgramsSectionProps {
  programs: Program[];
  limit?: number;
  showHeading?: boolean;
  showViewAll?: boolean;
}

export default function ProgramsSection({
  programs,
  limit,
  showHeading = true,
  showViewAll = false,
}: ProgramsSectionProps) {
  const visible = typeof limit === "number" ? programs.slice(0, limit) : programs;

  if (programs.length === 0) {
    return (
      <section id="programs" className="bg-ink py-24 md:py-32">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
          <EmptyState
            title="Programs coming soon"
            description="Our training programs will be published here shortly."
          />
        </div>
      </section>
    );
  }

  return (
    <section id="programs" className="bg-ink py-24 md:py-32">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        {showHeading && (
          <Reveal>
            <SectionHeading
              eyebrow="Training Programs"
              title="Programs Built For Results"
              description="Choose a training path and get the structure, coaching and environment to make it stick."
              action={
                showViewAll ? (
                  <CTAButton href="/programs" variant="outline" size="sm">
                    All Programs
                  </CTAButton>
                ) : undefined
              }
            />
          </Reveal>
        )}

        <div
          className={`grid gap-6 md:grid-cols-2 lg:grid-cols-3 ${
            showHeading ? "mt-14" : ""
          }`}
        >
          {visible.map((program, index) => (
            <Reveal key={program._id} delay={(index % 3) * 0.08}>
              <ProgramCard program={program} index={index} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
