"use server";

import { and, desc, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { articles, media } from "@/db/schema";
import { getCurrentAdmin } from "@/lib/auth";

export async function addArticleMediaAction(formData: FormData): Promise<void> {
  if (!(await getCurrentAdmin())) redirect("/admin/login");
  const articleId = Number(formData.get("articleId"));
  const kind = String(formData.get("kind"));
  const url = String(formData.get("url") || "").trim();
  const caption = String(formData.get("caption") || "").trim().slice(0, 300);
  const page = `/admin/contenus/${articleId}`;
  if (!url || url.length > 500 || !["image", "audio", "video"].includes(kind)) {
    redirect(`${page}?error=${encodeURIComponent("Fichier ou lien invalide.")}`);
  }
  const [article] = await db.select().from(articles).where(eq(articles.id, articleId)).limit(1);
  if (!article) redirect("/admin/contenus");
  const [last] = await db.select({ n: media.sortOrder }).from(media).orderBy(desc(media.sortOrder)).limit(1);
  await db.insert(media).values({
    articleId,
    section: article.section,
    kind,
    url,
    caption: caption || null,
    sortOrder: (last?.n ?? -1) + 1,
  });
  redirect(`${page}?saved=1`);
}

export async function deleteArticleMediaAction(formData: FormData): Promise<void> {
  if (!(await getCurrentAdmin())) redirect("/admin/login");
  const id = Number(formData.get("id"));
  const articleId = Number(formData.get("articleId"));
  await db.delete(media).where(and(eq(media.id, id), eq(media.articleId, articleId)));
  redirect(`/admin/contenus/${articleId}?saved=1`);
}
