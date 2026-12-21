import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { db } from "@/db";
import { driveAccounts } from "@/db/schema";
import { getCurrentAdmin, isSuperAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

function back(origin: string, key: "saved" | "error", value: string) {
  return NextResponse.redirect(
    new URL("/admin/stockage?" + key + "=" + encodeURIComponent(value), origin)
  );
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const origin = url.origin;

  const admin = await getCurrentAdmin();
  if (!admin || !isSuperAdmin(admin)) {
    return NextResponse.redirect(new URL("/admin/login", origin));
  }

  const googleError = url.searchParams.get("error");
  if (googleError) return back(origin, "error", "Connexion annulee ou refusee : " + googleError);

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const jar = await cookies();
  const saved = jar.get("drive_oauth_state")?.value;
  if (!code || !state || !saved || state !== saved) {
    return back(origin, "error", "Session de connexion invalide. Reessayez.");
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: process.env.GOOGLE_CLIENT_ID || "",
        client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
        redirect_uri: origin + "/api/drive/callback",
        grant_type: "authorization_code",
      }),
    });
    const tokens = (await tokenRes.json()) as {
      access_token?: string;
      refresh_token?: string;
      error?: string;
      error_description?: string;
    };
    if (!tokenRes.ok || !tokens.access_token) {
      return back(origin, "error", "Google a refuse l'echange : " + (tokens.error_description || tokens.error || tokenRes.status));
    }
    if (!tokens.refresh_token) {
      return back(origin, "error", "Google n'a pas fourni de jeton durable. Retirez l'acces a Tresor Spirituel sur myaccount.google.com/permissions puis reessayez.");
    }

    const infoRes = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
      headers: { Authorization: "Bearer " + tokens.access_token },
    });
    const info = (await infoRes.json()) as { email?: string };
    if (!info.email) return back(origin, "error", "Adresse du compte Google introuvable.");

    await db
      .insert(driveAccounts)
      .values({ email: info.email.toLowerCase(), refreshToken: tokens.refresh_token })
      .onConflictDoUpdate({
        target: driveAccounts.email,
        set: { refreshToken: tokens.refresh_token },
      });

    const res = back(origin, "saved", "compte-connecte");
    res.cookies.delete("drive_oauth_state");
    return res;
  } catch (e) {
    return back(origin, "error", "Connexion impossible : " + (e as Error).message);
  }
}
