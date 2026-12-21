import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { driveAccounts } from "@/db/schema";
import { getCurrentAdmin } from "@/lib/auth";
import { getAccessToken } from "@/lib/drive";

export const dynamic = "force-dynamic";

/** Cree une session d'envoi reprenable : le navigateur enverra ensuite le fichier directement a Google. */
export async function POST(req: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Non autorise." }, { status: 401 });

  try {
    const body = (await req.json()) as {
      accountId?: number;
      name?: string;
      mimeType?: string;
      size?: number;
    };
    const accountId = Number(body.accountId);
    const name = (body.name || "fichier").slice(0, 200);
    const mimeType = body.mimeType || "application/octet-stream";
    const size = Number(body.size) || 0;
    if (!accountId || !size) {
      return NextResponse.json({ error: "Parametres invalides." }, { status: 400 });
    }

    const [acc] = await db.select().from(driveAccounts).where(eq(driveAccounts.id, accountId)).limit(1);
    if (!acc) return NextResponse.json({ error: "Compte Drive introuvable." }, { status: 404 });

    const token = await getAccessToken(acc.refreshToken);
    const origin = req.headers.get("origin") || new URL(req.url).origin;

    const init = await fetch(
      "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name",
      {
        method: "POST",
        headers: {
          Authorization: "Bearer " + token,
          "Content-Type": "application/json; charset=UTF-8",
          "X-Upload-Content-Type": mimeType,
          "X-Upload-Content-Length": String(size),
          Origin: origin,
        },
        body: JSON.stringify({ name }),
      }
    );
    const sessionUrl = init.headers.get("location");
    if (!init.ok || !sessionUrl) {
      const text = await init.text();
      return NextResponse.json(
        { error: "Google a refuse la creation de l'envoi (" + init.status + ") " + text.slice(0, 200) },
        { status: 502 }
      );
    }
    return NextResponse.json({ sessionUrl });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
