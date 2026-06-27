import { SiteHeader } from "@/components/SiteHeader";

const SOURCES = [
  {
    name: "BradyStephenson/bible-data",
    url: "https://github.com/bradystephenson/bible-data",
    note: "Person and place labels, verse references, Hitchcock's dictionary",
  },
  {
    name: "Database of Ancient Hebrew Personal Names (DAHPN)",
    url: "https://www.hfjs.eu/en/chairs/hebrew-linguistics/projects.html",
    note: "Scholarly onomastic analysis; Dead Sea Scrolls epigraphic names",
  },
  {
    name: "Book of Mormon Onomasticon (BYU)",
    url: "https://onoma.lib.byu.edu/",
    note: "Research reference for Book of Mormon names",
  },
  {
    name: "bcbooks/scriptures-json",
    url: "https://github.com/bcbooks/scriptures-json",
    note: "Public-domain LDS scripture text for reference extraction",
  },
  {
    name: "Sefaria",
    url: "https://www.sefaria.org/",
    note: "External Torah/Tanakh reading links",
  },
  {
    name: "Church of Jesus Christ — Scriptures",
    url: "https://www.churchofjesuschrist.org/study/scriptures",
    note: "External reading links for LDS standard works",
  },
];

export default function SourcesPage() {
  return (
    <div className="min-h-screen bg-[#ebe4d6]">
      <SiteHeader subtitle="Sources & attribution" />
      <div className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="font-serif text-3xl font-semibold text-stone-900">
          Sources &amp; attribution
        </h1>
        <p className="mt-4 text-stone-700 leading-relaxed">
          Summaries on this site are written for a general audience. We attribute
          underlying datasets and link to scripture text on official or
          scholarly sites rather than reproducing full copyrighted passages.
        </p>
        <ul className="mt-8 space-y-4">
          {SOURCES.map((s) => (
            <li
              key={s.url}
              className="rounded-lg border border-stone-200 bg-white px-5 py-4"
            >
              <a
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-amber-900 hover:underline"
              >
                {s.name}
              </a>
              <p className="mt-1 text-sm text-stone-600">{s.note}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
