import { getProjects } from "@/lib/content";

export default async function Home() {
  const projects = await getProjects();

  return (
    <div className="container-x py-24">
      <p className="eyebrow mb-4">Connection test</p>
      <h1 className="text-h1">{projects.length} projects loaded</h1>
      <ul className="mt-8 space-y-2">
        {projects.map((p) => (
          <li key={p.id} className="border-b border-line py-3">
            {p.title} <span className="text-muted">({p.category})</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
