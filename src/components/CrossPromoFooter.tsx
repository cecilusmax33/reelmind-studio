const SIBLINGS = [
  {
    name: "SecDork AI",
    tagline: "Find your exposed files before attackers do",
    href: "https://dorkshield.vercel.app",
  },
  {
    name: "VideoSuite AI",
    tagline: "AI crew for Premiere Pro & DaVinci Resolve",
    href: "https://videosuite-ai.vercel.app",
  },
  {
    name: "MindStudio",
    tagline: "Describe an app, AI builds it",
    href: "https://mindstudio-appbuilder.vercel.app",
  },
  {
    name: "Aegis Terminal Academy",
    tagline: "Free gamified cybersecurity training",
    href: "https://aegis-terminal-pied.vercel.app",
  },
  {
    name: "AST Forge",
    tagline: "AI UI component generator",
    href: "https://execode-1.vercel.app",
  },
] as const;

export default function CrossPromoFooter() {
  return (
    <footer className="border-t border-white/10 bg-slate-950">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <h2 className="flex items-center justify-center gap-2.5 text-center text-sm font-semibold uppercase tracking-widest text-fuchsia-300">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/catalyst-vector-icon.webp"
            alt=""
            width={28}
            height={28}
            className="h-7 w-7 rounded-md"
          />
          More from Catalyst Vector AIA
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {SIBLINGS.map((sibling) => (
            <a
              key={sibling.href}
              href={sibling.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/[0.05]"
            >
              <span className="block font-semibold text-white transition group-hover:text-fuchsia-200">
                {sibling.name}
              </span>
              <span className="mt-1 block text-sm leading-relaxed text-slate-400">
                {sibling.tagline}
              </span>
            </a>
          ))}
        </div>
      </div>
            <nav aria-label="Legal" className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs">
          <a href="https://catalystvector-bio.vercel.app/terms.html" target="_blank" rel="noopener noreferrer">Terms of Service</a>
          <a href="https://catalystvector-bio.vercel.app/privacy.html" target="_blank" rel="noopener noreferrer">Privacy Policy</a>
          <a href="https://catalystvector-bio.vercel.app/refunds.html" target="_blank" rel="noopener noreferrer">Refund Policy</a>
        </nav>
      </footer>
  );
}
