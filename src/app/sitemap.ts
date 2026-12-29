import type { MetadataRoute } from "next";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { articles, preachers, sermons } from "@/db/schema";

export const dynamic = "force-dynamic";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://tr-sor-spirituel.vercel.app"
).replace(/\/$/, "");

function sectionToPath(section: string): string {
  if (section === "histoire") return "/histoire";
  if (section === "mka") return "/mka";
  if (section === "ansar") return "/ansarullah";
  return "/actualites";
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/preches`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/predicateurs`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/histoire`, lastModified: now, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/mka`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/ansarullah`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/actualites`, lastModified: now, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  try {
    const [sermonRows, articleRows, preacherRows] = await Promise.all([
      db
        .select({
          slug: sermons.slug,
          publishedAt: sermons.publishedAt,
          createdAt: sermons.createdAt,
        })
        .from(sermons)
        .where(eq(sermons.status, "published"))
        .orderBy(desc(sermons.publishedAt)),
      db
        .select({
          slug: articles.slug,
          section: articles.section,
          publishedAt: articles.publishedAt,
          createdAt: articles.createdAt,
        })
        .from(articles)
        .where(eq(articles.status, "published"))
        .orderBy(desc(articles.publishedAt)),
      db
        .select({
          slug: preachers.slug,
          createdAt: preachers.createdAt,
        })
        .from(preachers)
        .where(eq(preachers.active, true)),
    ]);

    const sermonEntries: MetadataRoute.Sitemap = sermonRows.map((s) => ({
      url: `${SITE_URL}/preches/${s.slug}`,
      lastModified: s.publishedAt || s.createdAt || now,
      changeFrequency: "monthly",
      priority: 0.8,
    }));

    const articleEntries: MetadataRoute.Sitemap = articleRows.map((a) => ({
      url: `${SITE_URL}${sectionToPath(a.section)}/${a.slug}`,
      lastModified: a.publishedAt || a.createdAt || now,
      changeFrequency: "monthly",
      priority: 0.75,
    }));

    const preacherEntries: MetadataRoute.Sitemap = preacherRows.map((p) => ({
      url: `${SITE_URL}/predicateurs/${p.slug}`,
      lastModified: p.createdAt || now,
      changeFrequency: "monthly",
      priority: 0.7,
    }));

    return [...staticRoutes, ...sermonEntries, ...articleEntries, ...preacherEntries];
  } catch {
    return staticRoutes;
  }
}
