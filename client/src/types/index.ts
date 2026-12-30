export interface User {
  _id: string;
  name: string;
  email: string;
  role: "superadmin" | "admin" | "staff";
  permissions: string[];
  isActive: boolean;
}

export interface LoginResponse {
  token: string;
  user: User;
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

export interface Member {
  _id: string;
  membershipNumber: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  dob: string;
  gender: string;
  bloodGroup: string;
  shift: string;
  photo: string;
  membershipPlan: MembershipPlan | string | null;
  planStartDate: string;
  planExpiryDate: string;
  status: "active" | "expired" | "frozen";
  emergencyContact?: { name: string; phone: string };
  createdAt: string;
}

export interface Equipment {
  _id: string;
  name: string;
  category: string;
  brand: string;
  cost: number;
  status: "available" | "in-use" | "maintenance" | "retired";
  purchaseDate: string;
  nextServiceDue: string;
  notes: string;
  createdAt: string;
}

export interface Payment {
  _id: string;
  member: Member | null;
  amount: number;
  method: "cash" | "card" | "bank_transfer" | "other";
  plan: MembershipPlan | null;
  paidOn: string;
  notes: string;
  createdAt: string;
}

export interface AttendanceRecord {
  _id: string;
  member: Member | null;
  checkInTime: string;
  checkOutTime: string | null;
  date: string;
}

export interface DashboardSummary {
  totalActiveMembers: number;
  expiringThisWeek: number;
  totalEquipment: number;
  equipmentUnderMaintenance: number;
  monthlyRevenue: number;
  todayAttendance: number;
  totalMembers: number;
}

export interface RevenueTrend {
  month: string;
  revenue: number;
}

export interface AttendanceTrend {
  day: string;
  attendance: number;
}

export interface MemberGrowth {
  month: string;
  members: number;
}

export interface PaymentMethod {
  method: string;
  count: number;
  total: number;
}

export interface ShiftData {
  shift: string;
  count: number;
}

export interface MaintenanceLog {
  _id: string;
  description: string;
  cost: number;
  performedBy: string;
  date: string;
}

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

export interface Inquiry {
  _id: string;
  type: "contact" | "membership";
  name: string;
  email: string;
  phone: string;
  subject: string;
  plan: Pick<MembershipPlan, "_id" | "name" | "price" | "durationInDays"> | null;
  message: string;
  status: "new" | "handled";
  createdAt: string;
}
