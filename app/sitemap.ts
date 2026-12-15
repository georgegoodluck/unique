import type { MetadataRoute } from "next";
import { getProjects } from "@/lib/content";

export const dynamic = "force-dynamic";

const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

const routes = [
  "",
  "/work",
  "/about",
  "/speaking",
  "/events",
  "/gallery",
  "/reviews",
  "/newsletter",
  "/contact",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getProjects();

  return [
    ...routes.map((route) => ({
      url: `${base}${route}`,
      changeFrequency: "monthly" as const,
      priority: route === "" ? 1 : 0.7,
    })),
    ...projects.map((p) => ({
      url: `${base}/work/${p.slug}`,
      lastModified: new Date(p.created_at),
      priority: 0.6,
    })),
  ];
}
