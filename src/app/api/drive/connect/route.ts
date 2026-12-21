import { NextResponse } from "next/server";
import { getCurrentAdmin, isSuperAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const SCOPES = [
  "openid",
  "email",
  "https://www.googleapis.com/auth/drive.file",
].join(" ");

export async function GET(req: Request) {
  const origin = new URL(req.url).origin;
  const admin = await getCurrentAdmin();
  if (!admin || !isSuperAdmin(admin)) {
    return NextResponse.redirect(new URL("/admin/login", origin));
  }
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId || !process.env.GOOGLE_CLIENT_SECRET) {
    return NextResponse.redirect(
      new URL("/admin/stockage?error=" + encodeURIComponent("GOOGLE_CLIENT_ID ou GOOGLE_CLIENT_SECRET manquant dans Vercel."), origin)
    );
  }

  const state = crypto.randomUUID();
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: origin + "/api/drive/callback",
    response_type: "code",
    scope: SCOPES,
    access_type: "offline",
    prompt: "consent select_account",
    include_granted_scopes: "true",
    state,
  });

  const res = NextResponse.redirect("https://accounts.google.com/o/oauth2/v2/auth?" + params.toString());
  res.cookies.set("drive_oauth_state", state, {
    httpOnly: true,
    secure: origin.startsWith("https"),
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });
  return res;
}
