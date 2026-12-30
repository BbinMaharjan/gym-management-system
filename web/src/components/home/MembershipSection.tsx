import CTAButton from "@/components/common/CTAButton";
import Reveal from "@/components/common/Reveal";
import SectionHeading from "@/components/common/SectionHeading";
import PlanCard from "@/features/website/membership/PlanCard";
import type { MembershipPlan } from "@/types";

interface MembershipSectionProps {
  plans: MembershipPlan[];
}

export default function MembershipSection({ plans }: MembershipSectionProps) {
  if (plans.length === 0) return null;

  return (
    <section
      id="membership"
      className="relative border-y border-white/8 bg-surface py-24 md:py-32"
    >
      <div className="mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <Reveal>
          <SectionHeading
            eyebrow="Membership"
            title="Choose Your Plan"
            description="Simple, transparent memberships. Pick the plan that fits your goals and start training."
            align="center"
          />
        </Reveal>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {plans.map((plan, index) => (
            <Reveal key={plan._id} delay={index * 0.08}>
              <PlanCard
                plan={plan}
                action={
                  <CTAButton
                    href={`/membership?plan=${plan._id}`}
                    variant={plan.isFeatured ? "primary" : "outline"}
                    className="w-full"
                  >
                    Join Now
                  </CTAButton>
                }
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
