import CTAButton from "@/components/common/CTAButton";
import SectionHeading from "@/components/common/SectionHeading";
import Reveal from "@/components/common/Reveal";
import AppImage from "@/components/common/AppImage";
import { FALLBACK_IMAGES } from "@/utils/fallbacks";
import type { SiteSettings } from "@/types";

interface AboutSectionProps {
  about: SiteSettings["about"];
  showCta?: boolean;
  eyebrowFallback?: string;
}

export default function AboutSection({
  about,
  showCta = true,
  eyebrowFallback = "Who We Are",
}: AboutSectionProps) {
  const hasStats = about.stats && about.stats.length > 0;

  return (
    <section id="about" className="relative overflow-hidden bg-ink py-24 md:py-32">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid items-center gap-16 lg:grid-cols-12 lg:gap-12">
          <Reveal className="lg:col-span-6">
            <div className="relative mx-auto max-w-lg pb-14 pr-4 lg:mx-0">
              <div className="relative aspect-[4/5] w-[84%] overflow-hidden border border-white/10 bg-card">
                <AppImage
                  src={about.image}
                  fallback={FALLBACK_IMAGES.about}
                  alt={about.heading || "Inside our gym"}
                  fill
                  sizes="(min-width: 1024px) 36vw, 80vw"
                  className="object-cover"
                />
              </div>
              <div className="absolute right-0 bottom-0 aspect-[3/4] w-[46%] overflow-hidden border-4 border-ink bg-card">
                <AppImage
                  src={about.secondaryImage}
                  fallback={FALLBACK_IMAGES.aboutSecondary}
                  alt="Training at the gym"
                  fill
                  sizes="(min-width: 1024px) 20vw, 45vw"
                  className="object-cover"
                />
              </div>
              <div
                className="absolute top-8 -left-4 hidden h-28 w-1 bg-accent lg:block"
                aria-hidden="true"
              />
            </div>
          </Reveal>

          <div className="lg:col-span-6">
            <Reveal>
              <SectionHeading
                eyebrow={about.eyebrow || eyebrowFallback}
                title={about.heading || "About Our Gym"}
                description={about.description}
              />
            </Reveal>

            {(about.mission || about.vision) && (
              <Reveal delay={0.1}>
                <div className="mt-10 grid gap-7 sm:grid-cols-2">
                  {about.mission && (
                    <div className="border-t border-white/12 pt-5">
                      <h3 className="text-[11px] font-bold uppercase tracking-[0.24em] text-accent">
                        Our Mission
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-muted">
                        {about.mission}
                      </p>
                    </div>
                  )}
                  {about.vision && (
                    <div className="border-t border-white/12 pt-5">
                      <h3 className="text-[11px] font-bold uppercase tracking-[0.24em] text-accent">
                        Our Vision
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-muted">
                        {about.vision}
                      </p>
                    </div>
                  )}
                </div>
              </Reveal>
            )}

            {hasStats && (
              <Reveal delay={0.15}>
                <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-white/10 pt-8 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4">
                  {about.stats.map((stat, index) => (
                    <div key={`${stat.label}-${index}`}>
                      <dt className="sr-only">{stat.label}</dt>
                      <dd className="display-title text-4xl text-white sm:text-5xl">
                        {stat.value}
                      </dd>
                      <dd className="mt-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">
                        {stat.label}
                      </dd>
                    </div>
                  ))}
                </dl>
              </Reveal>
            )}

            {showCta && about.ctaText && (
              <Reveal delay={0.2}>
                <div className="mt-10">
                  <CTAButton href={about.ctaUrl || "/about"}>
                    {about.ctaText}
                  </CTAButton>
                </div>
              </Reveal>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
