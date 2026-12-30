"use client";

import { useState } from "react";
import { Modal } from "antd";
import EmptyState from "@/components/common/EmptyState";
import CTAButton from "@/components/common/CTAButton";
import Reveal from "@/components/common/Reveal";
import PlanCard from "./PlanCard";
import MembershipInquiryForm from "@/features/website/inquiry/MembershipInquiryForm";
import type { MembershipPlan } from "@/types";

interface MembershipPlansProps {
  plans: MembershipPlan[];
  initialPlanId?: string;
}

export default function MembershipPlans({
  plans,
  initialPlanId,
}: MembershipPlansProps) {
  const validInitial = plans.some((plan) => plan._id === initialPlanId)
    ? initialPlanId
    : undefined;
  const [modalOpen, setModalOpen] = useState(Boolean(validInitial));
  const [selectedPlanId, setSelectedPlanId] = useState<string | undefined>(
    validInitial
  );

  if (plans.length === 0) {
    return (
      <EmptyState
        title="Membership plans coming soon"
        description="We are finalizing our membership options. Reach out to us and we'll help you get started."
        action={<CTAButton href="/contact">Contact Us</CTAButton>}
      />
    );
  }

  const openInquiry = (planId: string) => {
    setSelectedPlanId(planId);
    setModalOpen(true);
  };

  return (
    <>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {plans.map((plan, index) => (
          <Reveal key={plan._id} delay={index * 0.08}>
            <PlanCard
              plan={plan}
              action={
                <button
                  type="button"
                  onClick={() => openInquiry(plan._id)}
                  className={`btn w-full ${
                    plan.isFeatured ? "btn-primary" : "btn-outline"
                  }`}
                >
                  Join Now
                </button>
              }
            />
          </Reveal>
        ))}
      </div>

      <Modal
        title="Membership Inquiry"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        centered
        width={620}
        destroyOnHidden
      >
        <p className="mb-5 text-sm leading-relaxed text-muted">
          Fill in your details and our team will contact you to complete your
          membership.
        </p>
        <MembershipInquiryForm
          key={selectedPlanId || "none"}
          plans={plans}
          defaultPlanId={selectedPlanId}
          onSuccess={() => setModalOpen(false)}
        />
      </Modal>
    </>
  );
}
