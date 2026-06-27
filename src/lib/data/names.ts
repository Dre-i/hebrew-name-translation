import {
  isSupabaseConfigured,
  loadLocalNames,
} from "@/lib/data/store";
import { TRADITIONS } from "@/lib/traditions";
import type { NameEntry, NameFilters, Tradition, TraditionId } from "@/types";

export { TRADITIONS, getTraditionLabel } from "@/lib/traditions";

function matchesQuery(entry: NameEntry, query: string): boolean {
  const q = query.toLowerCase().trim();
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
}

function filterNames(names: NameEntry[], filters: NameFilters): NameEntry[] {
  return names.filter((entry) => {
    if (filters.tradition && !entry.tradition_ids.includes(filters.tradition))
      return false;
    if (filters.nameType && entry.name_type !== filters.nameType) return false;
    if (filters.query && !matchesQuery(entry, filters.query)) return false;
    return true;
  });
}

export async function getAllNames(filters: NameFilters = {}): Promise<NameEntry[]> {
  if (isSupabaseConfigured()) {
    // Supabase path reserved for when DB is seeded; fall back to local for now
    try {
      const { createServerSupabaseClient } = await import("@/lib/supabase/client");
      const supabase = await createServerSupabaseClient();
      const { data, error } = await supabase
        .from("name_entries")
        .select("*")
        .limit(1);
      if (!error && data && data.length > 0) {
        // Full Supabase fetch would go here when DB is populated
      }
    } catch {
      // use local
    }
  }
  const names = loadLocalNames();
  return filterNames(names, filters).sort((a, b) =>
    a.primary_label.localeCompare(b.primary_label)
  );
}

export async function getNameBySlug(slug: string): Promise<NameEntry | null> {
  const names = loadLocalNames();
  return names.find((n) => n.slug === slug) ?? null;
}

export async function getTraditions(): Promise<Tradition[]> {
  return TRADITIONS;
}
