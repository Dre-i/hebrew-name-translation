import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !key) {
  console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY");
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false } });
const seedPath = path.join(process.cwd(), "data/seed/names.json");
const names = JSON.parse(fs.readFileSync(seedPath, "utf-8"));

async function seed() {
  console.log(`Seeding ${names.length} names to Supabase...`);

  for (const name of names) {
    const { data: entry, error: entryErr } = await supabase
      .from("name_entries")
      .upsert(
        {
          slug: name.slug,
          primary_label: name.primary_label,
          name_type: name.name_type,
        },
        { onConflict: "slug" }
      )
      .select("id")
      .single();

    if (entryErr || !entry) {
      console.warn("Skip", name.slug, entryErr?.message);
      continue;
    }

    const nameId = entry.id;

    await supabase.from("meanings").upsert(
      {
        name_id: nameId,
        summary_text: name.meaning.summary_text,
        deep_dive_md: name.meaning.deep_dive_md,
        source_attribution: name.meaning.source_attribution,
      },
      { onConflict: "name_id" }
    );

    await supabase.from("name_forms").delete().eq("name_id", nameId);
    if (name.forms?.length) {
      await supabase.from("name_forms").insert(
        name.forms.map((f) => ({
          name_id: nameId,
          language: f.language,
          script: f.script,
          form_text: f.form_text,
          transliteration: f.transliteration,
          strongs_id: f.strongs_id,
          is_primary: f.is_primary,
        }))
      );
    }

    await supabase.from("aliases").delete().eq("name_id", nameId);
    if (name.aliases?.length) {
      await supabase.from("aliases").insert(
        name.aliases.map((alias) => ({ name_id: nameId, alias }))
      );
    }
  }

  console.log("Done.");
}

seed().catch(console.error);
