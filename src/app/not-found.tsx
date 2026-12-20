import Link from "next/link";
import { Mark } from "@/components/site/Logo";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-forest-950 px-6 py-16 text-center">
      <span className="text-gold-500">
        <Mark className="h-14 w-14" />
      </span>
      <p className="eyebrow mt-8 text-[0.65rem] text-gold-300">Erreur 404</p>
      <h1 className="mt-4 max-w-xl font-display text-4xl font-semibold leading-tight text-white sm:text-6xl">
        Cette page n'existe pas ou a été déplacée
      </h1>
      <p className="mt-4 max-w-md text-sm leading-relaxed text-forest-100/75">
        Le contenu recherché n'est pas disponible. Vous pouvez revenir à l'accueil ou lancer une
        recherche dans la bibliothèque.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="eyebrow rounded-full bg-gold-600 px-6 py-3.5 text-[0.62rem] text-forest-950 transition-colors hover:bg-gold-500"
        >
          Retour à l'accueil
        </Link>
        <Link
          href="/recherche"
          className="eyebrow rounded-full border border-white/35 px-6 py-3.5 text-[0.62rem] text-white transition-colors hover:border-gold-500 hover:text-gold-300"
        >
          Rechercher
        </Link>
      </div>
    </div>
  );
}
