"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import Editor from "@/components/Editor";
import { useUser } from "@/lib/useUser";

type Doc = { id: string; title: string; content: string; ownerId: string };

export default function DocPageInner() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = params.id as string;
  const token = searchParams.get("t");
  const { user } = useUser();

  const [doc, setDoc] = useState<Doc | null>(null);
  const [access, setAccess] = useState<string>("none");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [shareOpen, setShareOpen] = useState(false);
  const [shareInfo, setShareInfo] = useState<any>(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [invitePerm, setInvitePerm] = useState("VIEW");
  const [linkPerm, setLinkPerm] = useState("VIEW");

  const saveTimer = useRef<any>(null);

  const qs = token ? `?t=${token}` : "";

  async function load() {
    const res = await fetch(`/api/documents/${id}${qs}`);
    if (!res.ok) {
      setError("Document not found or no access");
      return;
    }
    const d = await res.json();
    setDoc(d.document);
    setAccess(d.access);
    setTitle(d.document.title);
    setContent(d.document.content || "");
  }

  useEffect(() => {
    load();
  }, [id, token]);

  async function loadShare() {
    const res = await fetch(`/api/documents/${id}/share`);
    if (res.ok) setShareInfo(await res.json());
  }

  useEffect(() => {
    if (access === "owner") loadShare();
  }, [access]);

  function scheduleSave(newTitle: string, newContent: string) {
    if (access !== "owner" && access !== "edit") return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(async () => {
      setSaving(true);
      await fetch(`/api/documents/${id}${qs}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle, content: newContent }),
      });
      setSaving(false);
    }, 800);
  }

  async function onTitleChange(v: string) {
    setTitle(v);
    scheduleSave(v, content);
  }

  async function onContentChange(html: string) {
    setContent(html);
    scheduleSave(title, html);
  }

  async function deleteDoc() {
    if (!confirm("Delete this document?")) return;
    await fetch(`/api/documents/${id}`, { method: "DELETE" });
    router.push("/dashboard");
  }

  async function enableLink(enabled: boolean) {
    await fetch(`/api/documents/${id}/share`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ enabled, permission: linkPerm }),
    });
    loadShare();
  }

  async function invite() {
    const res = await fetch(`/api/documents/${id}/share`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: inviteEmail, permission: invitePerm }),
    });
    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      alert(d.error || "Invite failed");
      return;
    }
    setInviteEmail("");
    loadShare();
  }

  async function removeShare(shareId: string) {
    await fetch(`/api/documents/${id}/share?shareId=${shareId}`, { method: "DELETE" });
    loadShare();
  }

  const editable = access === "owner" || access === "edit";

  if (error) return <main className="p-8 text-red-600">{error}</main>;
  if (!doc) return <main className="p-8">Loading…</main>;

  const shareUrl = shareInfo?.shareToken
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/doc/${id}?t=${shareInfo.shareToken}`
    : null;

  return (
    <main className="mx-auto max-w-4xl p-6">
      <header className="flex items-center justify-between gap-3">
        <input
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          disabled={!editable}
          className="flex-1 text-2xl font-bold border-b border-transparent focus:border-gray-300 focus:outline-none"
        />
        <div className="flex items-center gap-3 text-sm text-gray-500">
          {saving && <span>Saving…</span>}
          {access === "owner" && (
            <>
              <button onClick={() => setShareOpen((v) => !v)} className="rounded border px-3 py-1">
                Share
              </button>
              <button onClick={deleteDoc} className="text-red-600">Delete</button>
            </>
          )}
          <button onClick={() => router.push("/dashboard")} className="underline">Dashboard</button>
        </div>
      </header>

      {access !== "owner" && (
        <p className="mt-2 text-xs text-gray-500">Access: {access}</p>
      )}

      <article className="mt-6 rounded border p-6 bg-white">
        <Editor initialContent={content} onChange={onContentChange} editable={editable} />
      </article>

      {shareOpen && access === "owner" && shareInfo && (
        <section className="mt-6 rounded border p-4 bg-gray-50">
          <h3 className="font-semibold">Sharing</h3>

          <div className="mt-3">
            <p className="text-sm font-medium">Link sharing</p>
            <div className="mt-1 flex items-center gap-2">
              <select value={linkPerm} onChange={(e) => setLinkPerm(e.target.value)} className="rounded border px-2 py-1 text-sm">
                <option value="VIEW">Viewer</option>
                <option value="EDIT">Editor</option>
              </select>
              {shareInfo.shareToken ? (
                <>
                  <button onClick={() => enableLink(false)} className="rounded border px-3 py-1 text-sm">Disable link</button>
                  <button onClick={() => enableLink(true)} className="rounded border px-3 py-1 text-sm">Update</button>
                </>
              ) : (
                <button onClick={() => enableLink(true)} className="rounded bg-black px-3 py-1 text-sm text-white">Enable link</button>
              )}
            </div>
            {shareUrl && (
              <div className="mt-2 flex gap-2">
                <input readOnly value={shareUrl} className="flex-1 rounded border px-2 py-1 text-xs" />
                <button onClick={() => navigator.clipboard.writeText(shareUrl)} className="rounded border px-2 py-1 text-xs">Copy</button>
              </div>
            )}
          </div>

          <div className="mt-4">
            <p className="text-sm font-medium">Invite by email</p>
            <div className="mt-1 flex gap-2">
              <input
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                placeholder="user@example.com"
                className="flex-1 rounded border px-2 py-1 text-sm"
              />
              <select value={invitePerm} onChange={(e) => setInvitePerm(e.target.value)} className="rounded border px-2 py-1 text-sm">
                <option value="VIEW">Viewer</option>
                <option value="EDIT">Editor</option>
              </select>
              <button onClick={invite} className="rounded bg-black px-3 py-1 text-sm text-white">Invite</button>
            </div>
            <p className="mt-1 text-xs text-gray-500">User must already have an account.</p>
          </div>

          {shareInfo.shares?.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-medium">People with access</p>
              <ul className="mt-1 divide-y">
                {shareInfo.shares.map((s: any) => (
                  <li key={s.id} className="py-1 flex items-center justify-between text-sm">
                    <span>{s.user.name} ({s.user.email}) — {s.permission}</span>
                    <button onClick={() => removeShare(s.id)} className="text-red-600 text-xs">Remove</button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      )}
    </main>
  );
}
