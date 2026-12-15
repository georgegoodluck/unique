export function formatDate(
  value: string | null,
  options: Intl.DateTimeFormatOptions = {
    day: "numeric",
    month: "long",
    year: "numeric",
  }
): string {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-GB", options);
}

export function isUpcoming(value: string): boolean {
  return new Date(value).getTime() >= Date.now();
}

// Admin timestamps are shown in the owner's timezone, not the server's.
const ADMIN_TZ = "Africa/Lagos"; // TODO: confirm Unique's timezone

export function formatDateTime(value: string): string {
  return new Date(value).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: ADMIN_TZ,
  });
}

export function todayLabel(): string {
  return new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: ADMIN_TZ,
  });
}
