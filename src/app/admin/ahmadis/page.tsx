import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/admin/Shell";
import { Notice } from "@/components/admin/Notice";
import { db } from "@/db";
import { recensement } from "@/db/schema";
import { isSuperAdmin, requireAdminPage } from "@/lib/auth";
import { GROUPES, age, groupe, numero, preparerTable } from "@/lib/ahmadis";
import { deleteAhmadiAction } from "@/lib/ahmadis-actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Recensement des Ahmadis", robots: { index: false } };

export default async function AhmadisPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; groupe?: string; saved?: string }>;
}) {
  const admin = await requireAdminPage();
  const sp = await searchParams;
  if (!isSuperAdmin(admin)) {
    return (
      <Shell admin={admin} title="Accès réservé" subtitle="Seul le superadministrateur peut voir ce registre.">
        <Link href="/admin">← Retour</Link>
      </Shell>
    );
  }
  await preparerTable();
  const tous = (await db.select().from(recensement))
    .map((p) => ({ ...p, groupe: groupe(p.sex, p.birthDate) }))
    .sort((a, b) =>
      [a.country, a.region, a.jamaat, a.lastName].join(" ").localeCompare([b.country, b.region, b.jamaat, b.lastName].join(" "), "fr")
    );
  const q = (sp.q || "").trim().toLowerCase();
  const filtres = tous.filter((p) =>
    !q || [numero(p.id), p.lastName, p.firstName, p.country, p.region, p.jamaat, p.whatsapp].join(" ").toLowerCase().includes(q)
  );
  const sections = GROUPES.filter((g) => !sp.groupe || sp.groupe === g);
  const pastille = (actif: boolean) =>
    `rounded-full border px-4 py-2 text-sm ${actif ? "bg-forest-800 text-white" : "border-sand-300 bg-white"}`;

  return (
    <Shell admin={admin} title="Recensement des Ahmadis" subtitle={`${tous.length} inscrit(s) · registre confidentiel`}>
      <Notice searchParams={sp} basePath="/admin/ahmadis" />

      <div className="mb-4 flex flex-wrap gap-2">
        <Link href="/admin/ahmadis" className={pastille(!sp.groupe)}>Tous : {tous.length}</Link>
        {GROUPES.map((g) => (
          <Link key={g} href={`/admin/ahmadis?groupe=${encodeURIComponent(g)}`} className={pastille(sp.groupe === g)}>
            {g} : {tous.filter((p) => p.groupe === g).length}
          </Link>
        ))}
      </div>

      <form method="get" className="mb-6 flex max-w-md gap-2">
        {sp.groupe && <input type="hidden" name="groupe" value={sp.groupe} />}
        <input type="search" name="q" defaultValue={sp.q || ""} placeholder="Nom, région, jama'at, numéro…" className="w-full rounded-sm border border-sand-300 bg-white px-3 py-2.5 text-sm" />
        <button type="submit" className="rounded-full border border-forest-700 px-5 text-sm">Chercher</button>
      </form>

      {sections.map((g) => {
        const liste = filtres.filter((p) => p.groupe === g);
        if (!liste.length) return null;
        return (
          <section key={g} className="mb-8">
            <h2 className="mb-3 font-display text-2xl font-semibold text-forest-800">{g} ({liste.length})</h2>
            <div className="grid gap-3 lg:grid-cols-2">
              {liste.map((p) => (
                <article key={p.id} className="rounded-sm border border-sand-200 bg-white p-4 text-sm">
                  <p className="font-semibold">{p.lastName.toUpperCase()} {p.firstName}</p>
                  <p className="font-mono text-forest-700">{numero(p.id)}</p>
                  <p className="text-ink-500">
                    {p.sex === "H" ? "Homme" : "Femme"} · {age(p.birthDate)} ans · né(e) le {p.birthDate.split("-").reverse().join("/")}
                  </p>
                  <p>{p.country} · {p.region} · Jama'at : {p.jamaat}</p>
                  <p>
                    WhatsApp :{" "}
                    <a href={`https://wa.me/${p.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="underline">
                      {p.whatsapp}
                    </a>
                  </p>
                  {p.missionary && <p>Missionnaire régional : {p.missionary}</p>}
                  {p.story && (
                    <details className="mt-1">
                      <summary className="cursor-pointer text-forest-700">Son histoire</summary>
                      <p className="mt-1 whitespace-pre-line">{p.story}</p>
                    </details>
                  )}
                  <details className="mt-2">
                    <summary className="cursor-pointer text-red-700">Supprimer</summary>
                    <form action={deleteAhmadiAction}>
                      <input type="hidden" name="id" value={p.id} />
                      <button type="submit" className="mt-1 text-red-700 underline">Confirmer la suppression</button>
                    </form>
                  </details>
                </article>
              ))}
            </div>
          </section>
        );
      })}
      {!filtres.some((p) => sections.includes(p.groupe)) && <p className="text-ink-500">Aucun inscrit.</p>}
    </Shell>
  );
}
