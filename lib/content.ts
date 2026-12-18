import { createPublicClient } from "@/lib/supabase/public";
import type {
  GalleryItem,
  Project,
  Recognition,
  Review,
  SiteDocument,
  SiteEvent,
  Speaking,
  Stat,
  NewsletterIssue,
  Conversation,
} from "@/lib/types";

/**
 * Runs a Supabase query and returns [] on failure,
 * so a database hiccup never takes a whole page down.
 */
async function safeList<T>(
  run: (db: ReturnType<typeof createPublicClient>) => PromiseLike<{
    data: T[] | null;
    error: { message: string } | null;
  }>,
): Promise<T[]> {
  try {
    const db = createPublicClient();
    const { data, error } = await run(db);
    if (error) {
      console.error("[content]", error.message);
      return [];
    }
    return data ?? [];
  } catch (err) {
    console.error("[content]", err);
    return [];
  }
}

// ---------- Projects ----------
export function getProjects(): Promise<Project[]> {
  return safeList<Project>((db) =>
    db
      .from("projects")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true }),
  );
}

export function getFeaturedProjects(limit = 3): Promise<Project[]> {
  return safeList<Project>((db) =>
    db
      .from("projects")
      .select("*")
      .eq("published", true)
      .eq("featured", true)
      .order("sort_order", { ascending: true })
      .limit(limit),
  );
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  try {
    const db = createPublicClient();
    const { data, error } = await db
      .from("projects")
      .select("*")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();
    if (error) {
      console.error("[content]", error.message);
      return null;
    }
    return data as Project | null;
  } catch (err) {
    console.error("[content]", err);
    return null;
  }
}

// ---------- Gallery ----------
export function getGallery(): Promise<GalleryItem[]> {
  return safeList<GalleryItem>((db) =>
    db
      .from("gallery_items")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false }),
  );
}

// ---------- Speaking & events ----------
export function getSpeaking(): Promise<Speaking[]> {
  return safeList<Speaking>((db) =>
    db
      .from("speaking")
      .select("*")
      .eq("published", true)
      .order("event_date", { ascending: false, nullsFirst: false }),
  );
}

export function getEvents(): Promise<SiteEvent[]> {
  return safeList<SiteEvent>((db) =>
    db
      .from("events")
      .select("*")
      .eq("published", true)
      .order("event_date", { ascending: true }),
  );
}

// ---------- Social proof ----------
export function getReviews(): Promise<Review[]> {
  return safeList<Review>((db) =>
    db
      .from("reviews")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true }),
  );
}

export function getStats(): Promise<Stat[]> {
  return safeList<Stat>((db) =>
    db
      .from("stats")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true }),
  );
}

export function getRecognitions(): Promise<Recognition[]> {
  return safeList<Recognition>((db) =>
    db
      .from("recognitions")
      .select("*")
      .eq("published", true)
      .order("year", { ascending: false, nullsFirst: false }),
  );
}

// ---------- Downloads ----------
export function getDocuments(): Promise<SiteDocument[]> {
  return safeList<SiteDocument>((db) =>
    db
      .from("documents")
      .select("*")
      .eq("published", true)
      .order("sort_order", { ascending: true }),
  );
}

// ---------- Newsletter ----------
export function getIssues(): Promise<NewsletterIssue[]> {
  return safeList<NewsletterIssue>((db) =>
    db
      .from("newsletter_issues")
      .select("*")
      .eq("published", true)
      .order("issue_date", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false }),
  );
}

export async function getIssueBySlug(
  slug: string,
): Promise<NewsletterIssue | null> {
  try {
    const db = createPublicClient();
    const { data, error } = await db
      .from("newsletter_issues")
      .select("*")
      .eq("slug", slug)
      .eq("published", true)
      .maybeSingle();
    if (error) {
      console.error("[content]", error.message);
      return null;
    }
    return data as NewsletterIssue | null;
  } catch (err) {
    console.error("[content]", err);
    return null;
  }
}

// ---------- Conversations ----------
export function getConversations(): Promise<Conversation[]> {
  return safeList<Conversation>((db) =>
    db
      .from("conversations")
      .select("*")
      .eq("published", true)
      .order("conversation_date", { ascending: false, nullsFirst: false })
      .order("sort_order", { ascending: true }),
  );
}
