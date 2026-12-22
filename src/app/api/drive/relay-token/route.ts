import { timingSafeEqual } from "node:crypto";
import { db } from "@/db";
import { driveAccounts } from "@/db/schema";
import { getAccessToken } from "@/lib/drive-token";

export const dynamic = "force-dynamic";

/** Reserve au relais Cloudflare : donne le jeton Google qui permet de lire un fichier. */
export async function GET(req: Request) {
  const secret = process.env.DRIVE_RELAY_SECRET;
  const recu = Buffer.from(req.headers.get("authorization") || "");
  const attendu = Buffer.from("Bearer " + secret);
  if (!secret || recu.length !== attendu.length || !timingSafeEqual(recu, attendu)) {
    return new Response("Refuse", { status: 401 });
  }
  const id = new URL(req.url).searchParams.get("id") || "";
  if (!/^[\w-]{10,}$/.test(id)) return new Response("Identifiant invalide", { status: 400 });

  for (const acc of await db.select().from(driveAccounts)) {
    try {
      const token = await getAccessToken(acc.refreshToken);
      const r = await fetch("https://www.googleapis.com/drive/v3/files/" + id + "?fields=id", {
        headers: { Authorization: "Bearer " + token },
      });
      if (r.ok) return Response.json({ token }, { headers: { "cache-control": "no-store" } });
    } catch {
      // essaie le compte suivant
    }
  }
  return new Response("Fichier introuvable", { status: 404 });
}
