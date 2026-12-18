/** Tells the public site to refresh after an admin edit. Never throws. */
export async function refreshSite(): Promise<void> {
  try {
    await fetch("/api/admin/revalidate", { method: "POST" });
  } catch {
    // The 5-minute cache window covers any failure here.
  }
}
