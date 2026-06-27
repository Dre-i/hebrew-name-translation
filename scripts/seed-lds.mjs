/**
 * Adds curated LDS scripture name entries to data/seed/names.json.
 * Run after generate-seed.mjs: npm run seed && npm run seed:lds
 */
import fs from "fs";
import path from "path";

const OUT = path.join(process.cwd(), "data/seed/names.json");
const names = JSON.parse(fs.readFileSync(OUT, "utf-8"));
const bySlug = new Map(names.map((n) => [n.slug, n]));

const BOM_BOOKS = {
  "1 Nephi": "1-ne",
  "2 Nephi": "2-ne",
  Mosiah: "mosiah",
  Alma: "alma",
  Helaman: "hel",
  "3 Nephi": "3-ne",
  Mormon: "morm",
  Ether: "ether",
  Moroni: "moro",
};

function bomUrl(book, chapter, verse) {
  return `https://www.churchofjesuschrist.org/study/scriptures/bofm/${BOM_BOOKS[book]}/${chapter}?lang=eng&id=${verse}`;
}

const curated = [
  {
    slug: "lehi",
    primary_label: "Lehi",
    name_type: "person",
    forms: [{ language: "Hebrew", form_text: "לֵחִי", transliteration: "Lekhi", is_primary: true }],
    meaning: {
      summary_text: "Lehi may relate to Hebrew words for jaw or cheek. He is the patriarch who leads his family from Jerusalem to the promised land in the Book of Mormon.",
      deep_dive_md: "Lehi's visions open the Book of Mormon narrative. His name appears across 1 Nephi and is foundational for Nephite identity.",
      source_attribution: "Curated summary; Book of Mormon Onomasticon (research)",
    },
    scriptures: [
      { id: "ref-lehi-1ne-1-1", tradition_id: "bom", book: "1 Nephi", chapter: 1, verse_start: 1, context_note: "Lehi's prophetic call", external_url: bomUrl("1 Nephi", 1, 1) },
    ],
    tradition_ids: ["bom"],
  },
  {
    slug: "abinadi",
    primary_label: "Abinadi",
    name_type: "person",
    forms: [],
    meaning: {
      summary_text: "Abinadi is a martyred prophet in the court of King Noah. His testimony converts Alma the Elder and foreshadows Christ's atonement.",
      deep_dive_md: "The name may be Egyptian-influenced; see scholarly onomastica for proposed etymologies.",
      source_attribution: "Curated summary",
    },
    scriptures: [
      { id: "ref-abinadi-mos-11-20", tradition_id: "bom", book: "Mosiah", chapter: 11, verse_start: 20, context_note: "Abinadi prophesies to Noah", external_url: bomUrl("Mosiah", 11, 20) },
    ],
    tradition_ids: ["bom"],
  },
  {
    slug: "enoch",
    primary_label: "Enoch",
    name_type: "person",
    forms: [{ language: "Hebrew", form_text: "חֲנוֹךְ", transliteration: "Chanok", is_primary: true }],
    meaning: {
      summary_text: "Enoch means 'dedicated' or 'initiated.' He walks with God in Genesis and receives expanded revelation in the Pearl of Great Price book of Moses.",
      deep_dive_md: "JST/Pearl of Great Price material expands Enoch's city of Zion and translation.",
      source_attribution: "BradyStephenson/bible-data; PoGP",
    },
    scriptures: [
      { id: "ref-enoch-gen-5-24", tradition_id: "torah", book: "Genesis", chapter: 5, verse_start: 24, context_note: "Enoch walked with God", external_url: "https://www.sefaria.org/Genesis.5.24?lang=bi" },
      { id: "ref-enoch-moses-7-1", tradition_id: "pogp", book: "Moses", chapter: 7, verse_start: 1, context_note: "Enoch's vision in Moses", external_url: "https://www.churchofjesuschrist.org/study/scriptures/pgp/moses/7?lang=eng&id=1" },
    ],
    tradition_ids: ["ot", "torah", "pogp"],
  },
  {
    slug: "zion",
    primary_label: "Zion",
    name_type: "place",
    forms: [{ language: "Hebrew", form_text: "צִיּוֹן", transliteration: "Tziyon", is_primary: true }],
    meaning: {
      summary_text: "Zion originally denotes a hill in Jerusalem and becomes a symbol of God's people and holy community.",
      deep_dive_md: "Used across Old Testament, New Testament, and Latter-day Saint scripture for covenant society and the Lord's people.",
      source_attribution: "Curated summary",
    },
    scriptures: [
      { id: "ref-zion-ps-87-2", tradition_id: "ot", book: "Psalms", chapter: 87, verse_start: 2, context_note: "Lord loves gates of Zion", external_url: "https://www.sefaria.org/Psalms.87.2?lang=bi" },
      { id: "ref-zion-moses-7-18", tradition_id: "pogp", book: "Moses", chapter: 7, verse_start: 18, context_note: "City of Enoch called Zion", external_url: "https://www.churchofjesuschrist.org/study/scriptures/pgp/moses/7?lang=eng&id=18" },
    ],
    tradition_ids: ["ot", "pogp"],
  },
];

for (const entry of curated) {
  const existing = bySlug.get(entry.slug);
  if (existing) {
    for (const tid of entry.tradition_ids) {
      if (!existing.tradition_ids.includes(tid)) existing.tradition_ids.push(tid);
    }
    for (const s of entry.scriptures) {
      if (!existing.scriptures.some((x) => x.id === s.id)) existing.scriptures.push(s);
    }
    if (entry.meaning.deep_dive_md && !existing.meaning.deep_dive_md) {
      existing.meaning.deep_dive_md = entry.meaning.deep_dive_md;
    }
  } else {
    bySlug.set(entry.slug, {
      id: `name-${entry.slug}`,
      ...entry,
      aliases: [],
    });
  }
}

const merged = Array.from(bySlug.values()).sort((a, b) =>
  a.primary_label.localeCompare(b.primary_label)
);
fs.writeFileSync(OUT, JSON.stringify(merged, null, 2));
console.log(`LDS seed merge complete: ${merged.length} names`);
