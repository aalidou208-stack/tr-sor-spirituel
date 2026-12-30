import { NextResponse } from "next/server";
import { and, count, eq, gte, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import { loginAttempts, recensement } from "@/db/schema";
import { isFormFlooded } from "@/lib/auth";
import { numero, preparerTable } from "@/lib/ahmadis";

export const dynamic = "force-dynamic";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function json(body: unknown, status = 200) {
  return NextResponse.json(body, { status, headers: CORS_HEADERS });
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS_HEADERS });
}

/** Vérifie si un numéro d'identification TS-000000 existe encore dans le recensement. */
export async function GET(req: Request) {
  const ident = new URL(req.url).searchParams.get("numero") || "";
  const id = Number(String(ident).replace(/\D/g, ""));
  if (!id || id > 999999) return json({ exists: false });
  try {
    await preparerTable();
    const [fiche] = await db
      .select({ id: recensement.id })
      .from(recensement)
      .where(eq(recensement.id, id))
      .limit(1);
    return json({ exists: Boolean(fiche) });
  } catch {
    return json({ error: "Vérification impossible." }, 500);
  }
}

/** Inscription au recensement ou reconnexion depuis l'APK Android. */
export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return json({ ok: false, erreur: "Requête invalide." }, 400);
  }

  const action = String(body.action || "inscrire");

  if (action === "retrouver") {
    const texte = String(body.saisie || "").trim().slice(0, 40);
    const ident = texte.match(/^(?:TS[\s-]*)?(\d{1,6})$/i);
    const chiffres = texte.replace(/\D/g, "").replace(/^00/, "");
    if (!ident && chiffres.length < 8) {
      return json({ ok: false, erreur: "Numéro invalide." });
    }
    try {
      await preparerTable();
      const ip = ((await headers()).get("x-forwarded-for") || "inconnu")
        .split(",")[0]
        .trim()
        .slice(0, 64);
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
      if (Number(essais.n) >= 10) {
        return json({ ok: false, erreur: "Trop d'essais. Réessayez dans une heure." });
      }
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
      if (!fiche) return json({ ok: false, erreur: "Aucun enregistrement ne correspond." });
      return json({ ok: true, numero: numero(fiche.id) });
    } catch {
      return json({ ok: false, erreur: "Vérification impossible, réessayez." }, 500);
    }
  }

  // Action par défaut : inscrire
  const t = (k: string, max: number) => String(body[k] ?? "").trim().slice(0, max);
  if (t("site", 50)) return json({ ok: false, erreur: "Envoi refusé." });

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

  if (
    !v.lastName ||
    !v.firstName ||
    !v.country ||
    !v.region ||
    !v.jamaat ||
    !["H", "F"].includes(v.sex)
  ) {
    return json({ ok: false, erreur: "Remplissez tous les champs obligatoires." });
  }
  const naissance = new Date(v.birthDate).getTime();
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(v.birthDate) ||
    Number.isNaN(naissance) ||
    naissance > Date.now() ||
    v.birthDate < "1900-01-01"
  ) {
    return json({ ok: false, erreur: "Date de naissance invalide." });
  }
  if (!/^\+?\d{8,15}$/.test(v.whatsapp)) {
    return json({ ok: false, erreur: "Numéro WhatsApp invalide." });
  }
  if (!body.accord) {
    return json({ ok: false, erreur: "Cochez la case d'accord." });
  }

  try {
    await preparerTable();
    const deja = await db
      .select({ id: recensement.id })
      .from(recensement)
      .where(
        and(
          eq(recensement.whatsapp, v.whatsapp),
          eq(recensement.firstName, v.firstName),
          eq(recensement.lastName, v.lastName)
        )
      )
      .limit(1);
    if (!deja.length && (await isFormFlooded("recensement", 20))) {
      return json({ ok: false, erreur: "Trop d'inscriptions. Réessayez dans quelques minutes." });
    }
    const [fiche] = deja.length
      ? deja
      : await db.insert(recensement).values(v).returning({ id: recensement.id });
    return json({ ok: true, numero: numero(fiche.id) });
  } catch {
    return json({ ok: false, erreur: "Enregistrement impossible, réessayez." }, 500);
  }
}
