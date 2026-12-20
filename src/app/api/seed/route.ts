import { NextResponse } from "next/server";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

/**
 * Initialisation manuelle de la base : `curl -X POST /api/seed`.
 * N'exécute le seed que si la base est encore vide (drapeau `seeded`).
 */
export async function POST() {
  try {
    const result = await ensureSeeded();
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    return NextResponse.json({ ok: false, error: (error as Error).message }, { status: 500 });
  }
}

export async function GET() {
  return POST();
}
