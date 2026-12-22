import { getCurrentAdmin } from "@/lib/auth";

/** Brouillons et contenus programmés : visibles seulement par un administrateur (aperçu). */
export async function peutVoir(c: { status: string | null; publishedAt: Date | null }): Promise<boolean> {
  const paru = c.status !== "draft" && (!c.publishedAt || c.publishedAt.getTime() <= Date.now());
  return paru || Boolean(await getCurrentAdmin());
}
