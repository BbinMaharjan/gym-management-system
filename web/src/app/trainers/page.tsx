import type { Metadata } from "next";
import PageHero from "@/components/common/PageHero";
import EmptyState from "@/components/common/EmptyState";
import CTAButton from "@/components/common/CTAButton";
import TrainersSection from "@/components/home/TrainersSection";
import { getSettings, getTrainers } from "@/services/website.server";
import { EMPTY_SETTINGS } from "@/utils/defaults";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = (await getSettings()) ?? EMPTY_SETTINGS;
  return {
    title: "Trainers",
    description: `Meet the expert trainers at ${
      settings.gymName || "our gym"
    }.`,
  };
}

export default async function TrainersPage() {
  const [trainersResult, settingsResult] = await Promise.all([
    getTrainers(),
    getSettings(),
  ]);
  const trainers = trainersResult ?? [];
  const settings = settingsResult ?? EMPTY_SETTINGS;
  const gymName = settings.gymName || "our gym";

  return (
    <div className="bg-ink">
      <PageHero
        eyebrow="Our Team"
        title="Meet The Trainers"
        description={`Get to know the coaches behind ${gymName}. They bring experience, energy and a genuine commitment to your progress.`}
      />
      {trainers.length > 0 ? (
        <TrainersSection trainers={trainers} showHeading={false} />
      ) : (
        <section className="bg-ink py-20 md:py-28">
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
            <EmptyState
              title="Trainer profiles coming soon"
              description="We are updating our trainer profiles. Contact us to learn more about our coaching team."
              action={<CTAButton href="/contact">Contact Us</CTAButton>}
            />
          </div>
        </section>
      )}
    </div>
  );
}
