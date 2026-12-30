"use client";

import { useState } from "react";
import Image from "next/image";
import { isLocalHttpUrl, resolveMediaUrl } from "@/utils/media";

interface AppImageProps {
  src?: string | null;
  fallback: string;
  alt: string;
  fill?: boolean;
  width?: number;
  height?: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
  quality?: number;
}

export default function AppImage({
  src,
  fallback,
  alt,
  fill = false,
  width = 1200,
  height = 800,
  className,
  sizes,
  priority = false,
  quality = 80,
}: AppImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const resolved = resolveMediaUrl(src) || fallback;
  const displaySrc = failedSrc === resolved ? fallback : resolved;
  const needsUnoptimized =
    (displaySrc.startsWith("http://") && !isLocalHttpUrl(displaySrc)) ||
    displaySrc.startsWith("data:");

  if (!displaySrc) return null;

  const shared = {
    src: displaySrc,
    alt,
    className,
    sizes: fill ? sizes || "100vw" : sizes,
    priority,
    quality,
    unoptimized: needsUnoptimized,
    onError: () => setFailedSrc(resolved),
  };

  if (fill) {
    return <Image {...shared} alt={alt} fill />;
  }

  return <Image {...shared} alt={alt} width={width} height={height} />;
}
