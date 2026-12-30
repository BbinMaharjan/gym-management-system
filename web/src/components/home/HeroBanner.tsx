"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import CTAButton from "@/components/common/CTAButton";
import AppImage from "@/components/common/AppImage";
import { FALLBACK_IMAGES } from "@/utils/fallbacks";
import type { SiteSettings } from "@/types";

interface HeroBannerProps {
  banner: SiteSettings["banner"];
  gymName: string;
}

export default function HeroBanner({ banner, gymName }: HeroBannerProps) {
  const prefersReduced = useReducedMotion();
  const heading = banner.heading || gymName || "Welcome";
  const hasPrimary = Boolean(banner.primaryCtaText);
  const hasSecondary = Boolean(banner.secondaryCtaText);

  return (
    <section
      className="relative flex min-h-[100svh] items-center overflow-hidden bg-ink pt-28 pb-24"
      aria-label="Hero"
    >
      <motion.div
        className="absolute inset-0"
        initial={prefersReduced ? false : { scale: 1.08 }}
        animate={{ scale: 1 }}
        transition={{ duration: 1.8, ease: [0.22, 1, 0.36, 1] }}
      >
        <AppImage
          src={banner.image}
          fallback={FALLBACK_IMAGES.hero}
          alt={heading}
          fill
          priority
          sizes="100vw"
          quality={85}
          className="object-cover object-center"
        />
      </motion.div>

      <div
        className="absolute inset-0 bg-gradient-to-r from-ink via-ink/80 to-ink/25"
        aria-hidden="true"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-ink via-transparent to-black/40"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <motion.div
          className="max-w-4xl"
          initial={prefersReduced ? false : { opacity: 0, y: 32 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          {banner.eyebrow && (
            <span className="eyebrow mb-6">{banner.eyebrow}</span>
          )}

          <h1 className="display-title text-[clamp(3.5rem,10.5vw,8.75rem)] text-white">
            {heading}
          </h1>

          {banner.subtitle && (
            <p className="mt-5 font-display text-[clamp(1.5rem,2.6vw,2.25rem)] uppercase tracking-[0.06em] text-accent">
              {banner.subtitle}
            </p>
          )}

          {banner.description && (
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/75 sm:text-lg">
              {banner.description}
            </p>
          )}

          {(hasPrimary || hasSecondary) && (
            <div className="mt-9 flex flex-wrap gap-4">
              {hasPrimary && (
                <CTAButton href={banner.primaryCtaUrl || "/membership"}>
                  {banner.primaryCtaText}
                </CTAButton>
              )}
              {hasSecondary && (
                <CTAButton
                  href={banner.secondaryCtaUrl || "/programs"}
                  variant="outline"
                >
                  {banner.secondaryCtaText}
                </CTAButton>
              )}
            </div>
          )}
        </motion.div>
      </div>

      <a
        href="#home-content"
        className="group absolute bottom-6 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-white/50 transition-colors hover:text-accent md:flex"
        aria-label="Scroll to content"
      >
        <span className="text-[9px] font-semibold uppercase tracking-[0.3em]">
          Scroll
        </span>
        {prefersReduced ? (
          <ChevronDown size={16} aria-hidden="true" />
        ) : (
          <motion.span
            animate={{ y: [0, 7, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
          >
            <ChevronDown size={18} aria-hidden="true" />
          </motion.span>
        )}
      </a>
    </section>
  );
}
