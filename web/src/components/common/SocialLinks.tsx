import {
  Facebook,
  Instagram,
  Linkedin,
  Music2,
  Twitter,
  Youtube,
} from "lucide-react";
import type { SiteSettings } from "@/types";

const SOCIALS = [
  { key: "facebook", label: "Facebook", Icon: Facebook },
  { key: "instagram", label: "Instagram", Icon: Instagram },
  { key: "twitter", label: "Twitter / X", Icon: Twitter },
  { key: "youtube", label: "YouTube", Icon: Youtube },
  { key: "linkedin", label: "LinkedIn", Icon: Linkedin },
  { key: "tiktok", label: "TikTok", Icon: Music2 },
] as const;

interface SocialLinksProps {
  links: SiteSettings["socialLinks"];
  className?: string;
  size?: number;
}

export default function SocialLinks({
  links,
  className = "",
  size = 16,
}: SocialLinksProps) {
  const available = SOCIALS.filter(
    (social) => links && links[social.key]?.trim()
  );

  if (available.length === 0) return null;

  return (
    <ul className={`flex flex-wrap items-center gap-2.5 ${className}`}>
      {available.map(({ key, label, Icon }) => (
        <li key={key}>
          <a
            href={links[key]}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={label}
            className="flex h-10 w-10 items-center justify-center border border-white/12 text-white/70 transition-colors duration-300 hover:border-accent hover:bg-accent hover:text-ink"
          >
            <Icon size={size} strokeWidth={1.9} aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
