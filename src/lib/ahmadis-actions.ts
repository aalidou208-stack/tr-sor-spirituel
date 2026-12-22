"use server";

import { and, count, eq, gte, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { loginAttempts, recensement } from "@/db/schema";
import { getCurrentAdmin, isFormFlooded, isSuperAdmin } from "@/lib/auth";
import { numero, preparerTable } from "@/lib/ahmadis";

export async function inscrireAction(formData: FormData): Promise<{ ok: boolean; erreur?: string; numero?: string }> {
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
    if (!deja.length && (await isFormFlooded("recensement", 20))) {
      return { ok: false, erreur: "Trop d'inscriptions. Réessayez dans quelques minutes." };
    }
    const [fiche] = deja.length ? deja : await db.insert(recensement).values(v).returning({ id: recensement.id });
    return { ok: true, numero: numero(fiche.id) };
  } catch {
    return { ok: false, erreur: "Enregistrement impossible, réessayez." };
  }
}

/** Reconnexion avec le numero d'identification ou le numero WhatsApp. */
export async function retrouverAction(saisie: string): Promise<{ ok: boolean; erreur?: string; numero?: string }> {
  const texte = String(saisie || "").trim().slice(0, 40);
  const ident = texte.match(/^(?:TS[\s-]*)?(\d{1,6})$/i);
  const chiffres = texte.replace(/\D/g, "").replace(/^00/, "");
  if (!ident && chiffres.length < 8) return { ok: false, erreur: "Numéro invalide." };
  try {
    await preparerTable();
    // Limite les essais pour empecher de tester des numeros en serie.
    const ip = ((await headers()).get("x-forwarded-for") || "inconnu").split(",")[0].trim().slice(0, 64);
    const [essais] = await db
      .select({ n: count() })
      .from(loginAttempts)
      .where(
        and(
          eq(loginAttempts.email, "recensement"),
          eq(loginAttempts.ip, ip),
          gte(loginAttempts.createdAt, sql`now() - interval '1 hour'`)
        )
      );
    if (Number(essais.n) >= 10) return { ok: false, erreur: "Trop d'essais. Réessayez dans une heure." };
    const [fiche] = await db
      .select({ id: recensement.id })
      .from(recensement)
      .where(
        ident
          ? eq(recensement.id, Number(ident[1]))
          : sql`regexp_replace(regexp_replace(${recensement.whatsapp}, '[^0-9]', '', 'g'), '^00', '') in (${chiffres}, ${chiffres.length === 8 ? "226" + chiffres : chiffres})`
      )
      .limit(1);
    await db.insert(loginAttempts).values({ email: "recensement", ip, success: Boolean(fiche) });
    if (!fiche) return { ok: false, erreur: "Aucun enregistrement ne correspond." };
    return { ok: true, numero: numero(fiche.id) };
  } catch {
    return { ok: false, erreur: "Vérification impossible, réessayez." };
  }
}

/** La fiche existe-t-elle encore ? */
export async function existeAction(ident: string): Promise<boolean> {
  const id = Number(String(ident).replace(/\D/g, ""));
  if (!id || id > 999999) return false;
  await preparerTable();
  const [fiche] = await db.select({ id: recensement.id }).from(recensement).where(eq(recensement.id, id)).limit(1);
  return Boolean(fiche);
}

export async function deleteAhmadiAction(formData: FormData): Promise<void> {
  const admin = await getCurrentAdmin();
  if (!admin || !isSuperAdmin(admin)) redirect("/admin/login");
  await db.delete(recensement).where(eq(recensement.id, Number(formData.get("id"))));
  redirect("/admin/ahmadis?saved=supprime");
}
