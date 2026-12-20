"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useUser } from "@/lib/useUser";

type Doc = { id: string; title: string; updatedAt: string };

export default function Dashboard() {
  const { user, loading } = useUser();
  const [owned, setOwned] = useState<Doc[]>([]);
  const [shared, setShared] = useState<any[]>([]);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  async function load() {
    const [a, b] = await Promise.all([
      fetch("/api/documents").then((r) => r.json()),
      fetch("/api/documents/shared").then((r) => r.json()),
    ]);
    setOwned(a.documents ?? []);
    setShared(b.documents ?? []);
  }

  useEffect(() => {
    if (user) load();
  }, [user]);

  async function createDoc() {
    setBusy(true);
    const res = await fetch("/api/documents", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
    const d = await res.json();
    setBusy(false);
    if (d.document) window.location.href = `/doc/${d.document.id}`;
  }

  async function upload(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setBusy(true);
    const fd = new FormData();
    fd.append("file", f);
    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const d = await res.json();
    setBusy(false);
    if (d.document) window.location.href = `/doc/${d.document.id}`;
    else alert(d.error || "Upload failed");
    if (fileRef.current) fileRef.current.value = "";
  }

  async function signout() {
    await fetch("/api/auth/signout", { method: "POST" });
    window.location.href = "/";
  }

  if (loading) return <main className="p-8">Loading…</main>;
  if (!user) {
    if (typeof window !== "undefined") window.location.href = "/signin";
    return null;
  }

  return (
    <main className="mx-auto max-w-4xl p-8">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-600">{user.name}</span>
          <button onClick={signout} className="text-sm underline">Sign out</button>
        </div>
      </header>

      <section className="mt-6">
        <div className="flex gap-3">
          <button onClick={createDoc} disabled={busy} className="rounded bg-black px-4 py-2 text-white disabled:opacity-50">
            New document
          </button>
          <label className="rounded border px-4 py-2 cursor-pointer">
            Upload file
            <input ref={fileRef} type="file" className="hidden" onChange={upload} accept=".txt,.md,.html,.htm,.docx" />
          </label>
        </div>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">My documents</h2>
        {owned.length === 0 ? (
          <p className="mt-2 text-gray-500">No documents yet.</p>
        ) : (
          <ul className="mt-2 divide-y">
            {owned.map((d) => (
              <li key={d.id} className="py-2 flex items-center justify-between">
                <Link href={`/doc/${d.id}`} className="font-medium hover:underline">{d.title}</Link>
                <span className="text-xs text-gray-500">{new Date(d.updatedAt).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">Shared with me</h2>
        {shared.length === 0 ? (
          <p className="mt-2 text-gray-500">Nothing shared.</p>
        ) : (
          <ul className="mt-2 divide-y">
            {shared.map((d: any) => (
              <li key={d.id} className="py-2 flex items-center justify-between">
                <Link href={`/doc/${d.id}`} className="font-medium hover:underline">{d.title}</Link>
                <span className="text-xs text-gray-500">{d.permission}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
