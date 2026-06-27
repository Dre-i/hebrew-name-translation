"use client";

import Link from "next/link";
import { useState } from "react";
import { formatReference } from "@/lib/scripture-links";
import { getTraditionLabel } from "@/lib/traditions";
import type { NameEntry, ScriptureRef } from "@/types";

function groupScriptures(refs: ScriptureRef[]) {
  const groups = new Map<string, ScriptureRef[]>();
  for (const ref of refs) {
    const key = ref.tradition_id;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(ref);
  }
  return groups;
}

export function NameModal({
  name,
  onClose,
}: {
  name: NameEntry;
  onClose: () => void;
}) {
  const [deepOpen, setDeepOpen] = useState(false);
  const scriptureGroups = groupScriptures(name.scriptures);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-900/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="name-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-stone-200 bg-[#fdfbf7] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 flex items-start justify-between border-b border-stone-200 bg-[#fdfbf7] px-6 py-4">
          <div>
            <h2
              id="name-modal-title"
              className="font-serif text-2xl font-semibold text-stone-900"
            >
              {name.primary_label}
            </h2>
            <p className="mt-1 text-sm capitalize text-stone-500">
              {name.name_type}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-2 py-1 text-stone-500 hover:bg-stone-200 hover:text-stone-800"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        <div className="space-y-6 px-6 py-5">
          {name.forms.length > 0 && (
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                Forms
              </h3>
              <ul className="mt-2 space-y-2">
                {name.forms.map((form, i) => (
                  <li key={i} className="text-stone-800">
                    <span
                      className="font-serif text-xl"
                      dir={form.script === "Hebrew" ? "rtl" : "ltr"}
                    >
                      {form.form_text}
                    </span>
                    <span className="ml-2 text-sm text-stone-600">
                      {form.language}
                      {form.transliteration ? ` · ${form.transliteration}` : ""}
                      {form.strongs_id ? ` · ${form.strongs_id}` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Quick meaning
            </h3>
            <p className="mt-2 text-base leading-relaxed text-stone-800">
              {name.meaning.summary_text}
            </p>
          </section>

          {name.meaning.deep_dive_md && (
            <section>
              <button
                type="button"
                onClick={() => setDeepOpen(!deepOpen)}
                className="text-sm font-medium text-amber-900 hover:underline"
              >
                {deepOpen ? "Hide" : "Show"} deeper dive
              </button>
              {deepOpen && (
                <div className="mt-3 whitespace-pre-wrap rounded-lg bg-stone-100 p-4 text-sm leading-relaxed text-stone-700">
                  {name.meaning.deep_dive_md}
                </div>
              )}
            </section>
          )}

          <section>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Scripture ties
            </h3>
            {name.scriptures.length === 0 ? (
              <p className="mt-2 text-sm text-stone-500">
                Scripture references are being curated for this entry.
              </p>
            ) : (
              <div className="mt-3 space-y-4">
                {[...scriptureGroups.entries()].map(([traditionId, refs]) => (
                  <div key={traditionId}>
                    <h4 className="font-medium text-stone-800">
                      {getTraditionLabel(traditionId as "ot")}
                    </h4>
                    <ul className="mt-2 space-y-2">
                      {refs.slice(0, 12).map((ref) => (
                        <li
                          key={ref.id}
                          className="flex flex-wrap items-baseline justify-between gap-2 rounded-md border border-stone-200 bg-white px-3 py-2"
                        >
                          <div>
                            <span className="font-serif font-medium text-stone-900">
                              {formatReference(
                                ref.book,
                                ref.chapter,
                                ref.verse_start,
                                ref.verse_end
                              )}
                              {ref.is_jst ? " (JST)" : ""}
                            </span>
                            {ref.context_note && (
                              <p className="text-sm text-stone-600">
                                {ref.context_note}
                              </p>
                            )}
                          </div>
                          {ref.external_url && (
                            <a
                              href={ref.external_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="shrink-0 text-sm font-medium text-amber-900 hover:underline"
                            >
                              Read passage →
                            </a>
                          )}
                        </li>
                      ))}
                      {refs.length > 12 && (
                        <li className="text-sm text-stone-500">
                          + {refs.length - 12} more references
                        </li>
                      )}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </section>

          {name.meaning.source_attribution && (
            <p className="text-xs text-stone-500">
              Sources: {name.meaning.source_attribution}
            </p>
          )}

          <Link
            href={`/names/${name.slug}`}
            className="inline-block text-sm font-medium text-amber-900 hover:underline"
          >
            Open full page →
          </Link>
        </div>
      </div>
    </div>
  );
}
