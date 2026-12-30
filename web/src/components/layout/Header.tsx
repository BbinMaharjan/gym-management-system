"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Dumbbell, Menu } from "lucide-react";
import CTAButton from "@/components/common/CTAButton";
import AppImage from "@/components/common/AppImage";
import MobileNavigation from "./MobileNavigation";
import { NAV_LINKS } from "@/utils/defaults";
import { FALLBACK_IMAGES } from "@/utils/fallbacks";
import type { SiteSettings } from "@/types";

interface HeaderProps {
  settings: SiteSettings;
}

export default function Header({ settings }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === "/";

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const solid = scrolled || !isHome;
  const gymName = settings.gymName || "Gym";
  const ctaUrl = settings.banner.primaryCtaUrl || "/membership";
  const ctaText = settings.banner.primaryCtaText || "Join Now";

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
          solid
            ? "border-b border-white/10 bg-ink/92 backdrop-blur-md"
            : "border-b border-transparent bg-transparent"
        }`}
      >
        <div
          className={`mx-auto flex w-full max-w-7xl items-center justify-between px-5 transition-all duration-500 sm:px-8 lg:px-10 ${
            solid ? "h-[72px]" : "h-[88px]"
          }`}
        >
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5"
            aria-label={`${gymName} home`}
          >
            {settings.logo ? (
              <span className="relative h-10 w-36">
                <AppImage
                  src={settings.logo}
                  fallback={FALLBACK_IMAGES.og}
                  alt={`${gymName} logo`}
                  fill
                  priority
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

          <nav aria-label="Primary navigation" className="hidden lg:block">
            <ul className="flex items-center gap-8">
              {NAV_LINKS.map((link) => {
                const active = isActive(link.href);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className={`relative py-2 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors duration-300 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:bg-accent after:transition-transform after:duration-300 ${
                        active
                          ? "text-white after:scale-x-100"
                          : "text-white/65 after:scale-x-0 hover:text-white hover:after:scale-x-100"
                      }`}
                      aria-current={active ? "page" : undefined}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-3">
            <CTAButton
              href={ctaUrl}
              size="sm"
              arrow={false}
              className="hidden lg:inline-flex"
            >
              {ctaText}
            </CTAButton>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-11 w-11 items-center justify-center border border-white/15 text-white transition-colors hover:border-accent hover:text-accent lg:hidden"
            >
              <Menu size={20} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <MobileNavigation
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        settings={settings}
      />
    </>
  );
}
