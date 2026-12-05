"use client";

import { useState, type FormEvent } from "react";
import { renderLiteMarkdown } from "@/lib/markdown";
import { licenseKeyHeaders, notifyBalanceChanged, isCreditsRequired } from "@/components/LicenseKeyBar";

export default function ScriptCoverageForm() {
  const [title, setTitle] = useState("");
  const [logline, setLogline] = useState("");
  const [scriptText, setScriptText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setReport(null);
    const res = await fetch("/api/coverage", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...licenseKeyHeaders() },
      body: JSON.stringify({ title, logline, scriptText }),
    });
    const data = await res.json();
    setLoading(false);
    notifyBalanceChanged();
    if (!res.ok) {
      setError(
        isCreditsRequired(data)
          ? "You're out of AI credits — add your license key above or buy a credit pack at /buy."
          : (data.error ?? "Something went wrong."),
      );
      return;
    }
    setReport(data.report.report);
  }

  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.02] p-6">
      <h2 className="text-lg font-bold text-white">📝 Generate script coverage</h2>
      <p className="mt-1 text-sm text-slate-400">
        Paste an excerpt or full screenplay below. Coverage is generated instantly and
        saved to your account.
      </p>
      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-300">Title</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-2.5 text-sm text-white outline-none focus:border-fuchsia-400"
              placeholder="Midnight Reel"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-300">Logline (optional)</label>
            <input
              value={logline}
              onChange={(e) => setLogline(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-2.5 text-sm text-white outline-none focus:border-fuchsia-400"
              placeholder="A weary editor discovers…"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-300">Script text</label>
          <textarea
            required
            value={scriptText}
            onChange={(e) => setScriptText(e.target.value)}
            rows={10}
            className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-fuchsia-400"
            placeholder={"INT. EDIT BAY - NIGHT\n\nAVA stares at a wall of dailies…"}
          />
        </div>
        {error && <p className="text-sm font-medium text-rose-400">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="rounded-xl bg-gradient-to-r from-fuchsia-500 to-indigo-500 px-6 py-3 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-50"
        >
          {loading ? "Analyzing script…" : "Generate coverage"}
        </button>
      </form>

      {report && (
        <div className="mt-8 rounded-2xl border border-white/10 bg-slate-900/60 p-6">
          <div className="markdown-lite text-sm text-slate-100" dangerouslySetInnerHTML={{ __html: renderLiteMarkdown(report) }} />
        </div>
      )}
    </div>
  );
}
