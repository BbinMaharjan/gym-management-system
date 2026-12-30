import type { Metadata } from "next";
import AboutSection from "@/components/home/AboutSection";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import FinalCTA from "@/components/home/FinalCTA";
import { getSettings } from "@/services/website.server";
import { EMPTY_SETTINGS } from "@/utils/defaults";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = (await getSettings()) ?? EMPTY_SETTINGS;
  return {
    title: "About Us",
    description:
      settings.about.description ||
      `Learn more about ${settings.gymName || "our gym"}, our mission, vision and facilities.`,
  };
}

export default async function AboutPage() {
  const settings = (await getSettings()) ?? EMPTY_SETTINGS;
  const sections = { ...EMPTY_SETTINGS.sections, ...(settings.sections ?? {}) };

  return (
    <div className="bg-ink pt-24 md:pt-32">
      <AboutSection about={settings.about} showCta={false} eyebrowFallback="About Us" />
      {sections.whyChooseUs && (
        <WhyChooseUs whyChooseUs={settings.whyChooseUs} />
      )}
      {sections.finalCta && <FinalCTA finalCta={settings.finalCta} />}
    </div>
  );
}
