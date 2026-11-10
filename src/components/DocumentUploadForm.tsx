"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function DocumentUploadForm({ canUpload }: { canUpload: boolean }) {
  const router = useRouter();
  const [description, setDescription] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    setError(null);
    setSuccess(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("description", description);

    const res = await fetch("/api/documents/upload", { method: "POST", body: formData });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Upload failed.");
      return;
    }
    setSuccess(`Indexed "${data.document.title}" into ${data.chunkCount} searchable chunks.`);
    setFile(null);
    setDescription("");
    router.refresh();
  }

  if (!canUpload) {
    return (
      <div className="rounded-2xl border border-dashed border-amber-400/30 bg-amber-400/5 p-6 text-sm text-amber-200">
        🔒 Uploading to the Studio Library requires <strong>Studio Pro</strong> access.
        Head to the <a href="/portal" className="underline">Member Portal</a> to upgrade instantly.
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
      <h3 className="text-base font-bold text-white">Upload to your Studio Library</h3>
      <p className="mt-1 text-sm text-slate-400">
        PDF (text-based) or .txt files. PDF buddy will chunk and index it instantly.
      </p>
      <div className="mt-4 space-y-3">
        <input
          type="file"
          accept=".pdf,.txt,text/plain,application/pdf"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="block w-full text-sm text-slate-300 file:mr-4 file:rounded-lg file:border-0 file:bg-white/10 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-white/20"
        />
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional description (e.g. Client contract, Shot list v2)"
          className="w-full rounded-xl border border-white/10 bg-slate-900 px-4 py-2.5 text-sm text-white outline-none focus:border-fuchsia-400"
        />
      </div>
      {error && <p className="mt-3 text-sm font-medium text-rose-400">{error}</p>}
      {success && <p className="mt-3 text-sm font-medium text-emerald-400">{success}</p>}
      <button
        type="submit"
        disabled={!file || loading}
        className="mt-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-2.5 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-40"
      >
        {loading ? "Uploading…" : "Upload & index"}
      </button>
    </form>
  );
}
