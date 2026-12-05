"use client";

import { useEffect, useRef, useState } from "react";
import { renderLiteMarkdown } from "@/lib/markdown";
import { licenseKeyHeaders, notifyBalanceChanged, isCreditsRequired } from "@/components/LicenseKeyBar";

export type ChatAgent = {
  slug: string;
  name: string;
  icon: string;
  accentFrom: string;
  accentTo: string;
  suggestedPrompts: string[];
};

type Message = {
  id: number | string;
  role: string;
  content: string;
  createdAt?: string;
};

export default function ChatWindow({ agent }: { agent: ChatAgent }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ignore = false;
    async function loadHistory() {
      const res = await fetch(`/api/agents/${agent.slug}/chat`);
      if (ignore) return;
      if (res.ok) {
        const data = await res.json();
        setMessages(data.messages ?? []);
      }
      setInitializing(false);
    }
    loadHistory();
    return () => {
      ignore = true;
    };
  }, [agent.slug]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text: string) {
    const content = text.trim();
    if (!content || loading) return;
    setError(null);
    setInput("");
    setMessages((prev) => [...prev, { id: `local-${Date.now()}`, role: "user", content }]);
    setLoading(true);

    try {
      const res = await fetch(`/api/agents/${agent.slug}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...licenseKeyHeaders() },
        body: JSON.stringify({ message: content }),
      });
      const data = await res.json();
      notifyBalanceChanged();
      if (!res.ok) {
        setError(
          isCreditsRequired(data)
            ? "You're out of AI credits — add your license key above or buy a credit pack at /buy."
            : (data.error ?? "Something went wrong."),
        );
        return;
      }
      setMessages((prev) => [...prev, data.message]);
    } catch {
      setError("Network error — please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-[70vh] min-h-[520px] flex-col overflow-hidden rounded-3xl border border-white/10 bg-white/[0.02]">
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto p-6">
        {initializing ? (
          <p className="text-sm text-slate-500">Loading conversation…</p>
        ) : messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
            <div
              className="grid h-14 w-14 place-items-center rounded-2xl text-3xl"
              style={{ background: `linear-gradient(135deg, ${agent.accentFrom}, ${agent.accentTo})` }}
            >
              {agent.icon}
            </div>
            <p className="max-w-sm text-sm text-slate-400">
              Ask {agent.name} anything — try one of these to get started:
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              {agent.suggestedPrompts.map((p) => (
                <button
                  key={p}
                  onClick={() => sendMessage(p)}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-white/30"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
              <div
                className={`markdown-lite max-w-[85%] rounded-2xl px-4 py-3 text-sm ${
                  m.role === "user"
                    ? "bg-gradient-to-br from-fuchsia-500 to-indigo-500 text-white"
                    : "border border-white/10 bg-slate-900/70 text-slate-100"
                }`}
                dangerouslySetInnerHTML={{ __html: renderLiteMarkdown(m.content) }}
              />
            </div>
          ))
        )}
        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl border border-white/10 bg-slate-900/70 px-4 py-3 text-sm text-slate-400">
              {agent.icon} thinking…
            </div>
          </div>
        )}
      </div>

      {error && <p className="px-6 pb-2 text-sm font-medium text-rose-400">{error}</p>}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex gap-3 border-t border-white/10 p-4"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Message ${agent.name}…`}
          className="flex-1 rounded-xl border border-white/10 bg-slate-900 px-4 py-3 text-sm text-white outline-none focus:border-fuchsia-400"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="rounded-xl bg-gradient-to-r from-fuchsia-500 to-indigo-500 px-5 py-3 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-40"
        >
          Send
        </button>
      </form>
    </div>
  );
}
