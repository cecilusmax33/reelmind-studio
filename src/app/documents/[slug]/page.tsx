import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { agents, documents } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function DocumentDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const rows = await db.select().from(documents).where(eq(documents.slug, slug)).limit(1);
  const doc = rows[0];
  if (!doc) notFound();

  const agent = doc.agentId
    ? (await db.select().from(agents).where(eq(agents.id, doc.agentId)).limit(1))[0]
    : null;

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <Link href="/documents" className="text-sm font-semibold text-slate-400 hover:text-white">
        ← All documents
      </Link>

      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-white">{doc.title}</h1>
          <p className="mt-2 text-sm text-slate-400">{doc.description}</p>
        </div>
        {agent && (
          <Link
            href={`/agents/${agent.slug}`}
            className="rounded-full bg-gradient-to-r from-fuchsia-500 to-indigo-500 px-5 py-2.5 text-sm font-bold text-white"
          >
            {agent.icon} Ask {agent.name} about this
          </Link>
        )}
      </div>

      <div className="mt-8 rounded-3xl border border-white/10 bg-white/[0.03] p-8">
        <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-200">
          {doc.content.slice(0, 6000)}
          {doc.content.length > 6000 ? "\n\n… (truncated preview)" : ""}
        </pre>
      </div>
    </main>
  );
}
