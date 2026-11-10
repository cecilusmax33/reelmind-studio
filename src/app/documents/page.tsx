import Link from "next/link";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { agents, documents } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import DocumentUploadForm from "@/components/DocumentUploadForm";

export const dynamic = "force-dynamic";

export default async function DocumentsPage() {
  const [docRows, agentRows, user] = await Promise.all([
    db.select().from(documents).orderBy(desc(documents.createdAt)),
    db.select().from(agents),
    getCurrentUser(),
  ]);

  const agentById = new Map(agentRows.map((a) => [a.id, a]));

  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-emerald-400">Studio Library</p>
        <h1 className="mt-2 text-4xl font-black text-white">Documents that power your agents</h1>
        <p className="mt-4 text-slate-400">
          Built-in manuals ground every agent's answers. Studio Pro members can upload
          their own PDFs and text files for PDF buddy to index and answer questions
          about.
        </p>
      </div>

      <div className="mt-8">
        {user ? (
          <DocumentUploadForm canUpload={user.maxTier >= 1} />
        ) : (
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 text-sm text-slate-300">
            <Link href="/login" className="font-semibold text-fuchsia-300">
              Log in
            </Link>{" "}
            to upload your own documents to the Studio Library.
          </div>
        )}
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {docRows.map((doc) => {
          const agent = doc.agentId ? agentById.get(doc.agentId) : null;
          return (
            <Link
              key={doc.id}
              href={`/documents/${doc.slug}`}
              className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:-translate-y-1 hover:border-white/20"
            >
              <div className="flex items-center justify-between">
                <span className="text-2xl">{doc.sourceType === "upload" ? "📤" : "📚"}</span>
                <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                  {doc.sourceType === "upload" ? "Uploaded" : "Built-in"}
                </span>
              </div>
              <h3 className="mt-3 line-clamp-2 text-sm font-bold text-white">{doc.title}</h3>
              <p className="mt-1 line-clamp-2 text-xs text-slate-400">{doc.description}</p>
              {agent && (
                <p className="mt-3 text-xs font-medium text-fuchsia-300">
                  {agent.icon} Powers {agent.name}
                </p>
              )}
              <p className="mt-2 text-[11px] text-slate-500">~{doc.pages} pages · {new Date(doc.createdAt).toLocaleDateString()}</p>
            </Link>
          );
        })}
      </div>
    </main>
  );
}
