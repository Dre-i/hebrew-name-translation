"use client";

import { useEffect, useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import type { NameEntry } from "@/types";

export default function AdminPage() {
  const [names, setNames] = useState<NameEntry[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [session, setSession] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [editing, setEditing] = useState<NameEntry | null>(null);

  useEffect(() => {
    fetch("/api/admin/names")
      .then((r) => r.json())
      .then((d) => setNames(d.names ?? []))
      .catch(() => setMessage("Could not load names."));
  }, []);

  async function login(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (res.ok) {
      setSession(data.token);
      setMessage("Signed in.");
    } else {
      setMessage(data.error ?? "Login failed.");
    }
  }

  async function saveEntry(e: React.FormEvent) {
    e.preventDefault();
    if (!editing || !session) return;
    const res = await fetch("/api/admin/names", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session}`,
      },
      body: JSON.stringify(editing),
    });
    const data = await res.json();
    if (res.ok) {
      setNames((prev) =>
        prev.map((n) => (n.slug === editing.slug ? data.name : n))
      );
      setMessage("Saved.");
      setEditing(null);
    } else {
      setMessage(data.error ?? "Save failed.");
    }
  }

  async function importCsv(file: File) {
    if (!session) {
      setMessage("Sign in first.");
      return;
    }
    const text = await file.text();
    const res = await fetch("/api/admin/import", {
      method: "POST",
      headers: {
        "Content-Type": "text/csv",
        Authorization: `Bearer ${session}`,
      },
      body: text,
    });
    const data = await res.json();
    setMessage(data.message ?? data.error ?? "Import complete.");
    if (data.names) setNames(data.names);
  }

  return (
    <div className="min-h-screen bg-[#ebe4d6]">
      <SiteHeader subtitle="Admin" />
      <div className="mx-auto max-w-4xl px-6 py-10">
        <h1 className="font-serif text-3xl font-semibold text-stone-900">
          Admin
        </h1>
        <p className="mt-2 text-stone-600">
          Edit name summaries and import CSV updates. Requires admin credentials
          in environment variables.
        </p>

        {message && (
          <p className="mt-4 rounded-md bg-amber-50 px-4 py-2 text-sm text-amber-950">
            {message}
          </p>
        )}

        {!session ? (
          <form onSubmit={login} className="mt-8 max-w-md space-y-4">
            <div>
              <label className="block text-sm font-medium text-stone-700">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-stone-700">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2"
              />
            </div>
            <button
              type="submit"
              className="rounded-md bg-amber-900 px-4 py-2 text-white hover:bg-amber-950"
            >
              Sign in
            </button>
          </form>
        ) : (
          <div className="mt-8 space-y-6">
            <div>
              <label className="block text-sm font-medium text-stone-700">
                Import CSV (slug, primary_label, summary_text, name_type)
              </label>
              <input
                type="file"
                accept=".csv"
                className="mt-2"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) importCsv(f);
                }}
              />
            </div>

            <p className="text-sm text-stone-600">
              {names.length} names loaded. Click to edit summary.
            </p>

            <ul className="max-h-96 overflow-y-auto rounded-lg border border-stone-200 bg-white divide-y">
              {names.slice(0, 100).map((n) => (
                <li key={n.slug}>
                  <button
                    type="button"
                    onClick={() => setEditing({ ...n })}
                    className="w-full px-4 py-2 text-left hover:bg-amber-50"
                  >
                    {n.primary_label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {editing && (
          <form
            onSubmit={saveEntry}
            className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/40 p-4"
          >
            <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
              <h2 className="font-serif text-xl">{editing.primary_label}</h2>
              <label className="mt-4 block text-sm font-medium">
                Summary
                <textarea
                  value={editing.meaning.summary_text}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      meaning: {
                        ...editing.meaning,
                        summary_text: e.target.value,
                      },
                    })
                  }
                  rows={4}
                  className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2"
                />
              </label>
              <label className="mt-4 block text-sm font-medium">
                Deep dive
                <textarea
                  value={editing.meaning.deep_dive_md ?? ""}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      meaning: {
                        ...editing.meaning,
                        deep_dive_md: e.target.value,
                      },
                    })
                  }
                  rows={6}
                  className="mt-1 w-full rounded-md border border-stone-300 px-3 py-2"
                />
              </label>
              <div className="mt-6 flex gap-3">
                <button
                  type="submit"
                  className="rounded-md bg-amber-900 px-4 py-2 text-white"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-md border border-stone-300 px-4 py-2"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
