import HeroBanner from "@/components/home/HeroBanner";
import MembershipSection from "@/components/home/MembershipSection";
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

  const { plans = [] } = data;
  const settings = data.settings ?? EMPTY_SETTINGS;

  return (
    <div id="home-content">
      <HeroBanner banner={settings.banner} gymName={settings.gymName} />
      {plans.length > 0 && <MembershipSection plans={plans} />}
    </div>
  );
}
