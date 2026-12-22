import { BoutonConfirmer } from "@/components/admin/BoutonConfirmer";
import type { Metadata } from "next";
import { KeyRound, ShieldCheck, Trash2, UserPlus } from "lucide-react";
import { Shell } from "@/components/admin/Shell";
import { Notice } from "@/components/admin/Notice";
import { changePasswordAction, createAdminAction, deleteAdminAction, saveSettingsAction } from "@/lib/actions";
import { requireAdminPage } from "@/lib/auth";
import { allAdmins, getSettings } from "@/lib/queries";
import { formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Paramètres du site" };

const inputCls =
  "mt-1.5 w-full rounded-sm border border-sand-300 bg-white px-3.5 py-2.5 text-sm focus:border-gold-600 focus:outline-none";

const FIELDS: Array<{ key: string; label: string; type?: string; span?: boolean }> = [
  { key: "site_name", label: "Nom du site" },
  { key: "site_tagline", label: "Slogan" },
  { key: "contact_email", label: "Adresse e-mail de contact", type: "email" },
  { key: "contact_phone", label: "Téléphone" },
  { key: "contact_address", label: "Adresse", span: true },
  { key: "facebook_url", label: "Lien Facebook" },
  { key: "youtube_url", label: "Lien YouTube" },
  { key: "instagram_url", label: "Lien Instagram" },
  { key: "whatsapp_url", label: "Lien WhatsApp" },
  { key: "footer_note", label: "Texte de pied de page", span: true },
];

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  const admin = await requireAdminPage();
  const sp = await searchParams;
  const [settings, admins] = await Promise.all([getSettings(), allAdmins()]);
  const isSuper = admin.role === "superadmin";

  return (
    <Shell
      admin={admin}
      title="Paramètres"
      subtitle="Informations générales, comptes administrateurs et sécurité"
    >
      <Notice searchParams={sp} basePath="/admin/parametres" />

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <form action={saveSettingsAction} className="space-y-5 rounded-sm border border-sand-200 bg-white p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold text-forest-800">
              Informations générales
            </h2>
            {!isSuper && (
              <span className="eyebrow rounded-full bg-sand-200 px-3 py-1 text-[0.5rem] text-ink-500">
                Lecture seule (éditeur)
              </span>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map((f) => (
              <label key={f.key} className={`block ${f.span ? "sm:col-span-2" : ""}`}>
                <span className="eyebrow text-[0.55rem] text-ink-700">{f.label}</span>
                {f.key === "footer_note" ? (
                  <textarea name={f.key} rows={3} defaultValue={settings[f.key] || ""} className={inputCls} />
                ) : (
                  <input
                    type={f.type || "text"}
                    name={f.key}
                    defaultValue={settings[f.key] || ""}
                    disabled={!isSuper}
                    className={inputCls}
                  />
                )}
              </label>
            ))}
          </div>

          <label className="flex items-center gap-3 rounded-sm border border-sand-200 bg-sand-50 px-4 py-3">
            <input
              type="checkbox"
              name="comments_enabled"
              defaultChecked={settings.comments_enabled === "1"}
              disabled={!isSuper}
              className="h-4 w-4 accent-[#0b3b2e]"
            />
            <span className="text-sm text-ink-700">
              Activer les commentaires sur les prêches et les articles
            </span>
          </label>

          <button
            type="submit"
            disabled={!isSuper}
            className="eyebrow rounded-full bg-forest-800 px-6 py-3 text-[0.6rem] text-gold-300 transition-colors hover:bg-forest-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Enregistrer les paramètres
          </button>
        </form>

        <div className="space-y-6">
          {/* mot de passe */}
          <form action={changePasswordAction} className="space-y-4 rounded-sm border border-sand-200 bg-white p-5">
            <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-forest-800">
              <KeyRound className="h-4 w-4 text-gold-600" aria-hidden /> Mon mot de passe
            </h2>
            <label className="block">
              <span className="eyebrow text-[0.55rem] text-ink-700">Mot de passe actuel</span>
              <input type="password" name="currentPassword" required autoComplete="current-password" className={inputCls} />
            </label>
            <label className="block">
              <span className="eyebrow text-[0.55rem] text-ink-700">Nouveau mot de passe (10 caractères min.)</span>
              <input type="password" name="newPassword" required minLength={10} autoComplete="new-password" className={inputCls} />
            </label>
            <button
              type="submit"
              className="eyebrow rounded-full border border-forest-700 px-5 py-2.5 text-[0.58rem] text-forest-700 transition-colors hover:bg-forest-800 hover:text-gold-300"
            >
              Modifier le mot de passe
            </button>
          </form>

          {/* administrateurs */}
          <section className="rounded-sm border border-sand-200 bg-white p-5">
            <h2 className="flex items-center gap-2 font-display text-xl font-semibold text-forest-800">
              <ShieldCheck className="h-4 w-4 text-gold-600" aria-hidden /> Comptes administrateurs
            </h2>

            <ul className="mt-4 divide-y divide-sand-200">
              {admins.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 py-3">
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-ink-900">{a.name}</span>
                    <span className="block truncate text-[0.72rem] text-ink-500">
                      {a.email} · {a.role === "superadmin" ? "Superadministrateur" : "Éditeur"}
                      {a.lastLoginAt ? ` · dernier accès ${formatDate(a.lastLoginAt)}` : ""}
                    </span>
                  </span>
                  {isSuper && a.id !== admin.id && (
                    <form action={deleteAdminAction}>
                      <input type="hidden" name="id" value={a.id} />
                      <BoutonConfirmer message="Supprimer définitivement ce compte administrateur ?"
                        type="submit"
                        aria-label="Supprimer ce compte"
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-sand-300 text-red-700 transition-colors hover:border-red-400 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </BoutonConfirmer>
                    </form>
                  )}
                </li>
              ))}
            </ul>

            {isSuper && (
              <form action={createAdminAction} className="mt-5 space-y-3 rounded-sm border border-sand-200 bg-sand-50 p-4">
                <p className="eyebrow flex items-center gap-2 text-[0.58rem] text-forest-700">
                  <UserPlus className="h-3.5 w-3.5" aria-hidden /> Nouveau compte
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input name="name" required placeholder="Nom" className="rounded-sm border border-sand-300 px-3 py-2.5 text-sm focus:border-gold-600 focus:outline-none" />
                  <input name="email" type="email" required placeholder="Adresse e-mail" className="rounded-sm border border-sand-300 px-3 py-2.5 text-sm focus:border-gold-600 focus:outline-none" />
                  <input name="password" type="password" required minLength={10} placeholder="Mot de passe (10+)" className="rounded-sm border border-sand-300 px-3 py-2.5 text-sm focus:border-gold-600 focus:outline-none" />
                  <select name="role" className="rounded-sm border border-sand-300 px-3 py-2.5 text-sm focus:border-gold-600 focus:outline-none">
                    <option value="editor">Éditeur (contenus)</option>
                    <option value="superadmin">Superadministrateur</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="eyebrow rounded-full bg-forest-800 px-5 py-2.5 text-[0.58rem] text-gold-300 transition-colors hover:bg-forest-700"
                >
                  Créer le compte
                </button>
              </form>
            )}
          </section>
        </div>
      </div>
    </Shell>
  );
}
