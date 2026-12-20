import { CheckCircle2, AlertTriangle, X } from "lucide-react";
import Link from "next/link";

const SAVED_LABELS: Record<string, string> = {
  "1": "Enregistrement effectué.",
  supprime: "Élément supprimé.",
  "image-ajoutee": "Image ajoutée à la bannière.",
  "image-supprimee": "Image retirée de la bannière.",
  deplace: "Ordre mis à jour.",
  borne: "Vous êtes déjà à l'extrémité de la liste.",
  ajoute: "Élément ajouté.",
  "admin-cree": "Compte administrateur créé.",
  "admin-supprime": "Compte administrateur supprimé.",
  "mdp-change": "Mot de passe modifié.",
  approve: "Commentaire publié.",
  pending: "Commentaire remis en attente.",
  delete: "Élément supprimé.",
  read: "État du message modifié.",
};

/** Bannières de retour après une action (sauvegarde / erreur). */
export function Notice({
  searchParams,
  basePath,
}: {
  searchParams: { saved?: string; error?: string };
  basePath?: string;
}) {
  const error = searchParams.error ? decodeURIComponent(searchParams.error) : null;
  const savedKey = searchParams.saved || "";
  const saved = savedKey ? SAVED_LABELS[savedKey] || "Enregistrement effectué." : null;

  if (!error && !saved) return null;

  return (
    <div className="mb-6 space-y-3">
      {error && (
        <p
          role="alert"
          className="flex items-start gap-3 rounded-sm border border-red-300 bg-red-50 px-4 py-3.5 text-sm text-red-800"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
          <span className="flex-1">{error}</span>
          {basePath && (
            <Link href={basePath} className="text-red-700 underline">
              Fermer
            </Link>
          )}
        </p>
      )}
      {saved && (
        <p
          role="status"
          className="flex items-center gap-3 rounded-sm border border-forest-700 bg-forest-100 px-4 py-3.5 text-sm text-forest-800"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-forest-700" aria-hidden />
          <span className="flex-1">{saved}</span>
          {basePath && (
            <Link href={basePath} aria-label="Fermer" className="text-forest-700 hover:text-forest-900">
              <X className="h-4 w-4" />
            </Link>
          )}
        </p>
      )}
    </div>
  );
}
