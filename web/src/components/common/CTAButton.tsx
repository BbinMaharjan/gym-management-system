import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ReactNode } from "react";
import { isExternalUrl } from "@/utils/format";

interface CTAButtonProps {
  href: string;
  children: ReactNode;
  variant?: "primary" | "outline";
  size?: "md" | "sm";
  className?: string;
  arrow?: boolean;
  ariaLabel?: string;
}

export default function CTAButton({
  href,
  children,
  variant = "primary",
  size = "md",
  className = "",
  arrow = true,
  ariaLabel,
}: CTAButtonProps) {
  const classes = `btn ${variant === "primary" ? "btn-primary" : "btn-outline"} ${
    size === "sm" ? "btn-sm" : ""
  } ${className}`.trim();

  const content = (
    <>
      <span>{children}</span>
      {arrow && <ArrowUpRight size={15} strokeWidth={2.4} aria-hidden="true" />}
    </>
  );

  if (isExternalUrl(href)) {
    const isHttp = /^https?:/i.test(href.trim());
    return (
      <a
        href={href}
        className={classes}
        aria-label={ariaLabel}
        {...(isHttp ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      >
        {content}
      </a>
    );
  }

  return (
    <Link href={href || "#"} className={classes} aria-label={ariaLabel}>
      {content}
    </Link>
  );
}
