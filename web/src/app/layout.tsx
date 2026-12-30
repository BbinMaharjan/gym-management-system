import type { CSSProperties } from "react";
import type { Metadata, Viewport } from "next";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import "./globals.css";
import QueryProvider from "@/providers/QueryProvider";
import AntdProvider from "@/providers/AntdProvider";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { getPrograms, getSettings } from "@/services/website.server";
import { EMPTY_SETTINGS } from "@/utils/defaults";
import { FALLBACK_IMAGES } from "@/utils/fallbacks";
import { resolveMediaUrl } from "@/utils/media";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = (await getSettings()) ?? EMPTY_SETTINGS;
  const gymName = settings.gymName || "Gym & Fitness";
  const title = settings.seo.title || `${gymName} — Premium Gym & Fitness`;
  const description =
    settings.seo.description ||
    `Train with purpose at ${gymName}. Explore our programs, trainers, membership plans and facilities.`;
  const ogImage =
    resolveMediaUrl(settings.seo.ogImage) || FALLBACK_IMAGES.og;
  const favicon = resolveMediaUrl(settings.favicon);
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3001";

  const keywords = settings.seo.keywords
    ? settings.seo.keywords
        .split(",")
        .map((keyword) => keyword.trim())
        .filter(Boolean)
    : undefined;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: title,
      template: `%s | ${gymName}`,
    },
    description,
    keywords,
    applicationName: gymName,
    icons: favicon
      ? { icon: favicon, shortcut: favicon, apple: favicon }
      : undefined,
    openGraph: {
      title,
      description,
      type: "website",
      siteName: gymName,
      images: [{ url: ogImage, alt: gymName }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#101110",
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [settingsResult, programsResult] = await Promise.all([
    getSettings(),
    getPrograms(),
  ]);
  const settings = settingsResult ?? EMPTY_SETTINGS;
  const programs = programsResult ?? [];
  const accent = settings.brandColors?.primary || "#C6FF00";
  const background = settings.brandColors?.background || "#101110";

  const bodyStyle = {
    "--brand-accent": accent,
    "--brand-bg": background,
  } as CSSProperties;

  return (
    <html lang="en">
      <body style={bodyStyle}>
        <AntdRegistry>
          <QueryProvider>
            <AntdProvider accent={accent}>
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:bg-accent focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:tracking-widest focus:text-ink focus:uppercase"
              >
                Skip to content
              </a>
              <Header settings={settings} />
              <main id="main-content">{children}</main>
              <Footer settings={settings} programs={programs} />
            </AntdProvider>
          </QueryProvider>
        </AntdRegistry>
      </body>
    </html>
  );
}
