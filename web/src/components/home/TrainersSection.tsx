import { Facebook, Instagram, Linkedin, Twitter } from "lucide-react";
import AppImage from "@/components/common/AppImage";
import CTAButton from "@/components/common/CTAButton";
import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import { FALLBACK_IMAGES } from "@/utils/fallbacks";
import type { Trainer } from "@/types";

interface TrainersSectionProps {
  trainers: Trainer[];
  limit?: number;
  showHeading?: boolean;
  showViewAll?: boolean;
}

export default function TrainersSection({
  trainers,
  limit,
  showHeading = true,
  showViewAll = false,
}: TrainersSectionProps) {
  if (trainers.length === 0) return null;
  const visible = typeof limit === "number" ? trainers.slice(0, limit) : trainers;

  return (
    <section id="trainers" className="bg-ink py-24 md:py-32">
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        {showHeading && (
          <Reveal>
            <SectionHeading
              eyebrow="Our Team"
              title="Meet The Trainers"
              description="Certified coaches who bring expertise, energy and a genuine investment in your progress."
              action={
                showViewAll ? (
                  <CTAButton href="/trainers" variant="outline" size="sm">
                    All Trainers
                  </CTAButton>
                ) : undefined
              }
            />
          </Reveal>
        )}

        <div
          className={`grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4 ${
            showHeading ? "mt-14" : ""
          }`}
        >
          {visible.map((trainer, index) => {
            const socials = [
              {
                key: "instagram",
                label: "Instagram",
                href: trainer.socialLinks?.instagram,
                Icon: Instagram,
              },
              {
                key: "facebook",
                label: "Facebook",
                href: trainer.socialLinks?.facebook,
                Icon: Facebook,
              },
              {
                key: "twitter",
                label: "Twitter / X",
                href: trainer.socialLinks?.twitter,
                Icon: Twitter,
              },
              {
                key: "linkedin",
                label: "LinkedIn",
                href: trainer.socialLinks?.linkedin,
                Icon: Linkedin,
              },
            ].filter((social) => Boolean(social.href?.trim()));

            return (
              <Reveal key={trainer._id} delay={(index % 4) * 0.08}>
                <article className="group">
                  <div className="relative aspect-[3/4] overflow-hidden border border-white/10 bg-card">
                    <AppImage
                      src={trainer.image}
                      fallback={FALLBACK_IMAGES.trainer}
                      alt={trainer.name}
                      fill
                      sizes="(min-width: 1024px) 23vw, (min-width: 640px) 45vw, 92vw"
                      className="object-cover grayscale-[35%] transition-all duration-700 ease-out group-hover:scale-[1.03] group-hover:grayscale-0"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent"
                      aria-hidden="true"
                    />
                    {trainer.experience && (
                      <span className="absolute top-4 right-4 border border-white/20 bg-black/45 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur-sm">
                        {trainer.experience}
                      </span>
                    )}
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <h3 className="display-title text-[30px] leading-none text-white transition-colors group-hover:text-accent">
                        {trainer.name}
                      </h3>
                      {trainer.specialization && (
                        <p className="mt-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-accent">
                          {trainer.specialization}
                        </p>
                      )}
                    </div>
                  </div>

                  {trainer.bio && (
                    <p className="mt-4 line-clamp-3 text-sm leading-relaxed text-muted">
                      {trainer.bio}
                    </p>
                  )}

                  {socials.length > 0 && (
                    <div className="mt-4 flex items-center gap-2">
                      {socials.map(({ key, label, href, Icon }) => (
                        <a
                          key={key}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`${trainer.name} on ${label}`}
                          className="flex h-8 w-8 items-center justify-center border border-white/12 text-white/60 transition-colors hover:border-accent hover:text-accent"
                        >
                          <Icon size={14} aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  )}
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
