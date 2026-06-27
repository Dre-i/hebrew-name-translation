import { NextResponse } from "next/server";
import Papa from "papaparse";
import { loadLocalNames, writeLocalNames } from "@/lib/data/store";
import { verifyAdminToken } from "@/lib/admin-auth";
import type { NameEntry } from "@/types";

export async function POST(request: Request) {
  const auth = request.headers.get("authorization");
  if (!verifyAdminToken(auth)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const csv = await request.text();
  const parsed = Papa.parse<Record<string, string>>(csv, {
    header: true,
    skipEmptyLines: true,
  });

  const names = loadLocalNames();
  const bySlug = new Map(names.map((n) => [n.slug, n]));
  let updated = 0;

  for (const row of parsed.data) {
    const slug = row.slug?.trim();
    if (!slug) continue;
    const existing = bySlug.get(slug);
    if (!existing) continue;
    if (row.summary_text) existing.meaning.summary_text = row.summary_text;
    if (row.deep_dive_md) existing.meaning.deep_dive_md = row.deep_dive_md;
    if (row.name_type && ["person", "place", "title"].includes(row.name_type)) {
      existing.name_type = row.name_type as NameEntry["name_type"];
    }
    updated++;
  }

  writeLocalNames(names);
  return NextResponse.json({
    message: `Updated ${updated} entries.`,
    names,
  });
}
