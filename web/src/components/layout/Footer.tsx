import Link from "next/link";
import { Clock, Dumbbell, Mail, MapPin, Phone } from "lucide-react";
import AppImage from "@/components/common/AppImage";
import SocialLinks from "@/components/common/SocialLinks";
import { NAV_LINKS } from "@/utils/defaults";
import { FALLBACK_IMAGES } from "@/utils/fallbacks";
import type { Program, SiteSettings } from "@/types";

interface FooterProps {
  settings: SiteSettings;
  programs: Program[];
}

export default function Footer({ settings, programs }: FooterProps) {
  const gymName = settings.gymName || "Gym";
  const year = new Date().getFullYear();
  const copyright =
    settings.footer.copyright || `© ${year} ${gymName}. All rights reserved.`;
  const hasContact =
    settings.contact.address ||
    settings.contact.phone ||
    settings.contact.email ||
    settings.openingHours.length > 0;

  return (
    <footer className="border-t border-white/8 bg-ink">
      <div className="mx-auto w-full max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.5fr_0.7fr_0.9fr_1.2fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              {settings.logo ? (
                <span className="relative h-10 w-36">
                  <AppImage
                    src={settings.logo}
                    fallback={FALLBACK_IMAGES.og}
                    alt={`${gymName} logo`}
                    fill
                    sizes="144px"
                    className="object-contain object-left"
                  />
                </span>
              ) : (
                <>
                  <span className="flex h-10 w-10 items-center justify-center bg-accent text-ink">
                    <Dumbbell size={21} strokeWidth={2.4} aria-hidden="true" />
                  </span>
                  <span className="font-display text-[26px] leading-none tracking-[0.04em] text-white">
                    {gymName}
                  </span>
                </>
              )}
            </Link>
            {settings.footer.description && (
              <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted">
                {settings.footer.description}
              </p>
            )}
            <SocialLinks links={settings.socialLinks} className="mt-6" />
          </div>

          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.24em] text-white">
              Explore
            </h3>
            <ul className="mt-5 flex flex-col gap-3">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted transition-colors hover:text-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-[11px] font-bold uppercase tracking-[0.24em] text-white">
              Programs
            </h3>
            <ul className="mt-5 flex flex-col gap-3">
              {programs.length > 0 ? (
                programs.slice(0, 6).map((program) => (
                  <li key={program._id}>
                    <Link
                      href={`/programs/${program.slug}`}
                      className="text-sm text-muted transition-colors hover:text-accent"
                    >
                      {program.name}
                    </Link>
                  </li>
                ))
              ) : (
                <li>
                  <Link
                    href="/programs"
                    className="text-sm text-muted transition-colors hover:text-accent"
                  >
                    View Programs
                  </Link>
                </li>
              )}
              {programs.length > 6 && (
                <li>
                  <Link
                    href="/programs"
                    className="text-[11px] font-semibold uppercase tracking-[0.16em] text-accent"
                  >
                    View all
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {hasContact && (
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-[0.24em] text-white">
                Visit / Contact
              </h3>
              <ul className="mt-5 flex flex-col gap-4 text-sm text-muted">
                {settings.contact.address && (
                  <li className="flex gap-3">
                    <MapPin size={17} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                    <span>{settings.contact.address}</span>
                  </li>
                )}
                {settings.contact.phone && (
                  <li className="flex gap-3">
                    <Phone size={17} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                    <a
                      href={`tel:${settings.contact.phone}`}
                      className="transition-colors hover:text-accent"
                    >
                      {settings.contact.phone}
                    </a>
                  </li>
                )}
                {settings.contact.email && (
                  <li className="flex gap-3">
                    <Mail size={17} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                    <a
                      href={`mailto:${settings.contact.email}`}
                      className="break-all transition-colors hover:text-accent"
                    >
                      {settings.contact.email}
                    </a>
                  </li>
                )}
                {settings.openingHours.length > 0 && (
                  <li className="flex gap-3">
                    <Clock size={17} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />
                    <div className="flex flex-col gap-1.5">
                      {settings.openingHours.map((entry, index) => (
                        <div key={index} className="flex flex-col">
                          <span className="text-white/85">{entry.days}</span>
                          <span className="text-xs text-muted">{entry.hours}</span>
                        </div>
                      ))}
                    </div>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-white/8">
        <div className="mx-auto w-full max-w-7xl px-5 py-6 text-xs text-muted sm:px-8 lg:px-10">
          <p>{copyright}</p>
        </div>
      </div>
    </footer>
  );
}
