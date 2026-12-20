import { NextResponse } from "next/server";
import { ensureSeeded } from "@/lib/seed";

export const dynamic = "force-dynamic";

/**
 * Healthcheck de la plateforme.
 * Il profite de l'appel pour garantir que la base est initialisée
 * (administrateur + contenu de démarrage) — opération idempotente.
 */
export async function GET() {
  try {
    await ensureSeeded();
    return NextResponse.json({
      status: "ok",
      service: "tresorspirituel",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    return NextResponse.json(
      {
        status: "degraded",
        service: "tresorspirituel",
        error: (error as Error).message,
        timestamp: new Date().toISOString(),
      },
      { status: 503 }
    );
  }
}
