export const ENDPOINTS = {
  settings: "/public/settings",
  home: "/public/home",
  programs: "/public/programs",
  program: (slug: string) => `/public/programs/${encodeURIComponent(slug)}`,
  plans: "/public/plans",
  trainers: "/public/trainers",
  gallery: "/public/gallery",
  testimonials: "/public/testimonials",
  inquiries: "/public/inquiries",
} as const;
