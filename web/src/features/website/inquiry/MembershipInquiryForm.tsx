"use client";

import { App, Button, Form, Input, Select } from "antd";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import {
  membershipInquirySchema,
  type MembershipInquiryValues,
} from "./schema";
import { useSubmitInquiry } from "./useSubmitInquiry";
import { extractApiError, formatDuration, formatPrice } from "@/utils/format";
import type { MembershipPlan } from "@/types";

interface MembershipInquiryFormProps {
  plans: MembershipPlan[];
  defaultPlanId?: string;
  onSuccess?: () => void;
}

export default function MembershipInquiryForm({
  plans,
  defaultPlanId,
  onSuccess,
}: MembershipInquiryFormProps) {
  const { message } = App.useApp();
  const mutation = useSubmitInquiry();
  const validDefault = plans.some((plan) => plan._id === defaultPlanId)
    ? defaultPlanId
    : "";

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<MembershipInquiryValues>({
    resolver: zodResolver(membershipInquirySchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      plan: validDefault || "",
      message: "",
    },
  });

  const onSubmit = (values: MembershipInquiryValues) => {
    mutation.mutate(
      { type: "membership", ...values },
      {
        onSuccess: (response) => {
          message.success(
            response.message || "Thank you! Your membership inquiry was sent."
          );
          reset({
            name: "",
            email: "",
            phone: "",
            plan: validDefault || "",
            message: "",
          });
          onSuccess?.();
        },
        onError: (error) => {
          message.error(
            extractApiError(
              error,
              "We could not submit your inquiry. Please try again."
            )
          );
        },
      }
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <Form component={false} layout="vertical" requiredMark={false}>
        <div className="grid gap-x-5 sm:grid-cols-2">
          <Form.Item
            label="Full Name"
            validateStatus={errors.name ? "error" : undefined}
            help={errors.name?.message}
          >
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  size="large"
                  placeholder="Your full name"
                  autoComplete="name"
                  aria-invalid={Boolean(errors.name)}
                />
              )}
            />
          </Form.Item>

          <Form.Item
            label="Email"
            validateStatus={errors.email ? "error" : undefined}
            help={errors.email?.message}
          >
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  size="large"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                />
              )}
            />
          </Form.Item>

          <Form.Item
            label="Phone"
            validateStatus={errors.phone ? "error" : undefined}
            help={errors.phone?.message}
          >
            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  size="large"
                  type="tel"
                  placeholder="+977 ..."
                  autoComplete="tel"
                  aria-invalid={Boolean(errors.phone)}
                />
              )}
            />
          </Form.Item>

          <Form.Item
            label="Interested Plan"
            validateStatus={errors.plan ? "error" : undefined}
            help={errors.plan?.message}
          >
            <Controller
              name="plan"
              control={control}
              render={({ field }) => (
                <Select
                  value={field.value || undefined}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  size="large"
                  placeholder="Select a membership plan"
                  aria-invalid={Boolean(errors.plan)}
                  options={plans.map((plan) => ({
                    value: plan._id,
                    label: `${plan.name} — ${formatPrice(plan.price)} / ${formatDuration(
                      plan.durationInDays
                    )}`,
                  }))}
                />
              )}
            />
          </Form.Item>
        </div>

        <Form.Item
          label="Message"
          validateStatus={errors.message ? "error" : undefined}
          help={errors.message?.message}
        >
          <Controller
            name="message"
            control={control}
            render={({ field }) => (
              <Input.TextArea
                {...field}
                rows={4}
                placeholder="Tell us about your goals and preferred start date..."
                aria-invalid={Boolean(errors.message)}
              />
            )}
          />
        </Form.Item>

        <Button
          type="primary"
          htmlType="submit"
          size="large"
          loading={mutation.isPending}
          block
          icon={<Send size={16} aria-hidden="true" />}
        >
          {mutation.isPending ? "Submitting..." : "Submit Inquiry"}
        </Button>
      </Form>
    </form>
  );
}
