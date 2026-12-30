import api from './axios';
import type {
  User, LoginResponse, MembershipPlan, Member, Equipment,
  Payment, AttendanceRecord, DashboardSummary, RevenueTrend,
  AttendanceTrend, MemberGrowth, PaymentMethod, ShiftData,
  SiteSettings, Program, Trainer, GalleryItem, Testimonial, Inquiry,
} from '../types';

export const authAPI = {
  login: (data: { email: string; password: string }) =>
    api.post<LoginResponse>('/auth/login', data),
  getMe: () => api.get<{ user: User }>('/auth/me'),
};

export const usersAPI = {
  getAll: (search?: string) =>
    api.get<User[]>('/users', { params: { search } }),
  getOne: (id: string) => api.get<User>(`/users/${id}`),
  create: (data: Partial<User> & { password?: string }) =>
    api.post<User>('/users', data),
  update: (id: string, data: Partial<User>) =>
    api.put<User>(`/users/${id}`, data),
  delete: (id: string) => api.delete(`/users/${id}`),
};

export const membersAPI = {
  getAll: (params?: Record<string, unknown>) =>
    api.get<Member[]>('/members', { params }),
  getOne: (id: string) => api.get<Member>(`/members/${id}`),
  getNextNumber: () =>
    api.get<{ membershipNumber: string }>('/members/next-number'),
  create: (data: FormData) =>
    api.post<Member>('/members', data),
  update: (id: string, data: FormData) =>
    api.put<Member>(`/members/${id}`, data),
  delete: (id: string) => api.delete(`/members/${id}`),
  assignPlan: (id: string, data: { planId: string }) =>
    api.put(`/members/${id}/assign-plan`, data),
  getAttendance: (id: string) =>
    api.get<AttendanceRecord[]>(`/members/${id}/attendance`),
  checkIn: (id: string) =>
    api.post(`/members/${id}/attendance/check-in`),
  checkOut: (id: string) =>
    api.post(`/members/${id}/attendance/check-out`),
  getPayments: (id: string) =>
    api.get<Payment[]>(`/members/${id}/payments`),
  createPayment: (id: string, data: Record<string, unknown>) =>
    api.post(`/members/${id}/payments`, data),
};

export const plansAPI = {
  getAll: () => api.get<MembershipPlan[]>('/plans'),
  getOne: (id: string) => api.get<MembershipPlan>(`/plans/${id}`),
  create: (data: Partial<MembershipPlan>) =>
    api.post<MembershipPlan>('/plans', data),
  update: (id: string, data: Partial<MembershipPlan>) =>
    api.put<MembershipPlan>(`/plans/${id}`, data),
  delete: (id: string) => api.delete(`/plans/${id}`),
};

export const equipmentAPI = {
  getAll: (params?: Record<string, unknown>) =>
    api.get<Equipment[]>('/equipment', { params }),
  getOne: (id: string) => api.get<Equipment>(`/equipment/${id}`),
  create: (data: Partial<Equipment>) =>
    api.post<Equipment>('/equipment', data),
  update: (id: string, data: Partial<Equipment>) =>
    api.put<Equipment>(`/equipment/${id}`, data),
  delete: (id: string) => api.delete(`/equipment/${id}`),
  getMaintenanceLogs: (id: string) =>
    api.get(`/equipment/${id}/maintenance`),
  createMaintenanceLog: (id: string, data: Record<string, unknown>) =>
    api.post(`/equipment/${id}/maintenance`, data),
};

export const dashboardAPI = {
  getSummary: () => api.get<DashboardSummary>('/dashboard/summary'),
  getRevenueTrend: () => api.get<RevenueTrend[]>('/dashboard/revenue-trend'),
  getAttendanceTrend: () => api.get<AttendanceTrend[]>('/dashboard/attendance-trend'),
  getMemberGrowth: () => api.get<MemberGrowth[]>('/dashboard/member-growth'),
  getPaymentMethods: () => api.get<PaymentMethod[]>('/dashboard/payment-methods'),
  getShiftDistribution: () => api.get<ShiftData[]>('/dashboard/shift-distribution'),
  getAttendance: (params?: Record<string, unknown>) =>
    api.get<AttendanceRecord[]>('/dashboard/attendance', { params }),
  getTodayCheckedIn: () =>
    api.get<AttendanceRecord[]>('/dashboard/attendance/today'),
  deleteAttendance: (id: string) =>
    api.delete(`/dashboard/attendance/${id}`),
  getPayments: (params?: Record<string, unknown>) =>
    api.get<Payment[]>('/dashboard/payments', { params }),
  updatePayment: (id: string, data: Partial<Payment>) =>
    api.put<Payment>(`/dashboard/payments/${id}`, data),
  deletePayment: (id: string) =>
    api.delete(`/dashboard/payments/${id}`),
};

export const websiteAPI = {
  getSettings: () => api.get<SiteSettings>('/website/settings'),
  updateSettings: (data: Partial<SiteSettings>) =>
    api.put<SiteSettings>('/website/settings', data),

  getPrograms: () => api.get<Program[]>('/website/programs'),
  createProgram: (data: Partial<Program>) => api.post<Program>('/website/programs', data),
  updateProgram: (id: string, data: Partial<Program>) =>
    api.put<Program>(`/website/programs/${id}`, data),
  deleteProgram: (id: string) => api.delete(`/website/programs/${id}`),

  getTrainers: () => api.get<Trainer[]>('/website/trainers'),
  createTrainer: (data: Partial<Trainer>) => api.post<Trainer>('/website/trainers', data),
  updateTrainer: (id: string, data: Partial<Trainer>) =>
    api.put<Trainer>(`/website/trainers/${id}`, data),
  deleteTrainer: (id: string) => api.delete(`/website/trainers/${id}`),

  getGallery: () => api.get<GalleryItem[]>('/website/gallery'),
  createGalleryItem: (data: Partial<GalleryItem>) =>
    api.post<GalleryItem>('/website/gallery', data),
  updateGalleryItem: (id: string, data: Partial<GalleryItem>) =>
    api.put<GalleryItem>(`/website/gallery/${id}`, data),
  deleteGalleryItem: (id: string) => api.delete(`/website/gallery/${id}`),

  getTestimonials: () => api.get<Testimonial[]>('/website/testimonials'),
  createTestimonial: (data: Partial<Testimonial>) =>
    api.post<Testimonial>('/website/testimonials', data),
  updateTestimonial: (id: string, data: Partial<Testimonial>) =>
    api.put<Testimonial>(`/website/testimonials/${id}`, data),
  deleteTestimonial: (id: string) => api.delete(`/website/testimonials/${id}`),

  getInquiries: () => api.get<Inquiry[]>('/website/inquiries'),
  updateInquiry: (id: string, status: 'new' | 'handled') =>
    api.patch<Inquiry>(`/website/inquiries/${id}`, { status }),
  deleteInquiry: (id: string) => api.delete(`/website/inquiries/${id}`),

  uploadImage: (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post<{ url: string }>('/website/upload', formData);
  },
};
