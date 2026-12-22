"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { preachers, sermons } from "@/db/schema";
import { getCurrentAdmin } from "@/lib/auth";
import { slugify } from "@/lib/seed";

export async function ajouterPrecheAudio(data: {
  preacherId: number;
  title: string;
  audioUrl: string;
  status: "published" | "draft";
}): Promise<{ erreur: string }> {
  if (!(await getCurrentAdmin())) return { erreur: "Reconnectez-vous à l'administration." };
  const title = data.title.trim();
  if (!title || !data.audioUrl.startsWith("https://drive.google.com/")) return { erreur: "Titre ou audio manquant." };
  try {
    const [p] = await db.select().from(preachers).where(eq(preachers.id, data.preacherId)).limit(1);
    if (!p) return { erreur: "Prédicateur introuvable." };
    const deja = await db.select({ title: sermons.title }).from(sermons).where(eq(sermons.preacherId, p.id));
    if (deja.some((s) => s.title.trim().toLowerCase() === title.toLowerCase())) {
      return { erreur: "Ce titre existe déjà chez ce prédicateur." };
    }
    const base = slugify(title) || "preche";
    let slug = base;
    for (let i = 2; (await db.select({ id: sermons.id }).from(sermons).where(eq(sermons.slug, slug)).limit(1)).length; i++) {
      slug = `${base}-${i}`;
    }
    await db.insert(sermons).values({
      title,
      slug,
      preacherId: p.id,
      type: "audio",
      audioUrl: data.audioUrl,
      coverUrl: p.photoUrl || null,
      status: data.status === "draft" ? "draft" : "published",
      publishedAt: new Date(),
    });
    for (const chemin of ["/", "/preches", "/recherche", "/admin/preches"]) revalidatePath(chemin);
    return { erreur: "" };
  } catch (e) {
    return { erreur: (e as Error).message };
  }
}
