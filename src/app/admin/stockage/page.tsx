import type { Metadata } from "next";
import { Shell } from "@/components/admin/Shell";
import { BoutonConfirmer } from "@/components/admin/BoutonConfirmer";
import { Notice } from "@/components/admin/Notice";
import { isSuperAdmin, requireAdminPage } from "@/lib/auth";
import { db } from "@/db";
import { driveAccounts } from "@/db/schema";
import { disconnectDriveAction } from "@/lib/drive-actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Stockage Drive" };

export default async function AdminStoragePage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const admin = await requireAdminPage();
  const canManage = isSuperAdmin(admin);
  const sp = await searchParams;
  const accounts = await db.select().from(driveAccounts);
  const configured = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

  return (
    <Shell
      admin={admin}
      title="Stockage Drive"
      subtitle="Comptes Google Drive connectés pour l'envoi et la diffusion des fichiers"
    >
      <Notice searchParams={sp} basePath="/admin/stockage" />

      {!configured && (
        <p className="mb-5 rounded-sm border border-sand-300 bg-white p-4 text-sm text-ink-700">
          GOOGLE_CLIENT_ID et GOOGLE_CLIENT_SECRET ne sont pas encore configurés dans Vercel.
        </p>
      )}

      <div className="rounded-sm border border-sand-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="eyebrow text-[0.58rem] text-gold-700">
            Comptes Google Drive connectés ({accounts.length})
          </h2>
          {!canManage && (
            <span className="eyebrow rounded-full bg-sand-200 px-3 py-1 text-[0.5rem] text-ink-500">
              Réservé au superadministrateur
            </span>
          )}
        </div>

        <ul className="mt-4 divide-y divide-sand-200">
          {accounts.map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-4 py-3">
              <span className="text-sm text-ink-900">{a.email}</span>
              {canManage && (
                <form action={disconnectDriveAction}>
                  <input type="hidden" name="id" value={a.id} />
                  <BoutonConfirmer
                    message="Retirer ce compte ? Les fichiers envoyés avec lui risquent de ne plus se lire sur le site."
                    className="eyebrow rounded-full border border-sand-300 px-4 py-2 text-[0.55rem] text-ink-700 hover:border-forest-700"
                  >
                    Retirer
                  </BoutonConfirmer>
                </form>
              )}
            </li>
          ))}
          {!accounts.length && (
            <li className="py-3 text-sm text-ink-500">Aucun compte connecté pour l’instant.</li>
          )}
        </ul>

        {canManage && (
          <>
            <a
              href="/api/drive/connect"
              className="eyebrow mt-5 inline-block rounded-full bg-forest-800 px-6 py-3 text-[0.6rem] text-gold-300 transition-colors hover:bg-forest-700"
            >
              + Connecter un compte Drive
            </a>
            <p className="mt-3 text-[0.72rem] leading-relaxed text-ink-500">
              Vous pouvez connecter plusieurs comptes Gmail : chacun apparaîtra dans le sélecteur lors de l’envoi d’un prêche ou d’un média.
              Google affichera un écran « application non vérifiée » : cliquez sur <strong>Paramètres avancés</strong>, puis sur <strong>Accéder à Trésor Spirituel</strong>.
            </p>
          </>
        )}
      </div>
    </Shell>
  );
}
