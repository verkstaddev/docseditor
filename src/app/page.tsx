"use client";

import Link from "next/link";
import { useUser } from "@/lib/useUser";

export default function Home() {
  const { user, loading } = useUser();
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="text-4xl font-bold">DocsEditor</h1>
      <p className="mt-2 text-gray-600">
        A focused document editor: write, upload, and share.
      </p>
      <div className="mt-6 flex gap-3">
        {loading ? null : user ? (
          <Link href="/dashboard" className="rounded bg-black px-4 py-2 text-white">
            Go to dashboard
          </Link>
        ) : (
          <>
            <Link href="/signin" className="rounded bg-black px-4 py-2 text-white">
              Sign in
            </Link>
            <Link href="/signup" className="rounded border px-4 py-2">
              Create account
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
