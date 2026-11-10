import Link from "next/link";
import { redirect } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { accessGroups, agents, conversations, coverageReports, documents } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import UpgradeButton from "@/components/UpgradeButton";

export const dynamic = "force-dynamic";

export default async function PortalPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [allGroups, agentRows, myConversations, myReports, myUploads] = await Promise.all([
    db.select().from(accessGroups).orderBy(asc(accessGroups.tierLevel)),
    db.select().from(agents).orderBy(asc(agents.sortOrder)),
    db
      .select()
      .from(conversations)
      .where(eq(conversations.userId, user.id))
      .orderBy(desc(conversations.createdAt)),
    db
      .select()
      .from(coverageReports)
      .where(eq(coverageReports.userId, user.id))
      .orderBy(desc(coverageReports.createdAt)),
    db.select().from(documents).where(eq(documents.uploadedByUserId, user.id)),
  ]);

  const agentById = new Map(agentRows.map((a) => [a.id, a]));
  const myGroupIds = new Set(user.groups.map((g) => g.id));

  return (
    <main className="mx-auto max-w-6xl px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-widest text-fuchsia-400">Member Portal</p>
      <h1 className="mt-2 text-4xl font-black text-white">Your membership &amp; account</h1>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 lg:col-span-1">
          <h2 className="text-lg font-bold text-white">Profile</h2>
          <div className="mt-4 space-y-2 text-sm text-slate-300">
            <p>
              <span className="text-slate-500">Name:</span> {user.name}
            </p>
            <p>
              <span className="text-slate-500">Email:</span> {user.email}
            </p>
            <p>
              <span className="text-slate-500">Member since:</span>{" "}
              {new Date(user.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 lg:col-span-2">
          <h2 className="text-lg font-bold text-white">Access Groups</h2>
          <p className="mt-1 text-sm text-slate-400">
            Access groups control which AI agents and library features are unlocked.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {allGroups.map((group) => {
              const active = myGroupIds.has(group.id);
              return (
                <div
                  key={group.id}
                  className={`rounded-2xl border p-4 ${
                    active ? "border-emerald-400/40 bg-emerald-400/5" : "border-white/10 bg-slate-900/40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">{group.name}</span>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-300">
                      {group.priceLabel}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">{group.description}</p>
                  <p className="mt-2 text-xs font-semibold">
                    {active ? (
                      <span className="text-emerald-400">✓ Active</span>
                    ) : (
                      <span className="text-slate-500">Not joined</span>
                    )}
                  </p>
                </div>
              );
            })}
          </div>
          {user.maxTier < 1 && (
            <div className="mt-6">
              <UpgradeButton />
              <p className="mt-2 text-xs text-slate-500">
                Demo upgrade — instantly unlocks PDF buddy and AI Script Coverage Generator, no payment required.
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="text-lg font-bold text-white">Conversation history ({myConversations.length})</h2>
          {myConversations.length === 0 ? (
            <p className="mt-3 text-sm text-slate-400">No conversations yet.</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {myConversations.map((c) => {
                const agent = agentById.get(c.agentId);
                if (!agent) return null;
                return (
                  <li key={c.id}>
                    <Link
                      href={`/agents/${agent.slug}`}
                      className="flex items-center justify-between rounded-xl border border-white/5 bg-slate-900/50 px-4 py-2.5 text-sm hover:border-white/20"
                    >
                      <span className="text-slate-200">
                        {agent.icon} {agent.name}
                      </span>
                      <span className="text-xs text-slate-500">{new Date(c.createdAt).toLocaleDateString()}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="text-lg font-bold text-white">Script coverage reports ({myReports.length})</h2>
          {myReports.length === 0 ? (
            <p className="mt-3 text-sm text-slate-400">
              No reports yet —{" "}
              <Link href="/agents/script-coverage-generator" className="font-semibold text-fuchsia-300">
                generate your first one
              </Link>
              .
            </p>
          ) : (
            <ul className="mt-4 space-y-2">
              {myReports.map((r) => (
                <li key={r.id} className="rounded-xl border border-white/5 bg-slate-900/50 px-4 py-2.5 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-200">{r.title}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        r.rating === "RECOMMEND"
                          ? "bg-emerald-400/10 text-emerald-300"
                          : r.rating === "PASS"
                            ? "bg-rose-400/10 text-rose-300"
                            : "bg-amber-400/10 text-amber-300"
                      }`}
                    >
                      {r.rating}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{new Date(r.createdAt).toLocaleDateString()}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-10 rounded-3xl border border-white/10 bg-white/[0.03] p-6">
        <h2 className="text-lg font-bold text-white">Your uploaded library documents ({myUploads.length})</h2>
        {myUploads.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">
            <Link href="/documents" className="font-semibold text-fuchsia-300">
              Upload a document
            </Link>{" "}
            to power PDF buddy with your own reference material.
          </p>
        ) : (
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {myUploads.map((d) => (
              <li key={d.id}>
                <Link
                  href={`/documents/${d.slug}`}
                  className="block rounded-xl border border-white/5 bg-slate-900/50 px-4 py-2.5 text-sm text-slate-200 hover:border-white/20"
                >
                  📤 {d.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
