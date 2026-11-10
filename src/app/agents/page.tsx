import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { agents } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AgentsIndexPage() {
  const [agentRows, user] = await Promise.all([
    db.select().from(agents).orderBy(asc(agents.sortOrder)),
    getCurrentUser(),
  ]);

  const categories = Array.from(new Set(agentRows.map((a) => a.category)));

  return (
    <main className="mx-auto max-w-7xl px-6 py-16">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-fuchsia-400">Studio Agents</p>
        <h1 className="mt-2 text-4xl font-black text-white">Five specialists. One studio.</h1>
        <p className="mt-4 text-slate-400">
          Every agent is grounded in real reference material via retrieval-augmented
          search, so you get specific, actionable answers instead of generic chatbot
          fluff.
        </p>
      </div>

      {categories.map((category) => (
        <section key={category} className="mt-12">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">{category}</h2>
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {agentRows
              .filter((a) => a.category === category)
              .map((agent) => {
                const locked = user ? user.maxTier < agent.requiredTier : agent.requiredTier > 0;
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
                      {agent.requiredTier > 0 && (
                        <span className="rounded-full bg-amber-400/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-300">
                          {locked ? "🔒 Pro" : "Pro"}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-medium text-slate-400">{agent.tagline}</p>
                    <p className="mt-3 text-sm text-slate-500">{agent.description}</p>
                    <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-fuchsia-300">
                      {locked ? "View details" : "Chat now"} <span aria-hidden>→</span>
                    </span>
                  </Link>
                );
              })}
          </div>
        </section>
      ))}
    </main>
  );
}
