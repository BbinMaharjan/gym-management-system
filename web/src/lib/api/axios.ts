import axios from "axios";

const isServer = typeof window === "undefined";

const trimTrailingSlash = (value: string) => value.replace(/\/+$/, "");

/**
 * Public API base URL used by browser requests and for building public media
 * URLs. On Vercel Services the API is proxied on the same origin under /api.
 */
function resolvePublicApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL;
  if (configured) return trimTrailingSlash(configured);
  return process.env.NODE_ENV === "production"
    ? "/api"
    : "http://localhost:5000/api";
}

export const API_BASE_URL = resolvePublicApiBaseUrl();

/**
 * Public origin for server-relative upload paths. Empty string means uploads
 * are served from the same origin as the website (e.g. /uploads/...).
 */
export const API_ORIGIN = /^https?:\/\//i.test(API_BASE_URL)
  ? API_BASE_URL.replace(/\/api\/?$/, "")
  : "";

/**
 * Server-side requests use the Vercel service binding (API_SERVICE_URL) when
 * available; browser requests always use the public URL.
 */
function resolveServerApiBaseUrl(): string {
  const boundServiceUrl = process.env.API_SERVICE_URL;
  if (boundServiceUrl) {
    const base = trimTrailingSlash(boundServiceUrl);
    return /\/api$/i.test(base) ? base : `${base}/api`;
  }
  if (/^https?:\/\//i.test(API_BASE_URL)) return API_BASE_URL;
  return "http://localhost:5000/api";
}

export const apiClient = axios.create({
  baseURL: isServer ? resolveServerApiBaseUrl() : API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});
