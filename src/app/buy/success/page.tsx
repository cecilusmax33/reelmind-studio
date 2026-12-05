"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function SuccessInner() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [state, setState] = useState<"loading" | "found" | "pending" | "missing">("loading");
  const [licenseKey, setLicenseKey] = useState("");
  const [packName, setPackName] = useState("");
  const [balance, setBalance] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!sessionId) {
      setState("missing");
      return;
    }
    let cancelled = false;
    setState("loading");
    (async () => {
      try {
        const res = await fetch(
          `/api/credits/key-for-session?session_id=${encodeURIComponent(sessionId)}`,
        );
        const data = await res.json();
        if (cancelled) return;
        if (data.success) {
          setLicenseKey(data.key);
          setPackName(data.pack);
          setBalance(data.balance);
          setState("found");
          // Save it locally too, so the app picks it up without pasting.
          try {
            window.localStorage.setItem("rm_license_key", data.key);
          } catch {
            // storage unavailable — buyer still has the key on screen
          }
        } else {
          setState("pending");
        }
      } catch {
        if (!cancelled) setState("pending");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sessionId, attempt]);

  const copyKey = () => {
    navigator.clipboard.writeText(licenseKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-white/[0.03] p-8 text-center shadow-xl">
      {state === "found" ? (
        <>
          <div className="mb-4 text-5xl">✅</div>
          <h1 className="mb-2 text-2xl font-black text-white">Payment confirmed</h1>
          <p className="mb-6 text-sm text-slate-400">
            Your{" "}
            {packName ? (
              <span className="font-semibold capitalize text-slate-200">{packName}</span>
            ) : (
              ""
            )}{" "}
            pack
            {balance !== null ? (
              <>
                {" "}
                — <span className="font-semibold text-slate-200">{balance} credits</span>
              </>
            ) : (
              ""
            )}{" "}
            is ready. Here&apos;s your license key:
          </p>
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-fuchsia-500/40 bg-slate-950 px-4 py-3">
            <span aria-hidden>🔑</span>
            <span className="flex-1 break-all font-mono text-sm tracking-wider text-fuchsia-200 sm:text-base">
              {licenseKey}
            </span>
            <button
              onClick={copyKey}
              className="flex-shrink-0 rounded-lg bg-slate-800 px-3 py-1.5 text-xs text-slate-200 transition hover:bg-slate-700"
            >
              {copied ? "Copied" : "Copy"}
            </button>
          </div>
          <p className="mb-6 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-xs leading-relaxed text-amber-200/90">
            Save this key now — write it down or keep it in your password manager. It&apos;s the
            only way to spend your credits, and it can&apos;t be shown again. We&apos;ve also saved
            it in this browser, so the app should pick it up automatically.
          </p>
          <Link
            href="/agents"
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-500 to-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Open the AI agents →
          </Link>
        </>
      ) : state === "missing" ? (
        <>
          <div className="mb-4 text-5xl">🔑</div>
          <h1 className="mb-2 text-2xl font-black text-white">No checkout session found</h1>
          <p className="mb-6 text-sm leading-relaxed text-slate-400">
            This page needs the link from your completed payment. If you just paid, use the
            confirmation link from Stripe, or head back to the app.
          </p>
          <Link
            href="/buy"
            className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-slate-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Back to credit packs
          </Link>
        </>
      ) : (
        <>
          <div className="mb-4 animate-spin text-5xl">⏳</div>
          <h1 className="mb-2 text-2xl font-black text-white">Payment still processing</h1>
          <p className="mb-6 text-sm leading-relaxed text-slate-400">
            Your payment went through — your license key is being created. It usually takes a few
            seconds. Give it a moment, then check again.
          </p>
          <button
            onClick={() => setAttempt((a) => a + 1)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-500 to-indigo-500 px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90"
          >
            Check again
          </button>
        </>
      )}
    </div>
  );
}

export default function BuySuccessPage() {
  return (
    <main className="flex items-center justify-center px-4 py-16">
      <Suspense
        fallback={
          <div className="w-full max-w-lg rounded-3xl border border-white/10 bg-white/[0.03] p-8 text-center text-sm text-slate-400">
            Loading…
          </div>
        }
      >
        <SuccessInner />
      </Suspense>
    </main>
  );
}
