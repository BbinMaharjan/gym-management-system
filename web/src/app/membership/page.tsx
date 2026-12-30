import type { Metadata } from "next";
import PageHero from "@/components/common/PageHero";
import CTAButton from "@/components/common/CTAButton";
import Reveal from "@/components/common/Reveal";
import MembershipPlans from "@/features/website/membership/MembershipPlans";
import MembershipInquiryForm from "@/features/website/inquiry/MembershipInquiryForm";
import { getPlans, getSettings } from "@/services/website.server";
import { EMPTY_SETTINGS } from "@/utils/defaults";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = (await getSettings()) ?? EMPTY_SETTINGS;
  return {
    title: "Membership",
    description: `View membership plans and pricing at ${
      settings.gymName || "our gym"
    }.`,
  };
}

interface MembershipPageProps {
  searchParams: Promise<{ plan?: string | string[] }>;
}

export default async function MembershipPage({
  searchParams,
}: MembershipPageProps) {
  const [resolvedParams, plansResult, settingsResult] = await Promise.all([
    searchParams,
    getPlans(),
    getSettings(),
  ]);
  const plans = plansResult ?? [];
  const settings = settingsResult ?? EMPTY_SETTINGS;
  const initialPlanId = Array.isArray(resolvedParams.plan)
    ? resolvedParams.plan[0]
    : resolvedParams.plan;

  return (
    <div className="bg-ink">
      <PageHero
        eyebrow="Membership"
        title="Membership Plans"
        description="Pick the plan that fits your goals and schedule. Have questions? Send a membership inquiry and our team will guide you through the next steps."
      >
        <CTAButton href="#plans">View Plans</CTAButton>
        <CTAButton href="#inquiry" variant="outline">
          Membership Inquiry
        </CTAButton>
      </PageHero>

      <section id="plans" className="bg-ink py-20 md:py-28">
        <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
          <MembershipPlans
            key={initialPlanId || "default"}
            plans={plans}
            initialPlanId={initialPlanId}
          />
        </div>
      </section>

      {plans.length > 0 && (
        <section
          id="inquiry"
          className="border-t border-white/8 bg-surface py-20 md:py-28"
        >
          <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
              <Reveal className="lg:col-span-5">
                <span className="eyebrow mb-5">Membership Inquiry</span>
                <h2 className="display-title text-[clamp(2.75rem,5vw,4.5rem)] text-white">
                  Let&apos;s Get You Started
                </h2>
                <p className="mt-6 max-w-md text-base leading-relaxed text-muted">
                  Share your details and the membership plan you&apos;re
                  interested in. Our team will reach out to answer your
                  questions and help you join.
                </p>

                {(settings.contact.phone || settings.contact.email) && (
                  <div className="mt-8 flex flex-col gap-2 border-t border-white/10 pt-6 text-sm">
                    {settings.contact.phone && (
                      <a
                        href={`tel:${settings.contact.phone}`}
                        className="text-white/80 transition-colors hover:text-accent"
                      >
                        {settings.contact.phone}
                      </a>
                    )}
                    {settings.contact.email && (
                      <a
                        href={`mailto:${settings.contact.email}`}
                        className="text-white/80 transition-colors hover:text-accent"
                      >
                        {settings.contact.email}
                      </a>
                    )}
                  </div>
                )}
              </Reveal>

              <Reveal delay={0.1} className="lg:col-span-7">
                <div className="form-panel p-6 sm:p-9">
                  <MembershipInquiryForm
                    key={initialPlanId || "inquiry"}
                    plans={plans}
                    defaultPlanId={initialPlanId}
                  />
                </div>
              </Reveal>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
