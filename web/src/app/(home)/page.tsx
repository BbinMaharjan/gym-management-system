import HeroBanner from "@/components/home/HeroBanner";
import AboutSection from "@/components/home/AboutSection";
import ProgramsSection from "@/features/website/programs/ProgramsSection";
import MembershipSection from "@/components/home/MembershipSection";
import TrainersSection from "@/components/home/TrainersSection";
import WhyChooseUs from "@/components/home/WhyChooseUs";
import GallerySection from "@/components/home/GallerySection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import FinalCTA from "@/components/home/FinalCTA";
import ErrorState from "@/components/common/ErrorState";
import { getHomeData } from "@/services/website.server";
import { EMPTY_SETTINGS } from "@/utils/defaults";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const data = await getHomeData();

  if (!data) {
    return (
      <ErrorState
        title="Website content unavailable"
        description="We couldn't load the gym website content right now. Please make sure the server is running and refresh the page."
      />
    );
  }

  const {
    programs = [],
    plans = [],
    trainers = [],
    gallery = [],
    testimonials = [],
  } = data;
  const settings = data.settings ?? EMPTY_SETTINGS;
  const sections = { ...EMPTY_SETTINGS.sections, ...(settings.sections ?? {}) };

  return (
    <div id="home-content">
      <HeroBanner banner={settings.banner} gymName={settings.gymName} />

      {sections.about &&
        (settings.about.heading ||
          settings.about.description ||
          settings.about.image) && <AboutSection about={settings.about} />}

      {sections.programs && programs.length > 0 && (
        <ProgramsSection programs={programs} limit={6} showViewAll />
      )}

      {sections.membership && plans.length > 0 && (
        <MembershipSection plans={plans} />
      )}

      {sections.trainers && trainers.length > 0 && (
        <TrainersSection
          trainers={trainers}
          limit={4}
          showViewAll={trainers.length > 4}
        />
      )}

      {sections.whyChooseUs && (
        <WhyChooseUs whyChooseUs={settings.whyChooseUs} />
      )}

      {sections.gallery && gallery.length > 0 && (
        <GallerySection gallery={gallery} />
      )}

      {sections.testimonials && testimonials.length > 0 && (
        <TestimonialsSection testimonials={testimonials} />
      )}

      {sections.finalCta && <FinalCTA finalCta={settings.finalCta} />}
    </div>
  );
}
