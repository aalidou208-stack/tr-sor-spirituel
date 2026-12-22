import { db } from "@/db";
import { driveAccounts, media, sermons } from "@/db/schema";
import { like, or } from "drizzle-orm";
import { getAccessToken } from "@/lib/drive-token";
import { adresseRelais } from "@/lib/relais";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Taille d'un morceau : chaque requete reste courte, sous la limite de duree. */
const MORCEAU = 1024 * 1024;

function bornerPlage(range: string): string {
  const m = range.match(/^bytes=(\d+)-(\d*)$/);
  if (!m) return range;
  const debut = Number(m[1]);
  const max = debut + MORCEAU - 1;
  const fin = m[2] ? Math.min(Number(m[2]), max) : max;
  return `bytes=${debut}-${fin}`;
}

const PASS = ["content-type", "content-length", "content-range", "accept-ranges", "etag", "last-modified"];

/**
 * Diffusion d'un fichier Drive par le site (audio / video).
 * Supporte l'avance rapide (requetes par plages) et evite la page d'avertissement de Google.
 */
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (!/^[\w-]{10,}$/.test(id)) return new Response("Identifiant invalide", { status: 400 });

  // Seuls les fichiers enregistres dans le site sont diffuses.
  const motif = "%" + id + "%";
  const [preche] = await db
    .select({ id: sermons.id })
    .from(sermons)
    .where(or(like(sermons.audioUrl, motif), like(sermons.videoUrl, motif), like(sermons.coverUrl, motif)))
    .limit(1);
  const [piece] = preche ? [preche] : await db.select({ id: media.id }).from(media).where(like(media.url, motif)).limit(1);
  if (!piece) return new Response("Fichier introuvable", { status: 404 });

  // Relais Cloudflare actif : l'audio ne passe plus par Vercel.
  const relais = adresseRelais(id);
  if (relais) return new Response(null, { status: 302, headers: { location: relais, "cache-control": "no-store" } });

  const accounts = await db.select().from(driveAccounts);
  const range = req.headers.get("range");

  for (const acc of accounts) {
    try {
      const token = await getAccessToken(acc.refreshToken);
      const headers: Record<string, string> = { Authorization: "Bearer " + token };
      if (range) headers.Range = bornerPlage(range);
      const r = await fetch("https://www.googleapis.com/drive/v3/files/" + id + "?alt=media", { headers });

      if (r.status === 200 || r.status === 206) {
        const h = new Headers();
        for (const k of PASS) {
          const v = r.headers.get(k);
          if (v) h.set(k, v);
        }
        if (!h.has("accept-ranges")) h.set("accept-ranges", "bytes");
        h.set("cache-control", "public, max-age=3600");
        return new Response(r.body, { status: r.status, headers: h });
      }
      if (r.status === 416) {
        return new Response(null, {
          status: 416,
          headers: { "content-range": r.headers.get("content-range") || "" },
        });
      }
    } catch {
      // essaie le compte suivant
    }
  }
  return new Response("Fichier introuvable", { status: 404 });
}
