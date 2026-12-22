import { createHmac } from "node:crypto";

/**
 * Adresse temporaire du relais Cloudflare pour un fichier Drive.
 * Renvoie null si le relais n'est pas active : le site diffuse alors lui-meme.
 */
export function adresseRelais(id: string): string | null {
  const base = process.env.DRIVE_RELAY_URL;
  const secret = process.env.DRIVE_RELAY_SECRET;
  const essai = process.env.DRIVE_RELAY_ONLY; // limite le relais a un seul fichier
  if (!base || !secret || (essai && essai !== id)) return null;
  const exp = Math.floor(Date.now() / 1000) + 6 * 3600;
  const sig = createHmac("sha256", secret).update(id + "." + exp).digest("hex");
  return base.replace(/\/+$/, "") + "/" + id + "?exp=" + exp + "&sig=" + sig;
}
