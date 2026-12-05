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
