import type { Metadata } from "next";
import PageHero from "@/components/common/PageHero";
import ProgramsSection from "@/features/website/programs/ProgramsSection";
import { getPrograms, getSettings } from "@/services/website.server";
import { EMPTY_SETTINGS } from "@/utils/defaults";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = (await getSettings()) ?? EMPTY_SETTINGS;
  return {
    title: "Programs",
    description: `Explore the training programs offered at ${
      settings.gymName || "our gym"
    }.`,
  };
}

export default async function ProgramsPage() {
  const [programsResult, settingsResult] = await Promise.all([
    getPrograms(),
    getSettings(),
  ]);
  const programs = programsResult ?? [];
  const settings = settingsResult ?? EMPTY_SETTINGS;
  const gymName = settings.gymName || "our gym";

  return (
    <div className="bg-ink">
      <PageHero
        eyebrow="Training Programs"
        title="Find Your Program"
        description={`Explore the training programs available at ${gymName}. Every program is designed to help you train with structure and purpose.`}
      />
      <ProgramsSection programs={programs} showHeading={false} />
    </div>
  );
}
