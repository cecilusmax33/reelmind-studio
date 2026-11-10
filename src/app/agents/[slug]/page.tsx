import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { agents, documents } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import ChatWindow from "@/components/ChatWindow";
import ScriptCoverageForm from "@/components/ScriptCoverageForm";
import DocumentUploadForm from "@/components/DocumentUploadForm";

export const dynamic = "force-dynamic";

export default async function AgentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [agentRows, user] = await Promise.all([
    db.select().from(agents).where(eq(agents.slug, slug)).limit(1),
    getCurrentUser(),
  ]);
  const agent = agentRows[0];
  if (!agent) notFound();

  const suggestedPrompts: string[] = JSON.parse(agent.suggestedPrompts || "[]");

  const relatedDocs = await db
    .select({ id: documents.id, title: documents.title, description: documents.description, sourceType: documents.sourceType })
    .from(documents)
    .where(eq(documents.agentId, agent.id));

  const locked = user ? user.maxTier < agent.requiredTier : agent.requiredTier > 0;

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div
            className="grid h-14 w-14 place-items-center rounded-2xl text-3xl"
            style={{ background: `linear-gradient(135deg, ${agent.accentFrom}, ${agent.accentTo})` }}
          >
            {agent.icon}
          </div>
          <div>
            <h1 className="text-2xl font-black text-white sm:text-3xl">{agent.name}</h1>
            <p className="text-sm text-slate-400">{agent.tagline}</p>
          </div>
        </div>
        <Link href="/agents" className="text-sm font-semibold text-slate-400 hover:text-white">
          ← All agents
        </Link>
      </div>

      <p className="mt-6 max-w-3xl text-slate-300">{agent.description}</p>

      {relatedDocs.length > 0 && (
        <div className="mt-6 flex flex-wrap gap-2">
          {relatedDocs.map((d) => (
            <span
              key={d.id}
              className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300"
              title={d.description}
            >
              📎 {d.title}
            </span>
          ))}
        </div>
      )}

      <div className="mt-8">
        {!user ? (
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-10 text-center">
            <p className="text-lg font-semibold text-white">Sign in to start chatting with {agent.name}</p>
            <p className="mt-2 text-sm text-slate-400">
              Free accounts include this agent{agent.requiredTier > 0 ? " with a Studio Pro upgrade" : ""}.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/signup"
                className="rounded-full bg-gradient-to-r from-fuchsia-500 to-indigo-500 px-6 py-2.5 text-sm font-bold text-white"
              >
                Create free account
              </Link>
              <Link href="/login" className="rounded-full border border-white/15 px-6 py-2.5 text-sm font-semibold text-white">
                Log in
              </Link>
            </div>
          </div>
        ) : locked ? (
          <div className="rounded-3xl border border-amber-400/20 bg-amber-400/5 p-10 text-center">
            <p className="text-lg font-semibold text-white">🔒 {agent.name} is a Studio Pro agent</p>
            <p className="mt-2 text-sm text-slate-300">
              Upgrade instantly from the Member Portal to unlock this agent and the rest of the Pro toolkit.
            </p>
            <Link
              href="/portal"
              className="mt-6 inline-block rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-2.5 text-sm font-bold text-slate-950"
            >
              Upgrade to Studio Pro
            </Link>
          </div>
        ) : agent.slug === "script-coverage-generator" ? (
          <div className="space-y-8">
            <ScriptCoverageForm />
            <ChatWindow
              agent={{
                slug: agent.slug,
                name: agent.name,
                icon: agent.icon,
                accentFrom: agent.accentFrom,
                accentTo: agent.accentTo,
                suggestedPrompts,
              }}
            />
          </div>
        ) : agent.slug === "pdf-buddy" ? (
          <div className="space-y-8">
            <DocumentUploadForm canUpload={user.maxTier >= 1} />
            <ChatWindow
              agent={{
                slug: agent.slug,
                name: agent.name,
                icon: agent.icon,
                accentFrom: agent.accentFrom,
                accentTo: agent.accentTo,
                suggestedPrompts,
              }}
            />
          </div>
        ) : (
          <ChatWindow
            agent={{
              slug: agent.slug,
              name: agent.name,
              icon: agent.icon,
              accentFrom: agent.accentFrom,
              accentTo: agent.accentTo,
              suggestedPrompts,
            }}
          />
        )}
      </div>
    </main>
  );
}
