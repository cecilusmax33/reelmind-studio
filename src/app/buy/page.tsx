import Link from "next/link";
import { PACKS, type PackId } from "@/lib/credits";

// Read the Stripe Payment Link env vars at request time so links added in
// the Vercel dashboard take effect without a code change.
export const dynamic = "force-dynamic";

const LINK_ENV: Record<PackId, string | undefined> = {
  starter: process.env.NEXT_PUBLIC_STRIPE_LINK_STARTER,
  pro: process.env.NEXT_PUBLIC_STRIPE_LINK_PRO,
  power: process.env.NEXT_PUBLIC_STRIPE_LINK_POWER,
};

const PACK_ORDER: PackId[] = ["starter", "pro", "power"];

const PACK_BLURBS: Record<PackId, string> = {
  starter: "Enough agent chats and script coverage reports to finish a project pass.",
  pro: "For regular editing sessions, agent advice, and coverage on every draft.",
  power: "For heavy users and small teams leaning on the AI agents every day.",
};

export default function BuyPage() {
  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <Link href="/" className="mb-8 inline-flex items-center gap-2 text-xs text-slate-400 transition hover:text-white">
        ← Back to ReelMind Studio
      </Link>

      <div className="mb-10 text-center">
        <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-fuchsia-500/30 bg-fuchsia-500/10 text-2xl">
          🪙
        </div>
        <h1 className="mb-3 text-3xl font-black text-white">AI Credit Packs</h1>
        <p className="mx-auto max-w-xl text-sm leading-relaxed text-slate-400">
          Browsing the agents, documents, and member portal is free. The AI features —
          agent chat and AI script coverage — run on credits.
          <span className="font-semibold text-slate-200"> 1 credit = 1 AI action.</span>{" "}
          Buy once, use them whenever. No subscription, credits don&apos;t expire.
        </p>
      </div>

      <div className="mb-10 grid grid-cols-1 gap-5 md:grid-cols-3">
        {PACK_ORDER.map((packId) => {
          const pack = PACKS[packId];
          const link = LINK_ENV[packId];
          const isPro = packId === "pro";
          const perCredit = (pack.priceUsd / pack.credits) * 100;
          return (
            <div
              key={packId}
              className={`relative flex flex-col rounded-3xl border p-6 shadow-xl ${
                isPro
                  ? "border-fuchsia-500/60 bg-slate-900 shadow-fuchsia-500/10"
                  : "border-white/10 bg-white/[0.03]"
              }`}
            >
              {isPro && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-fuchsia-500 to-indigo-500 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                  Best value
                </span>
              )}
              <h2 className="text-lg font-bold text-white">{pack.name}</h2>
              <p className="mb-5 mt-1 min-h-[2rem] text-xs text-slate-400">{PACK_BLURBS[packId]}</p>
              <div className="mb-1 flex items-baseline gap-2">
                <span className="text-4xl font-black text-white">${pack.priceUsd}</span>
                <span className="text-xs text-slate-400">one-time</span>
              </div>
              <p className="mb-1 text-sm font-semibold text-fuchsia-300">{pack.credits} credits</p>
              <p className="mb-6 text-xs text-slate-500">{perCredit.toFixed(1)}¢ per AI action</p>
              <ul className="mb-6 space-y-2 text-xs text-slate-300">
                <li>✓ Works in agent chat and AI script coverage</li>
                <li>✓ License key delivered on screen after payment</li>
                <li>✓ Credits never expire</li>
              </ul>
              {link ? (
                <a
                  href={link}
                  className={`mt-auto block rounded-xl px-5 py-3 text-center text-sm font-semibold transition ${
                    isPro
                      ? "bg-gradient-to-r from-fuchsia-500 to-indigo-500 text-white shadow-lg shadow-fuchsia-500/25 hover:opacity-90"
                      : "border border-white/15 bg-slate-800 text-white hover:bg-slate-700"
                  }`}
                >
                  Buy {pack.name} — ${pack.priceUsd}
                </a>
              ) : (
                <button
                  disabled
                  className="mt-auto block w-full cursor-not-allowed rounded-xl border border-white/10 bg-slate-800/60 px-5 py-3 text-sm font-semibold text-slate-500"
                >
                  Checkout opening soon
                </button>
              )}
            </div>
          );
        })}
      </div>

      <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-6">
        <h3 className="mb-3 text-sm font-bold text-white">🛡️ How it works</h3>
        <ol className="list-none space-y-2 text-xs leading-relaxed text-slate-400">
          <li>
            <span className="font-semibold text-slate-200">1.</span> Pay once with any major card — no
            subscription.
          </li>
          <li>
            <span className="font-semibold text-slate-200">2.</span> Your license key appears on the
            confirmation screen right after payment.{" "}
            <span className="font-semibold text-slate-200">Save it somewhere safe</span> — it&apos;s how
            the app knows your balance.
          </li>
          <li>
            <span className="font-semibold text-slate-200">3.</span> Paste the key into the license bar
            at the top of the app. Each AI action spends 1 credit, and your remaining balance shows
            right in the app.
          </li>
        </ol>
      </div>
    </main>
  );
}
