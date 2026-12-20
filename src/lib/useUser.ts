"use client";
import { useEffect, useState } from "react";

export type User = { id: string; email: string; name: string } | null;

export function useUser() {
  const [user, setUser] = useState<User>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : { user: null }))
      .then((d) => setUser(d.user ?? null))
      .finally(() => setLoading(false));
  }, []);
  return { user, loading, refresh: () => {
    fetch("/api/auth/me").then((r) => r.json()).then((d) => setUser(d.user ?? null));
  } };
}
