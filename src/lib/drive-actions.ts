"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { driveAccounts } from "@/db/schema";
import { getCurrentAdmin, isSuperAdmin } from "@/lib/auth";

export async function disconnectDriveAction(formData: FormData): Promise<void> {
  const admin = await getCurrentAdmin();
  if (!admin || !isSuperAdmin(admin)) redirect("/admin/login");
  const id = Number(formData.get("id"));
  if (!id) redirect("/admin/stockage?error=" + encodeURIComponent("Identifiant invalide."));
  try {
    await db.delete(driveAccounts).where(eq(driveAccounts.id, id));
  } catch (e) {
    redirect("/admin/stockage?error=" + encodeURIComponent("Suppression impossible : " + (e as Error).message));
  }
  revalidatePath("/admin/stockage");
  redirect("/admin/stockage?saved=compte-retire");
}
