export const websiteKeys = {
  all: ["website"] as const,
  settings: () => [...websiteKeys.all, "settings"] as const,
  home: () => [...websiteKeys.all, "home"] as const,
  programs: () => [...websiteKeys.all, "programs"] as const,
  program: (slug: string) => [...websiteKeys.all, "program", slug] as const,
  plans: () => [...websiteKeys.all, "plans"] as const,
  trainers: () => [...websiteKeys.all, "trainers"] as const,
  gallery: () => [...websiteKeys.all, "gallery"] as const,
  testimonials: () => [...websiteKeys.all, "testimonials"] as const,
};
