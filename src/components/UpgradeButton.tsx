"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function UpgradeButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleUpgrade() {
    setLoading(true);
    await fetch("/api/portal/upgrade", { method: "POST" });
    setLoading(false);
    router.refresh();
  }

  return (
    <button
      onClick={handleUpgrade}
      disabled={loading}
      className="rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:opacity-90 disabled:opacity-50"
    >
      {loading ? "Activating…" : "⭐ Activate Studio Pro — Free Demo Upgrade"}
    </button>
  );
}
