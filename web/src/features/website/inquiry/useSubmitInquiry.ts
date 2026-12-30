"use client";

import { useMutation } from "@tanstack/react-query";
import { websiteService } from "@/services/website.service";
import type { InquiryPayload } from "@/types";

export function useSubmitInquiry() {
  return useMutation({
    mutationFn: (payload: InquiryPayload) =>
      websiteService.submitInquiry(payload),
  });
}
