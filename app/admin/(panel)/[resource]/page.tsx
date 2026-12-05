import { notFound } from "next/navigation";
import ResourceManager from "@/components/admin/ResourceManager";
import { isResourceKey, resources, type AdminRow } from "@/lib/admin-config";
import { createClient } from "@/lib/supabase/server";

type Props = { params: Promise<{ resource: string }> };

export default async function AdminResourcePage({ params }: Props) {
  const { resource } = await params;
  if (!isResourceKey(resource)) notFound();

  const config = resources[resource];
  const db = await createClient();
  const { data, error } = await db
    .from(config.table)
    .select("*")
    .order(config.orderBy.column, { ascending: config.orderBy.ascending });

  if (error) console.error("[admin]", config.table, error.message);

  return <ResourceManager resource={resource} rows={(data ?? []) as AdminRow[]} />;
}
