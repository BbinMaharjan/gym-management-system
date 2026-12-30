export function formatPrice(price: number): string {
  return `Rs. ${Number(price || 0).toLocaleString()}`;
}

export function formatDuration(days: number): string {
  if (!days) return "";
  if (days === 1) return "1 Day";
  if (days % 365 === 0) {
    const years = days / 365;
    return `${years} ${years === 1 ? "Year" : "Years"}`;
  }
  if (days % 30 === 0) {
    const months = days / 30;
    return `${months} ${months === 1 ? "Month" : "Months"}`;
  }
  return `${days} Days`;
}

export function extractApiError(error: unknown, fallback: string): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "response" in error &&
    typeof (error as { response?: unknown }).response === "object"
  ) {
    const response = (
      error as { response?: { data?: { error?: string; details?: string[] } } }
    ).response;
    const data = response?.data;
    if (data?.details?.length) return data.details[0];
    if (data?.error) return data.error;
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function isExternalUrl(url?: string | null): boolean {
  if (!url) return false;
  return /^(https?:)?\/\//i.test(url.trim()) || url.startsWith("mailto:") || url.startsWith("tel:");
}
