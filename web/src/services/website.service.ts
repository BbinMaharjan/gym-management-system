import { apiClient } from "@/lib/api/axios";
import { ENDPOINTS } from "@/lib/api/endpoints";
import type {
  GalleryItem,
  HomeData,
  InquiryPayload,
  InquiryResponse,
  MembershipPlan,
  Program,
  SiteSettings,
  Testimonial,
  Trainer,
} from "@/types";

export const websiteService = {
  async getSettings(): Promise<SiteSettings> {
    const { data } = await apiClient.get<SiteSettings>(ENDPOINTS.settings);
    return data;
  },

  async getHome(): Promise<HomeData> {
    const { data } = await apiClient.get<HomeData>(ENDPOINTS.home);
    return data;
  },

  async getPrograms(): Promise<Program[]> {
    const { data } = await apiClient.get<Program[]>(ENDPOINTS.programs);
    return data;
  },

  async getProgram(slug: string): Promise<Program> {
    const { data } = await apiClient.get<Program>(ENDPOINTS.program(slug));
    return data;
  },

  async getPlans(): Promise<MembershipPlan[]> {
    const { data } = await apiClient.get<MembershipPlan[]>(ENDPOINTS.plans);
    return data;
  },

  async getTrainers(): Promise<Trainer[]> {
    const { data } = await apiClient.get<Trainer[]>(ENDPOINTS.trainers);
    return data;
  },

  async getGallery(): Promise<GalleryItem[]> {
    const { data } = await apiClient.get<GalleryItem[]>(ENDPOINTS.gallery);
    return data;
  },

  async getTestimonials(): Promise<Testimonial[]> {
    const { data } = await apiClient.get<Testimonial[]>(ENDPOINTS.testimonials);
    return data;
  },

  async submitInquiry(payload: InquiryPayload): Promise<InquiryResponse> {
    const { data } = await apiClient.post<InquiryResponse>(
      ENDPOINTS.inquiries,
      payload
    );
    return data;
  },
};
