const TORAH_BOOKS = new Set([
  "Genesis",
  "Exodus",
  "Leviticus",
  "Numbers",
  "Deuteronomy",
]);

const OT_BOOKS = new Set([
  "Genesis",
  "Exodus",
  "Leviticus",
  "Numbers",
  "Deuteronomy",
  "Joshua",
  "Judges",
  "Ruth",
  "1 Samuel",
  "2 Samuel",
  "1 Kings",
  "2 Kings",
  "1 Chronicles",
  "2 Chronicles",
  "Ezra",
  "Nehemiah",
  "Esther",
  "Job",
  "Psalms",
  "Proverbs",
  "Ecclesiastes",
  "Song of Solomon",
  "Isaiah",
  "Jeremiah",
  "Lamentations",
  "Ezekiel",
  "Daniel",
  "Hosea",
  "Joel",
  "Amos",
  "Obadiah",
  "Jonah",
  "Micah",
  "Nahum",
  "Habakkuk",
  "Zephaniah",
  "Haggai",
  "Zechariah",
  "Malachi",
]);

const BOM_BOOKS: Record<string, string> = {
  "1 Nephi": "1-ne",
  "2 Nephi": "2-ne",
  "Jacob": "jacob",
  "Enos": "enos",
  "Jarom": "jarom",
  "Omni": "omni",
  "Words of Mormon": "w-of-m",
  "Mosiah": "mosiah",
  "Alma": "alma",
  "Helaman": "hel",
  "3 Nephi": "3-ne",
  "4 Nephi": "4-ne",
  "Mormon": "morm",
  "Ether": "ether",
  "Moroni": "moro",
};

const DC_SECTIONS = new Set(Array.from({ length: 138 }, (_, i) => i + 1));

export function inferTradition(book: string, explicit?: string): string {
  if (explicit) return explicit;
  if (TORAH_BOOKS.has(book)) return "torah";
  if (OT_BOOKS.has(book)) return "ot";
  if (BOM_BOOKS[book]) return "bom";
  if (book === "Moses" || book === "Abraham" || book === "Joseph Smith—Matthew" || book === "Joseph Smith—History")
    return "pogp";
  if (/^\d+$/.test(book) && DC_SECTIONS.has(Number(book))) return "dc";
  return "nt";
}

export function formatReference(
  book: string,
  chapter: number,
  verseStart: number,
  verseEnd?: number
): string {
  const verse =
    verseEnd && verseEnd !== verseStart
      ? `${verseStart}–${verseEnd}`
      : `${verseStart}`;
  return `${book} ${chapter}:${verse}`;
}

export function buildExternalUrl(
  traditionId: string,
  book: string,
  chapter: number,
  verseStart: number
): string {
  if (traditionId === "bom" && BOM_BOOKS[book]) {
    return `https://www.churchofjesuschrist.org/study/scriptures/bofm/${BOM_BOOKS[book]}/${chapter}?lang=eng&id=${verseStart}`;
  }
  if (traditionId === "dc") {
    return `https://www.churchofjesuschrist.org/study/scriptures/dc-testament/dc/${book}?lang=eng&id=${verseStart}`;
  }
  if (traditionId === "pogp") {
    const slug = book.toLowerCase().replace(/\s+/g, "-");
    return `https://www.churchofjesuschrist.org/study/scriptures/pgp/${slug}/${chapter}?lang=eng&id=${verseStart}`;
  }
  if (traditionId === "jst") {
    return `https://www.churchofjesuschrist.org/study/scriptures/jst/jst-gen/${chapter}?lang=eng&id=${verseStart}`;
  }
  if (traditionId === "ot" || traditionId === "torah") {
    const sefariaBook = book.replace(/\s+/g, "_");
    return `https://www.sefaria.org/${sefariaBook}.${chapter}.${verseStart}?lang=bi`;
  }
  if (traditionId === "dss") {
    return `https://www.dahpn.gwi.uni-muenchen.de/`;
  }
  return `https://www.biblegateway.com/passage/?search=${encodeURIComponent(`${book}+${chapter}:${verseStart}`)}&version=KJV`;
}

export function parseReferenceId(ref: string): {
  book: string;
  chapter: number;
  verse: number;
} | null {
  const match = ref.match(/^(.+?)\s+(\d+):(\d+)$/);
  if (!match) return null;
  return {
    book: match[1].trim(),
    chapter: Number(match[2]),
    verse: Number(match[3]),
  };
}

export { TORAH_BOOKS, OT_BOOKS, BOM_BOOKS };
