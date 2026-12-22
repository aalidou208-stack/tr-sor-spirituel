import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { eq, and } from "drizzle-orm";
import { db } from "@/db";
import { articles } from "@/db/schema";
import { ArticleView } from "@/components/site/ArticleView";
import { SECTIONS } from "@/lib/sections";
import { peutVoir } from "@/lib/visibilite";

export const dynamic = "force-dynamic";

const config = SECTIONS.actualites;

async function load(slug: string) {
  const [row] = await db
    .select()
    .from(articles)
    .where(and(eq(articles.slug, slug), eq(articles.section, "actualites")))
    .limit(1);
  return row && (await peutVoir(row)) ? row : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await load(slug);
  if (!article) return { title: "Actualité introuvable" };
  return {
    title: article.title,
    description: article.excerpt || undefined,
    openGraph: { title: article.title, description: article.excerpt || undefined, images: article.coverUrl ? [article.coverUrl] : undefined },
  };
}

export default async function ActualitePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await load(slug);
  if (!article) notFound();
  return <ArticleView article={article} config={config} />;
}
