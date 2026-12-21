import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { driveAccounts } from "@/db/schema";
import { getCurrentAdmin } from "@/lib/auth";
import { getAccessToken } from "@/lib/drive";

export const dynamic = "force-dynamic";

/** Rend le fichier lisible par toute personne disposant du lien, puis renvoie les adresses d'affichage. */
export async function POST(req: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Non autorise." }, { status: 401 });

  try {
    const body = (await req.json()) as { accountId?: number; fileId?: string };
    const accountId = Number(body.accountId);
    const fileId = String(body.fileId || "");
    if (!accountId || !/^[\w-]{10,}$/.test(fileId)) {
      return NextResponse.json({ error: "Parametres invalides." }, { status: 400 });
    }

    const [acc] = await db.select().from(driveAccounts).where(eq(driveAccounts.id, accountId)).limit(1);
    if (!acc) return NextResponse.json({ error: "Compte Drive introuvable." }, { status: 404 });

    const token = await getAccessToken(acc.refreshToken);
    const res = await fetch("https://www.googleapis.com/drive/v3/files/" + fileId + "/permissions", {
      method: "POST",
      headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" },
      body: JSON.stringify({ role: "reader", type: "anyone" }),
    });
    if (!res.ok) {
      const text = await res.text();
      return NextResponse.json(
        { error: "Partage impossible (" + res.status + ") " + text.slice(0, 200) },
        { status: 502 }
      );
    }
    return NextResponse.json({
      url: "https://drive.google.com/file/d/" + fileId + "/preview",
      imageUrl: "https://lh3.googleusercontent.com/d/" + fileId + "=w1600",
    });
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 });
  }
}
