import { SiteHeader } from "@/components/SiteHeader";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#ebe4d6]">
      <SiteHeader subtitle="About" />
      <div className="mx-auto max-w-3xl px-6 py-10">
        <h1 className="font-serif text-3xl font-semibold text-stone-900">
          About ShemIndex
        </h1>
        <div className="mt-6 space-y-4 text-stone-700 leading-relaxed">
          <p>
            ShemIndex helps you discover the meaning of sacred names — people,
            places, and titles — and find the scriptures where those names
            appear so you can read their stories in context.
          </p>
          <p>
            Each entry offers two layers: a <strong>quick meaning</strong> for
            fast answers, and an optional <strong>deeper dive</strong> with
            etymology, roots, and scholarly notes.
          </p>
          <h2 className="pt-4 font-serif text-xl text-stone-900">
            How to use this site
          </h2>
          <ol className="list-decimal space-y-2 pl-5">
            <li>Browse by tradition in the left sidebar, or search by name.</li>
            <li>Click a name to open a popup with meaning and scripture ties.</li>
            <li>
              Follow &quot;Read passage&quot; links to read the full chapter on
              official scripture sites.
            </li>
          </ol>
          <h2 className="pt-4 font-serif text-xl text-stone-900">
            Methodology
          </h2>
          <p>
            Entries are seeded from open datasets (Bible name corpora, Strong&apos;s
            concordance data) and enriched with original summaries. Latter-day
            Saint scripture names are curated with reference to scholarly
            onomastica, not copied verbatim.
          </p>
        </div>
      </div>
    </div>
  );
}
