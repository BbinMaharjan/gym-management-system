"use client";

import { useQuery } from "@tanstack/react-query";
import { websiteKeys } from "@/lib/api/query-keys";
import { websiteService } from "@/services/website.service";

export { websiteKeys };

export function useSettings() {
  return useQuery({
    queryKey: websiteKeys.settings(),
    queryFn: () => websiteService.getSettings(),
  });
}

export function useHomeData() {
  return useQuery({
    queryKey: websiteKeys.home(),
    queryFn: () => websiteService.getHome(),
  });
}

export function usePrograms() {
  return useQuery({
    queryKey: websiteKeys.programs(),
    queryFn: () => websiteService.getPrograms(),
  });
}

export function useProgram(slug: string) {
  return useQuery({
    queryKey: websiteKeys.program(slug),
    queryFn: () => websiteService.getProgram(slug),
    enabled: Boolean(slug),
  });
}

export function usePlans() {
  return useQuery({
    queryKey: websiteKeys.plans(),
    queryFn: () => websiteService.getPlans(),
  });
}

export function useTrainers() {
  return useQuery({
    queryKey: websiteKeys.trainers(),
    queryFn: () => websiteService.getTrainers(),
  });
}

export function useGallery() {
  return useQuery({
    queryKey: websiteKeys.gallery(),
    queryFn: () => websiteService.getGallery(),
  });
}

export function useTestimonials() {
  return useQuery({
    queryKey: websiteKeys.testimonials(),
    queryFn: () => websiteService.getTestimonials(),
  });
}
