"use client";

import type { NameEntry } from "@/types";

const TYPE_BADGE: Record<string, string> = {
  person: "bg-sky-100 text-sky-900",
  place: "bg-emerald-100 text-emerald-900",
  title: "bg-violet-100 text-violet-900",
};

export function SearchBar({
  value,
  onChange,
  resultCount,
}: {
  value: string;
  onChange: (v: string) => void;
  resultCount: number;
}) {
  return (
    <div className="mb-4">
      <label htmlFor="name-search" className="sr-only">
        Search names
      </label>
      <input
        id="name-search"
        type="search"
        placeholder="Search by English name, transliteration, or Hebrew…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-stone-300 bg-white px-4 py-3 text-stone-900 shadow-sm placeholder:text-stone-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-200"
      />
      <p className="mt-2 text-sm text-stone-500">
        {resultCount.toLocaleString()} name{resultCount === 1 ? "" : "s"} shown
      </p>
    </div>
  );
}

export function NameIndex({
  names,
  onSelect,
}: {
  names: NameEntry[];
  onSelect: (name: NameEntry) => void;
}) {
  const grouped = names.reduce<Record<string, NameEntry[]>>((acc, name) => {
    const letter = name.primary_label[0]?.toUpperCase() || "#";
    if (!acc[letter]) acc[letter] = [];
    acc[letter].push(name);
    return acc;
  }, {});

  const letters = Object.keys(grouped).sort();

  return (
    <div className="space-y-6">
      {letters.map((letter) => (
        <section key={letter}>
          <h3 className="mb-2 font-serif text-lg font-semibold text-amber-900">
            {letter}
          </h3>
          <ul className="divide-y divide-stone-200 rounded-lg border border-stone-200 bg-white">
            {grouped[letter].map((name) => {
              const primaryForm = name.forms.find((f) => f.is_primary) || name.forms[0];
              return (
                <li key={name.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(name)}
                    className="flex w-full items-start justify-between gap-4 px-4 py-3 text-left hover:bg-amber-50/60"
                  >
                    <div>
                      <span className="font-medium text-stone-900">
                        {name.primary_label}
                      </span>
                      {primaryForm && (
                        <p className="mt-0.5 text-sm text-stone-600" dir="auto">
                          {primaryForm.form_text}
                          {primaryForm.transliteration
                            ? ` · ${primaryForm.transliteration}`
                            : ""}
                        </p>
                      )}
                      <p className="mt-1 line-clamp-1 text-sm text-stone-500">
                        {name.meaning.summary_text}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${TYPE_BADGE[name.name_type]}`}
                    >
                      {name.name_type}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {names.length === 0 && (
        <p className="rounded-lg border border-dashed border-stone-300 bg-white p-8 text-center text-stone-500">
          No names match your filters. Try a different search or tradition.
        </p>
      )}
    </div>
  );
}
