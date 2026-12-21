import { NextResponse } from "next/server";
import { db } from "@/db";
import { driveAccounts } from "@/db/schema";
import { getCurrentAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) return NextResponse.json({ error: "Non autorise." }, { status: 401 });
  const rows = await db.select({ id: driveAccounts.id, email: driveAccounts.email }).from(driveAccounts);
  return NextResponse.json({ accounts: rows });
}
