import Link from "next/link";
import type { Tradition } from "@/types";

interface SiteHeaderProps {
  subtitle?: string;
}

export function SiteHeader({ subtitle }: SiteHeaderProps) {
  return (
    <header className="border-b border-stone-300/80 bg-[#f7f3eb]">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-6 py-4">
        <div>
          <Link href="/" className="group">
            <h1 className="font-serif text-2xl font-semibold tracking-tight text-stone-900 group-hover:text-amber-900">
              ShemIndex
            </h1>
            <p className="text-sm text-stone-600">
              {subtitle ?? "Sacred names, meanings, and scripture ties"}
            </p>
          </Link>
        </div>
        <nav className="flex items-center gap-5 text-sm font-medium text-stone-700">
          <Link href="/" className="hover:text-amber-900">
            Browse
          </Link>
          <Link href="/about" className="hover:text-amber-900">
            About
          </Link>
          <Link href="/sources" className="hover:text-amber-900">
            Sources
          </Link>
          <Link href="/admin" className="hover:text-amber-900">
            Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function TraditionSidebar({
  traditions,
  selected,
  onSelect,
  nameType,
  onNameTypeChange,
}: {
  traditions: Tradition[];
  selected?: string;
  onSelect: (id: string | undefined) => void;
  nameType?: string;
  onNameTypeChange: (type: string | undefined) => void;
}) {
  return (
    <aside className="w-60 shrink-0 border-r border-stone-300/80 bg-[#f0ebe1] p-4">
      <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-500">
        Traditions
      </h2>
      <ul className="space-y-1">
        <li>
          <button
            type="button"
            onClick={() => onSelect(undefined)}
            className={`w-full rounded-md px-3 py-2 text-left text-sm ${
              !selected
                ? "bg-amber-100 font-medium text-amber-950"
                : "text-stone-700 hover:bg-stone-200/70"
            }`}
          >
            All traditions
          </button>
        </li>
        {traditions.map((t) => (
          <li key={t.id}>
            <button
              type="button"
              onClick={() => onSelect(t.id)}
              className={`w-full rounded-md px-3 py-2 text-left text-sm ${
                selected === t.id
                  ? "bg-amber-100 font-medium text-amber-950"
                  : "text-stone-700 hover:bg-stone-200/70"
              }`}
            >
              {t.label}
            </button>
          </li>
        ))}
      </ul>

      <h2 className="mb-3 mt-8 text-xs font-semibold uppercase tracking-wider text-stone-500">
        Name type
      </h2>
      <ul className="space-y-1">
        {[
          { id: undefined, label: "All types" },
          { id: "person", label: "People" },
          { id: "place", label: "Places" },
          { id: "title", label: "Titles" },
        ].map((opt) => (
          <li key={opt.label}>
            <button
              type="button"
              onClick={() => onNameTypeChange(opt.id)}
              className={`w-full rounded-md px-3 py-2 text-left text-sm ${
                nameType === opt.id
                  ? "bg-amber-100 font-medium text-amber-950"
                  : "text-stone-700 hover:bg-stone-200/70"
              }`}
            >
              {opt.label}
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
