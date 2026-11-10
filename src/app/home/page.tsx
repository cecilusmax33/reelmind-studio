import Link from "next/link";
import { redirect } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { agents, conversations, coverageReports, documents } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [agentRows, myConversations, myReports, libraryCount] = await Promise.all([
    db.select().from(agents).orderBy(asc(agents.sortOrder)),
    db
      .select({
        id: conversations.id,
        agentId: conversations.agentId,
        title: conversations.title,
        createdAt: conversations.createdAt,
      })
      .from(conversations)
      .where(eq(conversations.userId, user.id))
      .orderBy(desc(conversations.createdAt))
      .limit(5),
    db
      .select({ id: coverageReports.id })
      .from(coverageReports)
      .where(eq(coverageReports.userId, user.id)),
    db.select({ id: documents.id }).from(documents).where(eq(documents.uploadedByUserId, user.id)),
  ]);

  const agentById = new Map(agentRows.map((a) => [a.id, a]));

  return (
    <main className="mx-auto max-w-7xl px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-fuchsia-400">Studio Home</p>
          <h1 className="mt-1 text-3xl font-black text-white sm:text-4xl">
            Welcome back, {user.name.split(" ")[0]} 👋
          </h1>
        </div>
        <Link
          href="/portal"
          className="rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm font-semibold text-white hover:bg-white/10"
        >
          {user.maxTier >= 1 ? "⭐ Studio Pro Active" : "Upgrade to Studio Pro"}
        </Link>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-xs font-semibold uppercase text-slate-500">Conversations</p>
          <p className="mt-1 text-2xl font-bold text-white">{myConversations.length}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-xs font-semibold uppercase text-slate-500">Coverage Reports</p>
          <p className="mt-1 text-2xl font-bold text-white">{myReports.length}</p>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
          <p className="text-xs font-semibold uppercase text-slate-500">Library Uploads</p>
          <p className="mt-1 text-2xl font-bold text-white">{libraryCount.length}</p>
        </div>
      </div>

      <h2 className="mt-12 text-xl font-bold text-white">Your AI editing crew</h2>
      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {agentRows.map((agent) => {
          const locked = user.maxTier < agent.requiredTier;
          return (
            <Link
              key={agent.id}
              href={`/agents/${agent.slug}`}
              className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-6 transition hover:-translate-y-1 hover:border-white/20"
            >
              <div
                className="mb-4 grid h-12 w-12 place-items-center rounded-2xl text-2xl"
                style={{ background: `linear-gradient(135deg, ${agent.accentFrom}, ${agent.accentTo})` }}
              >
                {agent.icon}
              </div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-bold text-white">{agent.name}</h3>
                {locked && (
                  <span className="rounded-full bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-300">
                    🔒 Pro
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm text-slate-400">{agent.tagline}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-fuchsia-300">
                {locked ? "Unlock in Portal" : "Open chat"} <span aria-hidden>→</span>
              </span>
            </Link>
          );
        })}
      </div>

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="text-lg font-bold text-white">Recent conversations</h2>
          {myConversations.length === 0 ? (
            <p className="mt-3 text-sm text-slate-400">
              No conversations yet — open any agent above to get started.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {myConversations.map((c) => {
                const agent = agentById.get(c.agentId);
                if (!agent) return null;
                return (
                  <li key={c.id}>
                    <Link
                      href={`/agents/${agent.slug}`}
                      className="flex items-center justify-between rounded-xl border border-white/5 bg-slate-900/50 px-4 py-3 text-sm hover:border-white/20"
                    >
                      <span className="flex items-center gap-2 text-slate-200">
                        <span>{agent.icon}</span> {agent.name}
                      </span>
                      <span className="text-xs text-slate-500">
                        {new Date(c.createdAt).toLocaleDateString()}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="text-lg font-bold text-white">Quick actions</h2>
          <div className="mt-4 grid gap-3">
            <Link
              href="/agents/script-coverage-generator"
              className="rounded-xl border border-white/5 bg-slate-900/50 px-4 py-3 text-sm font-medium text-slate-200 hover:border-white/20"
            >
              📝 Generate script coverage
            </Link>
            <Link
              href="/documents"
              className="rounded-xl border border-white/5 bg-slate-900/50 px-4 py-3 text-sm font-medium text-slate-200 hover:border-white/20"
            >
              📄 Upload a document to your library
            </Link>
            <Link
              href="/portal"
              className="rounded-xl border border-white/5 bg-slate-900/50 px-4 py-3 text-sm font-medium text-slate-200 hover:border-white/20"
            >
              🔐 Manage membership &amp; access groups
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
