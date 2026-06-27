import type { MetadataRoute } from "next";
import { loadLocalNames } from "@/lib/data/store";

export default function sitemap(): MetadataRoute.Sitemap {
  const names = loadLocalNames();
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://shemindex.vercel.app";

  return [
    { url: base, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${base}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/sources`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    ...names.slice(0, 500).map((n) => ({
      url: `${base}/names/${n.slug}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
