import fs from "fs";
import path from "path";
import Papa from "papaparse";

const RAW = path.join(process.cwd(), "data/raw");
const OUT = path.join(process.cwd(), "data/seed/names.json");

const TORAH_BOOKS = new Set(["Genesis", "Exodus", "Leviticus", "Numbers", "Deuteronomy"]);
const OT_BOOKS = new Set([...TORAH_BOOKS, "Joshua", "Judges", "Ruth", "1 Samuel", "2 Samuel", "1 Kings", "2 Kings", "1 Chronicles", "2 Chronicles", "Ezra", "Nehemiah", "Esther", "Job", "Psalms", "Proverbs", "Ecclesiastes", "Song of Solomon", "Isaiah", "Jeremiah", "Lamentations", "Ezekiel", "Daniel", "Hosea", "Joel", "Amos", "Obadiah", "Jonah", "Micah", "Nahum", "Habakkuk", "Zephaniah", "Haggai", "Zechariah", "Malachi"]);
const BOM_BOOKS = { "1 Nephi": "1-ne", "2 Nephi": "2-ne", Jacob: "jacob", Enos: "enos", Jarom: "jarom", Omni: "omni", "Words of Mormon": "w-of-m", Mosiah: "mosiah", Alma: "alma", Helaman: "hel", "3 Nephi": "3-ne", "4 Nephi": "4-ne", Mormon: "morm", Ether: "ether", Moroni: "moro" };

function inferTradition(book, explicit) {
  if (explicit) return explicit;
  if (TORAH_BOOKS.has(book)) return "torah";
  if (OT_BOOKS.has(book)) return "ot";
  if (BOM_BOOKS[book]) return "bom";
  if (["Moses", "Abraham", "Joseph Smith—Matthew", "Joseph Smith—History"].includes(book)) return "pogp";
  if (/^\d+$/.test(book) && Number(book) <= 138) return "dc";
  return "nt";
}

function buildExternalUrl(traditionId, book, chapter, verseStart) {
  if (traditionId === "bom" && BOM_BOOKS[book]) return `https://www.churchofjesuschrist.org/study/scriptures/bofm/${BOM_BOOKS[book]}/${chapter}?lang=eng&id=${verseStart}`;
  if (traditionId === "dc") return `https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/${book}?lang=eng&id=${verseStart}`;
  if (traditionId === "pogp") return `https://www.churchofjesuschrist.org/study/scriptures/pgp/${book.toLowerCase().replace(/\s+/g, "-")}/${chapter}?lang=eng&id=${verseStart}`;
  if (traditionId === "jst") return `https://www.churchofjesuschrist.org/study/scriptures/jst/jst-gen/${chapter}?lang=eng&id=${verseStart}`;
  if (traditionId === "ot" || traditionId === "torah") return `https://www.sefaria.org/${book.replace(/\s+/g, "_")}.${chapter}.${verseStart}?lang=bi`;
  if (traditionId === "dss") return `https://www.dahpn.gwi.uni-muenchen.de/`;
  return `https://www.biblegateway.com/passage/?search=${encodeURIComponent(`${book}+${chapter}:${verseStart}`)}&version=KJV`;
}

function parseReferenceId(ref) {
  const match = ref.match(/^(.+?)\s+(\d+):(\d+)$/);
  if (!match) return null;
  return { book: match[1].trim(), chapter: Number(match[2]), verse: Number(match[3]) };
}

function slugify(label) {
  return label
    .toLowerCase()
    .replace(/['']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function readCsv(file) {
  const text = fs.readFileSync(path.join(RAW, file), "utf-8");
  const parsed = Papa.parse(text, { header: true, skipEmptyLines: true });
  return parsed.data;
}

function mapLabelType(labelType) {
  const t = labelType.toLowerCase();
  if (t.includes("title")) return "title";
  if (t.includes("place") || t === "name") return "place";
  return "person";
}

function makeId(prefix, slug) {
  return `${prefix}-${slug}`;
}

const hitchcock = new Map();
for (const row of readCsv("HitchcocksBibleNamesDictionary.csv")) {
  if (row.Name && row.Meaning) {
    hitchcock.set(row.Name.toLowerCase(), row.Meaning);
  }
}

const namesMap = new Map();
const personLabelToSlug = new Map();

function upsertName(
  englishLabel,
  nameType,
  forms,
  meaningText,
  strongs
) {
  const slug = slugify(englishLabel) || "unknown";
  const existing = namesMap.get(slug);
  if (existing) {
    for (const f of forms) {
      const dup = existing.forms.some(
        (x) => x.form_text === f.form_text && x.language === f.language
      );
      if (!dup) existing.forms.push(f);
    }
    if (!existing.meaning.summary_text && meaningText) {
      existing.meaning.summary_text = meaningText;
    }
    return existing;
  }

  const hitch = hitchcock.get(englishLabel.toLowerCase());
  const summary =
    meaningText ||
    hitch ||
    `The name ${englishLabel} appears in sacred scripture. Meaning to be curated.`;

  const entry = {
    id: makeId("name", slug),
    slug,
    primary_label: englishLabel,
    name_type: nameType,
    forms,
    aliases: [],
    meaning: {
      summary_text: summary,
      deep_dive_md: strongs
        ? `**Strong's:** ${strongs}\n\n${hitch ? `**Hitchcock's:** ${hitch}` : ""}`
        : hitch
          ? `**Hitchcock's dictionary:** ${hitch}`
          : undefined,
      source_attribution: "BradyStephenson/bible-data, Hitchcock's Bible Names",
    },
    scriptures: [],
    tradition_ids: [],
  };
  namesMap.set(slug, entry);
  return entry;
}

// Process person labels
for (const row of readCsv("BibleData-PersonLabel.csv")) {
  if (!row.english_label) continue;
  const nameType = mapLabelType(row.label_type || "proper name");
  const forms = [];
  if (row.hebrew_label?.trim()) {
    forms.push({
      language: "Hebrew",
      script: "Hebrew",
      form_text: row.hebrew_label.trim(),
      transliteration: row.hebrew_label_transliterated?.trim(),
      strongs_id: row.hebrew_strongs_number?.trim(),
      is_primary: true,
    });
  }
  if (row.greek_label?.trim()) {
    forms.push({
      language: "Greek",
      script: "Greek",
      form_text: row.greek_label.trim(),
      transliteration: row.greek_label_transliterated?.trim(),
      strongs_id: row.greek_strongs_number?.trim(),
      is_primary: !row.hebrew_label?.trim(),
    });
  }
  const meaning = row.hebrew_label_meaning || row.greek_label_meaning || "";
  const entry = upsertName(
    row.english_label.trim(),
    nameType,
    forms,
    meaning.trim(),
    row.hebrew_strongs_number || row.greek_strongs_number
  );
  personLabelToSlug.set(row.person_label_id, entry.slug);
  if (row.hebrew_label_transliterated?.trim()) {
    const alias = row.hebrew_label_transliterated.trim();
    if (!entry.aliases.includes(alias)) entry.aliases.push(alias);
  }
}

// Process place labels
for (const row of readCsv("BibleData-PlaceLabel.csv")) {
  if (!row.english_label) continue;
  const nameType = mapLabelType(row.label_type || "proper name");
  const forms = [];
  if (row.hebrew_label?.trim()) {
    forms.push({
      language: "Hebrew",
      script: "Hebrew",
      form_text: row.hebrew_label.trim(),
      transliteration: row.hebrew_label_transliterated?.trim(),
      strongs_id: row.hebrew_strongs_number?.trim(),
      is_primary: true,
    });
  }
  const meaning = row.hebrew_label_meaning || row.greek_label_meaning || "";
  upsertName(
    row.english_label.trim(),
    nameType === "person" ? "place" : nameType,
    forms,
    meaning.trim(),
    row.hebrew_strongs_number
  );
}

// Scripture refs from person verses
const scriptureKeyToRef = new Map();

function addScriptureToName(slug, ref) {
  const entry = namesMap.get(slug);
  if (!entry) return;
  const key = `${ref.tradition_id}:${ref.book}:${ref.chapter}:${ref.verse_start}`;
  if (!scriptureKeyToRef.has(`${slug}:${key}`)) {
    scriptureKeyToRef.set(`${slug}:${key}`, ref);
    entry.scriptures.push(ref);
    if (!entry.tradition_ids.includes(ref.tradition_id)) {
      entry.tradition_ids.push(ref.tradition_id);
    }
    if (
      ref.tradition_id === "ot" &&
      TORAH_BOOKS.has(ref.book) &&
      !entry.tradition_ids.includes("torah")
    ) {
      entry.tradition_ids.push("torah");
    }
  }
}

function processPersonVerses(file, defaultTradition) {
  for (const row of readCsv(file)) {
    const slug =
      personLabelToSlug.get(row.person_label_id) ||
      slugify(row.person_label || "");
    if (!slug || !namesMap.has(slug)) continue;
    const parsed = parseReferenceId(row.reference_id);
    if (!parsed) continue;
    const tradition = inferTradition(parsed.book, defaultTradition);
    const refId = makeId("ref", `${slug}-${parsed.book}-${parsed.chapter}-${parsed.verse}`);
    const ref = {
      id: refId,
      tradition_id: tradition,
      book: parsed.book,
      chapter: parsed.chapter,
      verse_start: parsed.verse,
      external_url: buildExternalUrl(
        tradition,
        parsed.book,
        parsed.chapter,
        parsed.verse
      ),
    };
    addScriptureToName(slug, ref);
  }
}

processPersonVerses("BibleData-PersonVerseTanakh.csv", "ot");
processPersonVerses("BibleData-PersonVerseApostolic.csv", "nt");

// Curated Book of Mormon names (original summaries — not copied from Onomasticon)
const bomNames = [
  {
    slug: "nephi",
    primary_label: "Nephi",
    name_type: "person",
    forms: [{ language: "Hebrew", form_text: "נֶפִי", transliteration: "Nephi", is_primary: true }],
    meaning: {
      summary_text:
        "Nephi is among the most prominent personal names in the Book of Mormon. Scholars often connect it to Egyptian or Semitic roots suggesting 'captain' or 'face,' though the text itself emphasizes faith, obedience, and record-keeping rather than etymology.",
      deep_dive_md:
        "Nephi appears as the name of multiple righteous leaders. The first Nephi leads his family from Jerusalem, builds a ship, and establishes a sacred record. Later Nephites bear the name across centuries. See the Book of Mormon Onomasticon (BYU) for variant spellings across manuscripts.",
      source_attribution: "Curated summary; see Book of Mormon Onomasticon (BYU) for research",
    },
    scriptures: [
      { id: "ref-nephi-1ne-1-1", tradition_id: "bom", book: "1 Nephi", chapter: 1, verse_start: 1, context_note: "Nephi begins his record", external_url: buildExternalUrl("bom", "1 Nephi", 1, 1) },
      { id: "ref-nephi-1ne-3-7", tradition_id: "bom", book: "1 Nephi", chapter: 3, verse_start: 7, context_note: "I will go and do", external_url: buildExternalUrl("bom", "1 Nephi", 3, 7) },
    ],
    tradition_ids: ["bom"],
  },
  {
    slug: "alma",
    primary_label: "Alma",
    name_type: "person",
    forms: [{ language: "Hebrew", form_text: "עַלְמָה", transliteration: "almah", is_primary: true }],
    meaning: {
      summary_text:
        "Alma may relate to the Hebrew word for a young woman or maiden (almah), though in the Book of Mormon it names both a priest-turned-prophet and his son, a chief judge and missionary.",
      deep_dive_md:
        "Alma the Elder converts after Abinadi's testimony; Alma the Younger experiences dramatic repentance and becomes a central missionary voice in the book of Alma.",
      source_attribution: "Curated summary",
    },
    scriptures: [
      { id: "ref-alma-mos-17-2", tradition_id: "bom", book: "Mosiah", chapter: 17, verse_start: 2, context_note: "Alma believes Abinadi", external_url: buildExternalUrl("bom", "Mosiah", 17, 2) },
      { id: "ref-alma-alma-36-3", tradition_id: "bom", book: "Alma", chapter: 36, verse_start: 3, context_note: "Alma the Younger's conversion account", external_url: buildExternalUrl("bom", "Alma", 36, 3) },
    ],
    tradition_ids: ["bom"],
  },
  {
    slug: "moroni",
    primary_label: "Moroni",
    name_type: "person",
    forms: [],
    meaning: {
      summary_text:
        "Moroni is the name of a righteous captain and later the prophet-historian who seals the Book of Mormon record and appears to Joseph Smith as the angelic guardian of the plates.",
      deep_dive_md:
        "Captain Moroni rallies the Nephites with the Title of Liberty. The prophet Moroni completes the sacred record and dedicates the plates to future readers.",
      source_attribution: "Curated summary",
    },
    scriptures: [
      { id: "ref-moroni-alma-48-11", tradition_id: "bom", book: "Alma", chapter: 48, verse_start: 11, context_note: "Captain Moroni", external_url: buildExternalUrl("bom", "Alma", 48, 11) },
      { id: "ref-moroni-moro-10-4", tradition_id: "bom", book: "Moroni", chapter: 10, verse_start: 4, context_note: "Moroni's promise", external_url: buildExternalUrl("bom", "Moroni", 10, 4) },
    ],
    tradition_ids: ["bom"],
  },
  {
    slug: "abraham",
    primary_label: "Abraham",
    name_type: "person",
    forms: [{ language: "Hebrew", form_text: "אַבְרָהָם", transliteration: "Avraham", is_primary: true }],
    meaning: {
      summary_text:
        "Abraham means 'father of a multitude.' He is the covenant patriarch in Genesis and central figure in the Pearl of Great Price book of Abraham.",
      deep_dive_md:
        "In Genesis, Abram receives a new name and covenant. The book of Abraham in the Pearl of Great Price expands his vision of the pre-mortal council and cosmic creation.",
      source_attribution: "BradyStephenson/bible-data; Pearl of Great Price",
    },
    scriptures: [
      { id: "ref-abraham-gen-17-5", tradition_id: "ot", book: "Genesis", chapter: 17, verse_start: 5, context_note: "Name changed to Abraham", external_url: buildExternalUrl("ot", "Genesis", 17, 5) },
      { id: "ref-abraham-abr-1-1", tradition_id: "pogp", book: "Abraham", chapter: 1, verse_start: 1, context_note: "Book of Abraham opens", external_url: buildExternalUrl("pogp", "Abraham", 1, 1) },
    ],
    tradition_ids: ["ot", "torah", "pogp"],
  },
  {
    slug: "moses",
    primary_label: "Moses",
    name_type: "person",
    forms: [{ language: "Hebrew", form_text: "מֹשֶׁה", transliteration: "Moshe", is_primary: true }],
    meaning: {
      summary_text:
        "Moses (Moshe) is traditionally explained as 'drawn out' from the water. He leads Israel out of Egypt and receives the law on Sinai.",
      deep_dive_md:
        "The Torah centers Moses as prophet and lawgiver. The Pearl of Great Price book of Moses provides Joseph Smith Translation material on his visions of creation and God's work.",
      source_attribution: "BradyStephenson/bible-data; Hitchcock's",
    },
    scriptures: [
      { id: "ref-moses-ex-3-4", tradition_id: "torah", book: "Exodus", chapter: 3, verse_start: 4, context_note: "Burning bush", external_url: buildExternalUrl("torah", "Exodus", 3, 4) },
      { id: "ref-moses-moses-1-1", tradition_id: "pogp", book: "Moses", chapter: 1, verse_start: 1, context_note: "Visions of Moses (JST)", external_url: buildExternalUrl("pogp", "Moses", 1, 1) },
      { id: "ref-moses-jst-gen-1", tradition_id: "jst", book: "Genesis", chapter: 1, verse_start: 1, context_note: "JST Genesis opening", external_url: buildExternalUrl("jst", "Genesis", 1, 1), is_jst: true },
    ],
    tradition_ids: ["ot", "torah", "pogp", "jst"],
  },
];

for (const partial of bomNames) {
  const slug = partial.slug;
  const existing = namesMap.get(slug);
  if (existing) {
    for (const tid of partial.tradition_ids || []) {
      if (!existing.tradition_ids.includes(tid)) existing.tradition_ids.push(tid);
    }
    for (const s of partial.scriptures || []) {
      addScriptureToName(slug, s);
    }
    if (partial.meaning?.deep_dive_md) {
      existing.meaning.deep_dive_md = partial.meaning.deep_dive_md;
    }
  } else {
    namesMap.set(slug, {
      id: makeId("name", slug),
      slug,
      primary_label: partial.primary_label,
      name_type: partial.name_type,
      forms: partial.forms || [],
      aliases: partial.aliases || [],
      meaning: partial.meaning,
      scriptures: partial.scriptures,
      tradition_ids: partial.tradition_ids,
    });
  }
}

// Dead Sea Scrolls sample epigraphic names
const dssNames = [
  {
    slug: "yahad",
    primary_label: "Yahad",
    name_type: "title",
    forms: [{ language: "Hebrew", form_text: "יַחַד", transliteration: "yachad", is_primary: true }],
    meaning: {
      summary_text:
        "Yahad ('together' or 'community') is associated with the self-designation of the Qumran community in Dead Sea Scrolls research, emphasizing covenant unity.",
      deep_dive_md:
        "Epigraphic and scroll evidence from Qumran informs how scholars reconstruct community identity. See DAHPN for related onomastic context.",
      source_attribution: "DAHPN; Dead Sea Scrolls scholarship",
    },
    scriptures: [
      { id: "ref-yahad-dss", tradition_id: "dss", book: "Community Rule", chapter: 1, verse_start: 1, context_note: "Community identity in DSS corpus", external_url: "https://www.dahpn.gwi.uni-muenchen.de/" },
    ],
    tradition_ids: ["dss"],
  },
  {
    slug: "hyrcanus",
    primary_label: "Hyrcanus",
    name_type: "person",
    forms: [{ language: "Hebrew", form_text: "הוֹרְקָנוֹס", transliteration: "Hyrkanos", is_primary: true }],
    meaning: {
      summary_text:
        "Hyrcanus appears in Second Temple period epigraphic sources. The name connects to Hyrkania (a region) and appears among priestly and royal families.",
      deep_dive_md:
        "Documented in coins and inscriptions overlapping the Dead Sea Scrolls era. Cross-reference DAHPN epigraphic entries.",
      source_attribution: "DAHPN epigraphic corpus",
    },
    scriptures: [
      { id: "ref-hyrcanus-dss", tradition_id: "dss", book: "Epigraphic", chapter: 1, verse_start: 1, context_note: "Second Temple period attestation", external_url: "https://www.dahpn.gwi.uni-muenchen.de/" },
    ],
    tradition_ids: ["dss"],
  },
];

for (const partial of dssNames) {
  const slug = partial.slug;
  namesMap.set(slug, {
    id: makeId("name", slug),
    slug,
    primary_label: partial.primary_label,
    name_type: partial.name_type,
    forms: partial.forms || [],
    aliases: [],
    meaning: partial.meaning,
    scriptures: partial.scriptures,
    tradition_ids: partial.tradition_ids,
  });
}

// D&C sample
const dcEntry = {
  id: makeId("name", "joseph-smith"),
  slug: "joseph-smith",
  primary_label: "Joseph Smith",
  name_type: "person",
  forms: [],
  aliases: ["Joseph Smith Jr."],
  meaning: {
    summary_text:
      "Joseph Smith is the founding prophet of the Restoration in Latter-day Saint tradition. Doctrine and Covenants sections record revelations given through him.",
    deep_dive_md:
      "Historical headings in D&C identify people and places tied to each revelation. This entry links representative sections.",
    source_attribution: "Curated summary",
  },
  scriptures: [
    { id: "ref-js-dc-1", tradition_id: "dc", book: "1", chapter: 1, verse_start: 1, context_note: "D&C 1 — preface revelation", external_url: buildExternalUrl("dc", "1", 1, 1) },
    { id: "ref-js-dc-76", tradition_id: "dc", book: "76", chapter: 76, verse_start: 1, context_note: "Vision of the degrees of glory", external_url: buildExternalUrl("dc", "76", 76, 1) },
  ],
  tradition_ids: ["dc"],
};
namesMap.set(dcEntry.slug, dcEntry);

const names = Array.from(namesMap.values())
  .map((entry) => ({
    ...entry,
    scriptures: entry.scriptures.slice(0, 25),
  }))
  .sort((a, b) => a.primary_label.localeCompare(b.primary_label));

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(names, null, 2));
console.log(`Wrote ${names.length} names to ${OUT}`);
