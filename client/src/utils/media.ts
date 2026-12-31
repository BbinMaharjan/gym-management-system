const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "/api";

const API_ORIGIN = /^https?:\/\//i.test(API_BASE_URL)
  ? API_BASE_URL.replace(/\/api\/?$/, "")
  : "";

/**
 * Resolves server-relative upload paths (e.g. /uploads/members/x.png) against
 * the configured API origin. Returns absolute/data/blob URLs unchanged.
 */
export function resolveMediaUrl(url?: string | null): string {
  if (!url) return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (/^(https?:|data:|blob:)/i.test(trimmed)) return trimmed;
  if (!trimmed.startsWith("/uploads/")) return trimmed;
  return API_ORIGIN ? `${API_ORIGIN}${trimmed}` : trimmed;
}
