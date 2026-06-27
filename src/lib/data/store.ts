import fs from "fs";
import path from "path";
import type { NameEntry } from "@/types";

const SEED_PATH = path.join(process.cwd(), "data/seed/names.json");

let cachedNames: NameEntry[] | null = null;

export function loadLocalNames(): NameEntry[] {
  if (cachedNames) return cachedNames;
  const raw = fs.readFileSync(SEED_PATH, "utf-8");
  cachedNames = JSON.parse(raw) as NameEntry[];
  return cachedNames;
}

export function writeLocalNames(names: NameEntry[]): void {
  fs.writeFileSync(SEED_PATH, JSON.stringify(names, null, 2));
  cachedNames = names;
}

export function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
