import { Quote, Star } from "lucide-react";
import AppImage from "@/components/common/AppImage";
import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import { FALLBACK_IMAGES } from "@/utils/fallbacks";
import type { Testimonial } from "@/types";

interface TestimonialsSectionProps {
  testimonials: Testimonial[];
}

export default function TestimonialsSection({
  testimonials,
}: TestimonialsSectionProps) {
  if (testimonials.length === 0) return null;

  return (
    <section
      id="testimonials"
      className="border-y border-white/8 bg-surface py-24 md:py-32"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal>
          <SectionHeading
            eyebrow="Testimonials"
            title="Member Stories"
            description="Real words from members who show up and put in the work."
          />
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((testimonial, index) => {
            const rating = Math.max(0, Math.min(5, Math.round(testimonial.rating || 5)));
            return (
              <Reveal key={testimonial._id} delay={(index % 3) * 0.08}>
                <figure className="flex h-full flex-col border border-white/10 bg-card p-7">
                  <div className="flex items-center justify-between">
                    <Quote
                      size={30}
                      className="text-accent/70"
                      aria-hidden="true"
                    />
                    <div
                      className="flex items-center gap-0.5"
                      role="img"
                      aria-label={`${rating} out of 5 stars`}
                    >
                      {Array.from({ length: 5 }).map((_, starIndex) => (
                        <Star
                          key={starIndex}
                          size={14}
                          className={
                            starIndex < rating
                              ? "fill-accent text-accent"
                              : "text-white/20"
                          }
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                  </div>

                  <blockquote className="mt-5 flex-1 text-[15px] leading-relaxed text-white/85">
                    <p>&ldquo;{testimonial.message}&rdquo;</p>
                  </blockquote>

                  <figcaption className="mt-7 flex items-center gap-3 border-t border-white/10 pt-5">
                    {testimonial.image ? (
                      <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-surface">
                        <AppImage
                          src={testimonial.image}
                          fallback={FALLBACK_IMAGES.trainer}
                          alt={testimonial.name}
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      </span>
                    ) : (
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent font-display text-xl text-ink">
                        {testimonial.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <div>
                      <div className="text-sm font-bold text-white">
                        {testimonial.name}
                      </div>
                      <div className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
                        Member
                      </div>
                    </div>
                  </figcaption>
                </figure>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
