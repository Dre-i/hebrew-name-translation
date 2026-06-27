"use client";

import { useMemo, useState } from "react";
import { NameIndex, SearchBar } from "@/components/NameIndex";
import { NameModal } from "@/components/NameModal";
import { SiteHeader, TraditionSidebar } from "@/components/SiteHeader";
import type { NameEntry, Tradition } from "@/types";

export function BrowseApp({
  names,
  traditions,
}: {
  names: NameEntry[];
  traditions: Tradition[];
}) {
  const [query, setQuery] = useState("");
  const [tradition, setTradition] = useState<string | undefined>();
  const [nameType, setNameType] = useState<string | undefined>();
  const [selected, setSelected] = useState<NameEntry | null>(null);

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return names.filter((entry) => {
      if (tradition && !entry.tradition_ids.includes(tradition as NameEntry["tradition_ids"][number]))
        return false;
      if (nameType && entry.name_type !== nameType) return false;
      if (!q) return true;
      if (entry.primary_label.toLowerCase().includes(q)) return true;
      if (entry.aliases.some((a) => a.toLowerCase().includes(q))) return true;
      if (
        entry.forms.some(
          (f) =>
            f.form_text.toLowerCase().includes(q) ||
            f.transliteration?.toLowerCase().includes(q)
        )
      )
        return true;
      return false;
    });
  }, [names, query, tradition, nameType]);

  return (
    <div className="min-h-screen bg-[#ebe4d6]">
      <SiteHeader />
      <div className="mx-auto flex max-w-[1400px]">
        <TraditionSidebar
          traditions={traditions}
          selected={tradition}
          onSelect={setTradition}
          nameType={nameType}
          onNameTypeChange={setNameType}
        />
        <main className="min-h-[calc(100vh-73px)] flex-1 p-6">
          <SearchBar
            value={query}
            onChange={setQuery}
            resultCount={filtered.length}
          />
          <NameIndex names={filtered} onSelect={setSelected} />
        </main>
      </div>
      {selected && (
        <NameModal name={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}
