import { z } from "zod";

const nameField = z
  .string()
  .trim()
  .min(2, "Please enter your full name")
  .max(100, "Name is too long");

const emailField = z
  .string()
  .trim()
  .min(1, "Please enter your email")
  .email("Please enter a valid email address");

const phoneField = z
  .string()
  .trim()
  .min(7, "Please enter a valid phone number")
  .max(30, "Phone number is too long");

const messageField = z
  .string()
  .trim()
  .min(10, "Please tell us a little more (at least 10 characters)")
  .max(2000, "Message is too long");

export const contactFormSchema = z.object({
  name: nameField,
  email: emailField,
  phone: phoneField,
  subject: z
    .string()
    .trim()
    .min(2, "Please enter a subject")
    .max(150, "Subject is too long"),
  message: messageField,
});

export const membershipInquirySchema = z.object({
  name: nameField,
  email: emailField,
  phone: phoneField,
  plan: z.string().min(1, "Please select a membership plan"),
  message: messageField,
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;
export type MembershipInquiryValues = z.infer<typeof membershipInquirySchema>;
