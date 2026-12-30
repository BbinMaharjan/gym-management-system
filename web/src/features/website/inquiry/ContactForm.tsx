"use client";

import { App, Button, Form, Input } from "antd";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Send } from "lucide-react";
import { contactFormSchema, type ContactFormValues } from "./schema";
import { useSubmitInquiry } from "./useSubmitInquiry";
import { extractApiError } from "@/utils/format";

export default function ContactForm() {
  const { message } = App.useApp();
  const mutation = useSubmitInquiry();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ContactFormValues>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      subject: "",
      message: "",
    },
  });

  const onSubmit = (values: ContactFormValues) => {
    mutation.mutate(
      { type: "contact", ...values },
      {
        onSuccess: (response) => {
          message.success(
            response.message || "Thank you! Your message has been sent."
          );
          reset();
        },
        onError: (error) => {
          message.error(
            extractApiError(
              error,
              "We could not send your message. Please try again."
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
            label="Subject"
            validateStatus={errors.subject ? "error" : undefined}
            help={errors.subject?.message}
          >
            <Controller
              name="subject"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  size="large"
                  placeholder="How can we help?"
                  aria-invalid={Boolean(errors.subject)}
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
                rows={5}
                placeholder="Tell us a bit about what you're looking for..."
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
          {mutation.isPending ? "Sending..." : "Send Message"}
        </Button>
      </Form>
    </form>
  );
}
