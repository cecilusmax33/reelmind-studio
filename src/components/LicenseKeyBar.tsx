"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "rm_license_key";
export const BALANCE_EVENT = "rm-balance-changed";

export function getStoredLicenseKey(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(STORAGE_KEY) || "";
  } catch {
    return "";
  }
}

/** Headers to attach to AI route calls so the server can spend a credit. */
export function licenseKeyHeaders(): Record<string, string> {
  const key = getStoredLicenseKey();
  return key ? { "x-license-key": key } : {};
}

export function isCreditsRequired(data: unknown): boolean {
  return Boolean(
    data && typeof data === "object" && (data as { error?: string }).error === "credits_required",
  );
}

/** Tell any mounted LicenseKeyBar to re-fetch the balance. */
export function notifyBalanceChanged() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(BALANCE_EVENT));
  }
}

type BarStatus = "idle" | "free" | "ok" | "invalid" | "loading";

export default function LicenseKeyBar() {
  const [savedKey, setSavedKey] = useState("");
  const [input, setInput] = useState("");
  const [balance, setBalance] = useState<number | null>(null);
  const [status, setStatus] = useState<BarStatus>("idle");

  const refresh = useCallback(async (key: string) => {
    if (!key) {
      setBalance(null);
      setStatus("idle");
      return;
    }
    setStatus("loading");
    try {
      const res = await fetch("/api/credits/balance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ key }),
      });
      const data = await res.json();
      if (data.success) {
        setBalance(data.balance);
        setStatus("ok");
      } else if (data.error === "credits_not_configured") {
        setBalance(null);
        setStatus("free");
      } else {
        setBalance(null);
        setStatus("invalid");
      }
    } catch {
      setBalance(null);
      setStatus("idle");
    }
  }, []);

  useEffect(() => {
    const key = getStoredLicenseKey();
    setSavedKey(key);
    refresh(key);
    const onChange = () => refresh(getStoredLicenseKey());
    window.addEventListener(BALANCE_EVENT, onChange);
    return () => window.removeEventListener(BALANCE_EVENT, onChange);
  }, [refresh]);

  const handleSave = () => {
    const key = input.trim().toUpperCase();
    if (!key) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, key);
    } catch {
      // storage unavailable — key still applies to this component's state
    }
    setSavedKey(key);
    setInput("");
    refresh(key);
  };

  const handleClear = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setSavedKey("");
    setBalance(null);
    setStatus("idle");
  };

  return (
    <div className="border-b border-white/10 bg-slate-950/60">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2 text-slate-300">
          <span aria-hidden>🔑</span>
          <span className="whitespace-nowrap text-xs font-semibold">AI License Key</span>
        </div>

        {savedKey ? (
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <span className="rounded-lg border border-white/10 bg-slate-800 px-2.5 py-1.5 font-mono text-xs text-slate-400">
              {savedKey.slice(0, 7)}••••••
            </span>
            {status === "ok" && balance !== null && (
              <span className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-semibold text-emerald-300">
                🪙 {balance} credits left
              </span>
            )}
            {status === "free" && (
              <span className="text-xs text-slate-400">
                AI is free right now — this key activates when credit packs launch.
              </span>
            )}
            {status === "invalid" && (
              <span className="text-xs text-rose-400">
                That key wasn&apos;t recognized. Check it and try again.
              </span>
            )}
            {status === "loading" && <span className="text-xs text-slate-500">Checking balance…</span>}
            <button
              onClick={handleClear}
              className="rounded-lg px-2 py-1.5 text-xs text-slate-400 transition hover:bg-slate-800 hover:text-white"
            >
              ✕ Remove
            </button>
            <a href="/buy" className="ml-auto text-xs font-semibold text-fuchsia-300 transition hover:text-fuchsia-200">
              Get more credits
            </a>
          </div>
        ) : (
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="RM-XXXXXX-XXXXXX-XXXXXX"
              className="min-w-[200px] flex-1 rounded-lg border border-white/10 bg-slate-800 px-3 py-1.5 font-mono text-xs text-white placeholder-slate-500 outline-none focus:border-fuchsia-400"
            />
            <button
              onClick={handleSave}
              disabled={!input.trim()}
              className="rounded-lg bg-gradient-to-r from-fuchsia-500 to-indigo-500 px-3 py-1.5 text-xs font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
            >
              Save key
            </button>
            <a href="/buy" className="ml-auto text-xs font-semibold text-fuchsia-300 transition hover:text-fuchsia-200">
              Get credits
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
