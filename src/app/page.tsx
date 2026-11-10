import Link from "next/link";
import { asc } from "drizzle-orm";
import { db } from "@/db";
import { agents } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function LandingPage() {
  const [agentRows, user] = await Promise.all([
    db.select().from(agents).orderBy(asc(agents.sortOrder)),
    getCurrentUser(),
  ]);

  return (
    <main className="overflow-hidden bg-slate-950">
      {/* Hero */}
      <section className="relative isolate px-6 pb-24 pt-20 sm:pt-28">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_rgba(139,92,246,0.35),_transparent_60%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -top-40 right-0 -z-10 h-[500px] w-[500px] rounded-full bg-fuchsia-600/20 blur-[120px]"
        />
        <div className="mx-auto max-w-5xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-fuchsia-300">
            ✦ AI-Powered Video Editing Suite
          </span>
          <h1 className="mt-6 text-balance text-5xl font-black leading-[1.05] tracking-tight text-white sm:text-7xl">
            Ship better cuts with a full
            <span className="bg-gradient-to-r from-fuchsia-400 via-purple-400 to-indigo-400 bg-clip-text text-transparent">
              {" "}
              AI editing crew{" "}
            </span>
            behind you.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-300">
            ReelMind Studio pairs five specialist AI agents, a searchable document
            library, and a members portal so every editor — from first cut to color
            grade — always has an expert on call. Built to outlast every "quit after
            launch" template out there.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              href={user ? "/home" : "/signup"}
              className="rounded-full bg-gradient-to-r from-fuchsia-500 to-indigo-500 px-8 py-3.5 text-base font-bold text-white shadow-xl shadow-purple-500/30 transition hover:scale-[1.02]"
            >
              {user ? "Go to your Studio →" : "Start Free — No Card Needed"}
            </Link>
            <Link
              href="/agents"
              className="rounded-full border border-white/15 bg-white/5 px-8 py-3.5 text-base font-semibold text-white transition hover:bg-white/10"
            >
              Explore the 5 AI Agents
            </Link>
          </div>
          <p className="mt-4 text-sm text-slate-500">
            Free tier includes Premiere Pro Pal, Resolve Guide Bot &amp; the Filmmaker
            community bot. Upgrade to Studio Pro for PDF buddy + Script Coverage.
          </p>
        </div>
      </section>

      {/* Stats strip */}
      <section className="border-y border-white/10 bg-white/[0.02] py-10">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 text-center sm:grid-cols-4">
          {[
            ["5", "Specialist AI Agents"],
            ["24/7", "Instant Answers"],
            ["7+", "Reference Manuals Indexed"],
            ["2", "Membership Tiers"],
          ].map(([value, label]) => (
            <div key={label}>
              <div className="text-3xl font-black text-white">{value}</div>
              <div className="mt-1 text-sm text-slate-400">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Agents showcase */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Meet your AI editing agents
          </h2>
          <p className="mt-4 text-slate-400">
            Every agent is grounded with real reference manuals via retrieval-augmented
            generation, so answers stay specific — not generic chatbot fluff.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {agentRows.map((agent) => (
            <Link
              key={agent.id}
              href={`/agents/${agent.slug}`}
              className="group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] p-6 transition hover:-translate-y-1 hover:border-white/20"
            >
              <div
                aria-hidden
                className="absolute -right-10 -top-10 h-32 w-32 rounded-full opacity-20 blur-2xl transition group-hover:opacity-40"
                style={{ background: `linear-gradient(135deg, ${agent.accentFrom}, ${agent.accentTo})` }}
              />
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
                    Pro
                  </span>
                )}
              </div>
              <p className="mt-1 text-sm font-medium text-slate-400">{agent.tagline}</p>
              <p className="mt-3 text-sm text-slate-500">{agent.description}</p>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-fuchsia-300">
                Chat now <span aria-hidden>→</span>
              </span>
            </Link>
          ))}

          <div className="relative overflow-hidden rounded-3xl border border-dashed border-white/15 bg-white/[0.02] p-6">
            <div className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-2xl">📚</div>
            <h3 className="text-lg font-bold text-white">Studio Document Library</h3>
            <p className="mt-1 text-sm font-medium text-slate-400">Upload your own PDFs</p>
            <p className="mt-3 text-sm text-slate-500">
              Manuals, scripts, contracts, call sheets — upload to your library and PDF
              buddy will index and answer questions about them instantly.
            </p>
            <Link
              href="/documents"
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-emerald-300"
            >
              Browse documents <span aria-hidden>→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Feature grid */}
      <section className="border-t border-white/10 bg-white/[0.02] py-24">
        <div className="mx-auto max-w-7xl px-6">
          <h2 className="text-center text-3xl font-bold text-white sm:text-4xl">
            Everything a modern editing studio needs
          </h2>
          <div className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: "⚡",
                title: "Grounded, not generic",
                body: "Every answer is retrieved from real editing manuals via full-text search, then composed into a clear, actionable response.",
              },
              {
                icon: "🧠",
                title: "Script Coverage Generator",
                body: "Paste a script and get studio-style coverage: logline, structure notes, strengths/weaknesses, and a RECOMMEND/CONSIDER/PASS rating.",
              },
              {
                icon: "📄",
                title: "PDF buddy document Q&A",
                body: "Upload contracts, shot lists, or manuals — PDF buddy chunks and indexes them so you can ask precise questions.",
              },
              {
                icon: "🎛️",
                title: "Multi-NLE coverage",
                body: "Dedicated specialists for Adobe Premiere Pro and DaVinci Resolve 17 mean you're never stuck between software switches.",
              },
              {
                icon: "🎥",
                title: "Community built-in",
                body: "Filmmaker Meetup Info-bot connects you to real-world crews, festivals, and feedback etiquette.",
              },
              {
                icon: "🔐",
                title: "Member Portal & Access Groups",
                body: "Free and Studio Pro access groups gate premium agents while keeping the core toolkit free forever.",
              },
            ].map((f) => (
              <div key={f.title} className="rounded-2xl border border-white/10 bg-slate-950/40 p-6">
                <div className="text-3xl">{f.icon}</div>
                <h3 className="mt-4 text-lg font-bold text-white">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-400">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-24">
        <div className="mx-auto max-w-4xl rounded-[2.5rem] border border-white/10 bg-gradient-to-br from-fuchsia-600/20 via-purple-700/20 to-indigo-700/20 p-12 text-center">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Your edit deserves an AI crew that never quits.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-slate-300">
            Create your free account and start chatting with Premiere Pro Pal or the
            DaVinci Resolve Guide Bot in under a minute.
          </p>
          <Link
            href={user ? "/home" : "/signup"}
            className="mt-8 inline-block rounded-full bg-white px-8 py-3.5 text-base font-bold text-slate-950 shadow-xl transition hover:scale-[1.02]"
          >
            {user ? "Open Studio" : "Create Free Account"}
          </Link>
        </div>
      </section>

      <footer className="border-t border-white/10 py-10 text-center text-sm text-slate-500">
        © {new Date().getFullYear()} ReelMind Studio. Built for filmmakers who ship.
      </footer>
    </main>
  );
}
