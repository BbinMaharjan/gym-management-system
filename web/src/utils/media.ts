import { API_ORIGIN } from "@/lib/api/axios";

export function resolveMediaUrl(url?: string | null): string {
  if (!url) return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  if (/^(https?:)?\/\//i.test(trimmed)) {
    return trimmed.startsWith("//") ? `https:${trimmed}` : trimmed;
  }
  if (trimmed.startsWith("data:")) return trimmed;
  return `${API_ORIGIN}${trimmed.startsWith("/") ? "" : "/"}${trimmed}`;
}

export function isLocalHttpUrl(url: string): boolean {
  return /^http:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(url);
}
