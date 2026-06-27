import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { formatReference } from "@/lib/scripture-links";
import { getTraditionLabel, getNameBySlug } from "@/lib/data/names";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const name = await getNameBySlug(slug);
  if (!name) return { title: "Name not found" };
  return {
    title: `${name.primary_label} — ShemIndex`,
    description: name.meaning.summary_text,
  };
}

export default async function NamePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const name = await getNameBySlug(slug);
  if (!name) notFound();

  return (
    <div className="min-h-screen bg-[#ebe4d6]">
      <SiteHeader subtitle={name.primary_label} />
      <article className="mx-auto max-w-3xl px-6 py-10">
        <Link href="/" className="text-sm text-amber-900 hover:underline">
          ← Back to index
        </Link>
        <header className="mt-4 border-b border-stone-300 pb-6">
          <p className="text-sm capitalize text-stone-500">{name.name_type}</p>
          <h1 className="font-serif text-4xl font-semibold text-stone-900">
            {name.primary_label}
          </h1>
          {name.forms[0] && (
            <p className="mt-2 font-serif text-2xl text-stone-700" dir="auto">
              {name.forms[0].form_text}
              {name.forms[0].transliteration
                ? ` (${name.forms[0].transliteration})`
                : ""}
            </p>
          )}
        </header>

        <section className="mt-8">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Quick meaning
          </h2>
          <p className="mt-3 text-lg leading-relaxed text-stone-800">
            {name.meaning.summary_text}
          </p>
        </section>

        {name.meaning.deep_dive_md && (
          <section className="mt-8">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
              Deeper dive
            </h2>
            <div className="mt-3 whitespace-pre-wrap rounded-lg bg-white p-5 text-stone-700">
              {name.meaning.deep_dive_md}
            </div>
          </section>
        )}

        <section className="mt-8">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            Scripture ties
          </h2>
          <ul className="mt-4 space-y-3">
            {name.scriptures.slice(0, 24).map((ref) => (
              <li
                key={ref.id}
                className="rounded-lg border border-stone-200 bg-white px-4 py-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <span className="font-serif font-medium">
                      {formatReference(
                        ref.book,
                        ref.chapter,
                        ref.verse_start,
                        ref.verse_end
                      )}
                    </span>
                    <span className="ml-2 text-sm text-stone-500">
                      {getTraditionLabel(ref.tradition_id)}
                    </span>
                    {ref.context_note && (
                      <p className="text-sm text-stone-600">{ref.context_note}</p>
                    )}
                  </div>
                  {ref.external_url && (
                    <a
                      href={ref.external_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-amber-900 hover:underline"
                    >
                      Read passage →
                    </a>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>
      </article>
    </div>
  );
}
