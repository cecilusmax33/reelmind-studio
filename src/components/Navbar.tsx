"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export type NavUser = {
  id: number;
  name: string;
  email: string;
  maxTier: number;
} | null;

export default function Navbar({ user }: { user: NavUser }) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    await fetch("/api/auth/logout", { method: "POST" });
    setLoggingOut(false);
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2 text-white">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-fuchsia-500 via-purple-500 to-indigo-500 text-lg shadow-lg shadow-purple-500/30">
            🎬
          </span>
          <span className="text-lg font-bold tracking-tight">ReelMind Studio</span>
        </Link>

        <div className="hidden items-center gap-6 text-sm font-medium text-slate-300 md:flex">
          <Link href="/home" className="transition hover:text-white">
            Home
          </Link>
          <Link href="/agents" className="transition hover:text-white">
            AI Agents
          </Link>
          <Link href="/documents" className="transition hover:text-white">
            Documents
          </Link>
          <Link href="/portal" className="transition hover:text-white">
            Member Portal
          </Link>
          <Link href="/buy" className="font-semibold text-fuchsia-300 transition hover:text-fuchsia-200">
            Buy Credits
          </Link>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="hidden rounded-full bg-white/5 px-3 py-1 text-xs font-semibold text-slate-200 sm:inline-flex">
                {user.maxTier >= 1 ? "⭐ Studio Pro" : "Free Member"}
              </span>
              <Link
                href="/portal"
                className="hidden rounded-full border border-white/10 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:border-white/30 sm:inline-block"
              >
                {user.name}
              </Link>
              <button
                onClick={handleLogout}
                disabled={loggingOut}
                className="rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-white/20 disabled:opacity-50"
              >
                {loggingOut ? "…" : "Log out"}
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-4 py-1.5 text-sm font-semibold text-slate-200 transition hover:text-white"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-gradient-to-r from-fuchsia-500 to-indigo-500 px-4 py-1.5 text-sm font-semibold text-white shadow-lg shadow-purple-500/30 transition hover:opacity-90"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
