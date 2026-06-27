import type { Tradition, TraditionId } from "@/types";

export const TRADITIONS: Tradition[] = [
  { id: "ot", label: "Old Testament", sort_order: 1, description: "Tanakh / Old Testament" },
  { id: "nt", label: "New Testament", sort_order: 2 },
  { id: "torah", label: "Torah", sort_order: 3, description: "Genesis–Deuteronomy" },
  { id: "bom", label: "Book of Mormon", sort_order: 4 },
  { id: "dc", label: "Doctrine and Covenants", sort_order: 5 },
  { id: "pogp", label: "Pearl of Great Price", sort_order: 6 },
  { id: "jst", label: "Joseph Smith Translation", sort_order: 7 },
  { id: "dss", label: "Dead Sea Scrolls", sort_order: 8 },
];

export function getTraditionLabel(id: TraditionId): string {
  return TRADITIONS.find((t) => t.id === id)?.label ?? id;
}
