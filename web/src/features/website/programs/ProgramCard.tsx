import Link from "next/link";
import { ArrowRight } from "lucide-react";
import AppImage from "@/components/common/AppImage";
import { FALLBACK_IMAGES } from "@/utils/fallbacks";
import type { Program } from "@/types";

interface ProgramCardProps {
  program: Program;
  index?: number;
}

export default function ProgramCard({ program, index }: ProgramCardProps) {
  const href = `/programs/${program.slug}`;

  return (
    <article className="group flex h-full flex-col border border-white/10 bg-card transition-colors duration-500 hover:border-accent/50">
      <Link
        href={href}
        className="relative block aspect-[16/11] overflow-hidden bg-surface"
        aria-label={`View ${program.name} details`}
      >
        <AppImage
          src={program.image}
          fallback={FALLBACK_IMAGES.program}
          alt={program.name}
          fill
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        />
        <span
          className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent"
          aria-hidden="true"
        />
        {typeof index === "number" && (
          <span className="absolute top-4 left-4 flex h-9 min-w-9 items-center justify-center border border-white/20 bg-black/40 px-2 font-display text-lg text-white backdrop-blur-sm">
            {String(index + 1).padStart(2, "0")}
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <h3 className="display-title text-[32px] leading-none text-white transition-colors duration-300 group-hover:text-accent">
          <Link href={href}>{program.name}</Link>
        </h3>
        {program.description && (
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted">
            {program.description}
          </p>
        )}
        <div className="mt-auto pt-6">
          <Link
            href={href}
            className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-accent transition-colors hover:text-white"
          >
            View Details
            <ArrowRight
              size={14}
              className="transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>
        </div>
      </div>
    </article>
  );
}
