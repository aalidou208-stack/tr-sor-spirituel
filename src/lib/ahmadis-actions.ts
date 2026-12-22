"use server";

import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { recensement } from "@/db/schema";
import { getCurrentAdmin, isSuperAdmin } from "@/lib/auth";
import { preparerTable } from "@/lib/ahmadis";

export async function inscrireAction(formData: FormData): Promise<{ ok: boolean; erreur?: string }> {
  const t = (k: string, max: number) => String(formData.get(k) || "").trim().slice(0, max);
  if (t("site", 50)) return { ok: false, erreur: "Envoi refusé." }; // piege anti-robot
  const v = {
    lastName: t("lastName", 120),
    firstName: t("firstName", 160),
    birthDate: t("birthDate", 10),
    sex: t("sex", 1),
    country: t("country", 100),
    region: t("region", 160),
    jamaat: t("jamaat", 160),
    whatsapp: t("whatsapp", 30).replace(/[^\d+]/g, ""),
    missionary: t("missionary", 200) || null,
    story: t("story", 3000) || null,
  };
  if (!v.lastName || !v.firstName || !v.country || !v.region || !v.jamaat || !["H", "F"].includes(v.sex)) {
    return { ok: false, erreur: "Remplissez tous les champs obligatoires." };
  }
  const naissance = new Date(v.birthDate).getTime();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v.birthDate) || Number.isNaN(naissance) || naissance > Date.now() || v.birthDate < "1900-01-01") {
    return { ok: false, erreur: "Date de naissance invalide." };
  }
  if (!/^\+?\d{8,15}$/.test(v.whatsapp)) return { ok: false, erreur: "Numéro WhatsApp invalide." };
  if (formData.get("accord") !== "on") return { ok: false, erreur: "Cochez la case d'accord." };
  try {
    await preparerTable();
    const deja = await db
      .select({ id: recensement.id })
      .from(recensement)
      .where(and(eq(recensement.whatsapp, v.whatsapp), eq(recensement.firstName, v.firstName), eq(recensement.lastName, v.lastName)))
      .limit(1);
    if (!deja.length) await db.insert(recensement).values(v);
    return { ok: true };
  } catch {
    return { ok: false, erreur: "Enregistrement impossible, réessayez." };
  }
}

export async function deleteAhmadiAction(formData: FormData): Promise<void> {
  const admin = await getCurrentAdmin();
  if (!admin || !isSuperAdmin(admin)) redirect("/admin/login");
  await db.delete(recensement).where(eq(recensement.id, Number(formData.get("id"))));
  redirect("/admin/ahmadis?saved=supprime");
}
