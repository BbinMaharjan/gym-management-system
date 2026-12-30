import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import AppImage from "@/components/common/AppImage";
import CTAButton from "@/components/common/CTAButton";
import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import ProgramsSection from "@/features/website/programs/ProgramsSection";
import { getProgram, getPrograms } from "@/services/website.server";
import { FALLBACK_IMAGES } from "@/utils/fallbacks";

export const dynamic = "force-dynamic";

interface ProgramPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: ProgramPageProps): Promise<Metadata> {
  const { slug } = await params;
  const program = await getProgram(slug);
  if (!program) notFound();
  return {
    title: program.name,
    description: program.description,
    openGraph: {
      title: program.name,
      description: program.description,
      images: program.image ? [program.image] : undefined,
    },
  };
}

export default async function ProgramDetailPage({ params }: ProgramPageProps) {
  const { slug } = await params;
  const [program, allPrograms] = await Promise.all([
    getProgram(slug),
    getPrograms(),
  ]);

  if (!program) notFound();

  const related = (allPrograms ?? [])
    .filter((item) => item._id !== program._id)
    .slice(0, 3);

  return (
    <div className="bg-ink">
      <section className="relative overflow-hidden border-b border-white/8 bg-surface pt-32 pb-20 md:pt-40 md:pb-28">
        <div
          className="bg-grid pointer-events-none absolute inset-0 opacity-50"
          aria-hidden="true"
        />
        <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
          <Link
            href="/programs"
            className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-muted transition-colors hover:text-accent"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            All Programs
          </Link>

          <div className="mt-8 grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <span className="eyebrow mb-5">Training Program</span>
              <h1 className="display-title text-[clamp(3.25rem,7.5vw,6.5rem)] text-white">
                {program.name}
              </h1>
              {program.description && (
                <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
                  {program.description}
                </p>
              )}
              <div className="mt-9 flex flex-wrap gap-4">
                <CTAButton href="/membership">Join Now</CTAButton>
                <CTAButton href="/contact" variant="outline">
                  Ask A Question
                </CTAButton>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <div className="relative aspect-[5/4] overflow-hidden border border-white/10 bg-card">
                <AppImage
                  src={program.image}
                  fallback={FALLBACK_IMAGES.program}
                  alt={program.name}
                  fill
                  priority
                  sizes="(min-width: 1024px) 50vw, 92vw"
                  className="object-cover"
                />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {program.details && (
        <section className="bg-ink py-20 md:py-28">
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
            <div className="grid gap-10 lg:grid-cols-12">
              <Reveal className="lg:col-span-4">
                <SectionHeading eyebrow="Program Details" title="What To Expect" />
              </Reveal>
              <Reveal delay={0.1} className="lg:col-span-8">
                <p className="whitespace-pre-line text-[17px] leading-[1.9] text-white/80">
                  {program.details}
                </p>
              </Reveal>
            </div>
          </div>
        </section>
      )}

      {related.length > 0 && (
        <div className="border-t border-white/8">
          <ProgramsSection programs={related} />
        </div>
      )}
    </div>
  );
}
