export interface OpeningHour {
  days: string;
  hours: string;
}

export interface StatItem {
  value: string;
  label: string;
}

export interface HighlightItem {
  icon: string;
  title: string;
  description: string;
}

export interface SiteSettings {
  gymName: string;
  logo: string;
  favicon: string;
  brandColors: { primary: string; background: string };
  seo: { title: string; description: string; keywords: string; ogImage: string };
  contact: { phone: string; email: string; address: string; mapEmbedUrl: string };
  openingHours: OpeningHour[];
  socialLinks: {
    facebook: string;
    instagram: string;
    twitter: string;
    youtube: string;
    linkedin: string;
    tiktok: string;
  };
  footer: { description: string; copyright: string };
  banner: {
    eyebrow: string;
    heading: string;
    subtitle: string;
    description: string;
    primaryCtaText: string;
    primaryCtaUrl: string;
    secondaryCtaText: string;
    secondaryCtaUrl: string;
    image: string;
  };
  about: {
    eyebrow: string;
    heading: string;
    description: string;
    mission: string;
    vision: string;
    image: string;
    secondaryImage: string;
    ctaText: string;
    ctaUrl: string;
    stats: StatItem[];
  };
  whyChooseUs: {
    heading: string;
    subtitle: string;
    items: HighlightItem[];
  };
  finalCta: {
    heading: string;
    description: string;
    primaryCtaText: string;
    primaryCtaUrl: string;
    secondaryCtaText: string;
    secondaryCtaUrl: string;
    backgroundImage: string;
  };
  sections: {
    about: boolean;
    programs: boolean;
    membership: boolean;
    trainers: boolean;
    whyChooseUs: boolean;
    gallery: boolean;
    testimonials: boolean;
    finalCta: boolean;
  };
}

export interface Program {
  _id: string;
  name: string;
  slug: string;
  description: string;
  details: string;
  image: string;
  order: number;
  isActive: boolean;
}

export interface MembershipPlan {
  _id: string;
  name: string;
  durationInDays: number;
  price: number;
  description: string;
  isActive: boolean;
  isFeatured?: boolean;
  features?: string[];
}

export interface Trainer {
  _id: string;
  name: string;
  specialization: string;
  experience: string;
  bio: string;
  image: string;
  socialLinks: {
    facebook: string;
    instagram: string;
    twitter: string;
    linkedin: string;
  };
  order: number;
  isActive: boolean;
}

export interface GalleryItem {
  _id: string;
  title: string;
  category: string;
  image: string;
  order: number;
  isActive: boolean;
}

export interface Testimonial {
  _id: string;
  name: string;
  message: string;
  image: string;
  rating: number;
  order: number;
  isActive: boolean;
}

export interface HomeData {
  settings: SiteSettings;
  programs: Program[];
  plans: MembershipPlan[];
  trainers: Trainer[];
  gallery: GalleryItem[];
  testimonials: Testimonial[];
}

export interface InquiryPayload {
  type: "contact" | "membership";
  name: string;
  email: string;
  phone: string;
  subject?: string;
  plan?: string;
  message: string;
}

export interface InquiryResponse {
  message: string;
  id: string;
}
