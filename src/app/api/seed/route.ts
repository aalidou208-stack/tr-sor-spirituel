import { NextResponse } from "next/server";
import { ensureSeeded } from "@/lib/seed";
import { getCurrentAdmin, isSuperAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

/**
 * Initialisation manuelle de la base : `curl -X POST /api/seed`.
 * N'exécute le seed que si la base est encore vide (drapeau `seeded`).
 */
export async function POST() {
  try {
    const admin = await getCurrentAdmin();
    if (!admin || !isSuperAdmin(admin)) {
      return NextResponse.json({ ok: false, error: "Non autorisé." }, { status: 401 });
    }
    const result = await ensureSeeded();
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ ok: false, error: "Initialisation impossible." }, { status: 500 });
  }
}

export async function GET() {
  return POST();
}
