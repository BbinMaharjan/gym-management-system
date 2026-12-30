import CTAButton from "@/components/common/CTAButton";
import Reveal from "@/components/common/Reveal";
import AppImage from "@/components/common/AppImage";
import { FALLBACK_IMAGES } from "@/utils/fallbacks";
import type { SiteSettings } from "@/types";

interface FinalCTAProps {
  finalCta: SiteSettings["finalCta"];
}

export default function FinalCTA({ finalCta }: FinalCTAProps) {
  if (!finalCta.heading && !finalCta.description) return null;

  return (
    <section id="final-cta" className="relative overflow-hidden bg-ink py-28 md:py-36">
      <AppImage
        src={finalCta.backgroundImage}
        fallback={FALLBACK_IMAGES.cta}
        alt=""
        fill
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-black/70" aria-hidden="true" />
      <div
        className="absolute inset-0 bg-gradient-to-r from-ink via-ink/60 to-transparent"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal className="max-w-3xl">
          <span className="eyebrow mb-6">Get Started</span>
          <h2 className="display-title text-[clamp(3rem,7vw,6.5rem)] text-white">
            {finalCta.heading || "Ready To Start?"}
          </h2>
          {finalCta.description && (
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
              {finalCta.description}
            </p>
          )}
          <div className="mt-9 flex flex-wrap gap-4">
            {finalCta.primaryCtaText && (
              <CTAButton href={finalCta.primaryCtaUrl || "/membership"}>
                {finalCta.primaryCtaText}
              </CTAButton>
            )}
            {finalCta.secondaryCtaText && (
              <CTAButton
                href={finalCta.secondaryCtaUrl || "/contact"}
                variant="outline"
              >
                {finalCta.secondaryCtaText}
              </CTAButton>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
