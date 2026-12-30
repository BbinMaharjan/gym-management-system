import { cache } from "react";
import { websiteService } from "./website.service";

/*
 * Raw request-cached fetchers (throw on failure).
 * Used for TanStack Query prefetching and metadata generation so the same
 * backend request is deduplicated across layout / metadata / page in one
 * server request.
 */
export const fetchSettings = cache(() => websiteService.getSettings());
export const fetchHome = cache(() => websiteService.getHome());
export const fetchPrograms = cache(() => websiteService.getPrograms());
export const fetchProgram = cache((slug: string) =>
  websiteService.getProgram(slug)
);
export const fetchPlans = cache(() => websiteService.getPlans());
export const fetchTrainers = cache(() => websiteService.getTrainers());
export const fetchGallery = cache(() => websiteService.getGallery());
export const fetchTestimonials = cache(() => websiteService.getTestimonials());

/*
 * Safe variants (return null on failure) for graceful fallbacks in layouts
 * and metadata.
 */
export const getSettings = cache(async () => {
  try {
    return await fetchSettings();
  } catch {
    return null;
  }
});

export const getHomeData = cache(async () => {
  try {
    return await fetchHome();
  } catch {
    return null;
  }
});

export const getPrograms = cache(async () => {
  try {
    return await fetchPrograms();
  } catch {
    return null;
  }
});

export const getProgram = cache(async (slug: string) => {
  try {
    return await fetchProgram(slug);
  } catch {
    return null;
  }
});

export const getPlans = cache(async () => {
  try {
    return await fetchPlans();
  } catch {
    return null;
  }
});

export const getTrainers = cache(async () => {
  try {
    return await fetchTrainers();
  } catch {
    return null;
  }
});

export const getGallery = cache(async () => {
  try {
    return await fetchGallery();
  } catch {
    return null;
  }
});

export const getTestimonials = cache(async () => {
  try {
    return await fetchTestimonials();
  } catch {
    return null;
  }
});
