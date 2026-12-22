import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/admin/Shell";
import { EnvoiMultiple } from "@/components/admin/EnvoiMultiple";
import { db } from "@/db";
import { preachers, sermons } from "@/db/schema";
import { requireAdminPage } from "@/lib/auth";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Ajouter plusieurs audios" };

export default async function Page() {
  const admin = await requireAdminPage();
  const liste = await db.select().from(preachers);
  const existants = await db.select({ preacherId: sermons.preacherId, title: sermons.title }).from(sermons);

  return (
    <Shell admin={admin} title="Ajouter plusieurs audios" subtitle="Un prêche par fichier, avec la photo du prédicateur">
      <Link href="/admin/preches" className="mb-5 inline-block text-sm text-forest-700 underline">
        Retour aux prêches
      </Link>
      <EnvoiMultiple
        predicateurs={liste.map((p) => ({ id: p.id, nom: p.fullName, photo: p.photoUrl }))}
        existants={existants.map((s) => `${s.preacherId}|${s.title.trim().toLowerCase()}`)}
      />
    </Shell>
  );
}
