"use client";

import Link from "next/link";
import { Drawer } from "antd";
import { Dumbbell, X } from "lucide-react";
import CTAButton from "@/components/common/CTAButton";
import AppImage from "@/components/common/AppImage";
import SocialLinks from "@/components/common/SocialLinks";
import { NAV_LINKS } from "@/utils/defaults";
import type { SiteSettings } from "@/types";

interface MobileNavigationProps {
  open: boolean;
  onClose: () => void;
  settings: SiteSettings;
}

export default function MobileNavigation({
  open,
  onClose,
  settings,
}: MobileNavigationProps) {
  const gymName = settings.gymName || "Gym";
  const ctaUrl = settings.banner.primaryCtaUrl || "/membership";
  const ctaText = settings.banner.primaryCtaText || "Join Now";

  return (
    <Drawer
      placement="right"
      open={open}
      onClose={onClose}
      width={320}
      closable={false}
      title={
        <div className="flex items-center gap-2.5">
          {settings.logo ? (
            <span className="relative h-8 w-28">
              <AppImage
                src={settings.logo}
                fallback=""
                alt={`${gymName} logo`}
                fill
                className="object-contain object-left"
              />
            </span>
          ) : (
            <>
              <span className="flex h-9 w-9 items-center justify-center bg-accent text-ink">
                <Dumbbell size={18} aria-hidden="true" />
              </span>
              <span className="font-display text-2xl tracking-wide text-white">
                {gymName}
              </span>
            </>
          )}
        </div>
      }
      extra={
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="flex h-10 w-10 items-center justify-center border border-white/12 text-white/80 transition-colors hover:border-accent hover:text-accent"
        >
          <X size={18} aria-hidden="true" />
        </button>
      }
      styles={{ body: { padding: 0, background: "#101110" } }}
    >
      <nav aria-label="Mobile navigation" className="flex flex-col px-6 pt-4">
        {NAV_LINKS.map((link, index) => (
          <Link
            key={link.href}
            href={link.href}
            onClick={onClose}
            className="group flex items-center justify-between border-b border-white/8 py-4"
          >
            <span className="font-display text-[28px] uppercase tracking-wide text-white transition-colors group-hover:text-accent">
              {link.label}
            </span>
            <span className="text-[10px] font-semibold tracking-[0.2em] text-white/30">
              0{index + 1}
            </span>
          </Link>
        ))}
      </nav>

      <div className="px-6 pt-8">
        <CTAButton href={ctaUrl} className="w-full" arrow={false}>
          {ctaText}
        </CTAButton>
        <SocialLinks links={settings.socialLinks} className="mt-8" />

        {(settings.contact.phone || settings.contact.email) && (
          <div className="mt-8 flex flex-col gap-1.5 text-sm text-muted">
            {settings.contact.phone && (
              <a
                href={`tel:${settings.contact.phone}`}
                className="transition-colors hover:text-accent"
              >
                {settings.contact.phone}
              </a>
            )}
            {settings.contact.email && (
              <a
                href={`mailto:${settings.contact.email}`}
                className="transition-colors hover:text-accent"
              >
                {settings.contact.email}
              </a>
            )}
          </div>
        )}
      </div>
    </Drawer>
  );
}
