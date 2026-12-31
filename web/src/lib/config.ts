const rawSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.NODE_ENV === "production"
    ? "https://example.com"
    : "http://localhost:3001");

export const SITE_URL = rawSiteUrl.replace(/\/$/, "");
