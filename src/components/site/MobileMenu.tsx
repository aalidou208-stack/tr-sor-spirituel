"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Download, Menu, Search, X } from "lucide-react";
import { NAV } from "@/components/site/Header";

const EXTRA = [
  { href: "/predicateurs", label: "Prédicateurs" },
  { href: "/contact", label: "Contact" },
  { href: "/admin", label: "Administration" },
];

export function MobileMenu({ settings }: { settings: Record<string, string> }) {
  const [open, setOpen] = useState(false);
  const [haut, setHaut] = useState(108);
  const pathname = usePathname();
  const links = [...NAV, ...EXTRA];

  // Ferme le menu quand la page change.
  useEffect(() => setOpen(false), [pathname]);

  // Bloque le defilement de la page derriere le menu.
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const basculer = (e: MouseEvent<HTMLButtonElement>) => {
    const entete = e.currentTarget.closest("header");
    if (entete) setHaut(Math.max(0, entete.getBoundingClientRect().bottom));
    setOpen((v) => !v);
  };

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={basculer}
        aria-expanded={open}
        aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-sand-300 text-forest-800 transition-colors hover:border-gold-600 hover:text-gold-700"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Affiche directement dans la page pour ne pas etre coupe par l'en-tete. */}
      {open &&
        createPortal(
          <div
            style={{ top: haut }}
            className="fixed inset-x-0 bottom-0 z-[80] overflow-y-auto bg-forest-900 px-4 pb-10 pt-6 text-white shadow-2xl sm:px-6 lg:hidden"
          >
            <form action="/recherche" method="get" role="search" className="mb-6">
              <div className="flex items-center gap-2 rounded-full border border-forest-700 bg-forest-800 px-4 py-2.5">
                <Search className="h-4 w-4 text-gold-300" aria-hidden />
                <label htmlFor="q-mobile" className="sr-only">
                  Rechercher
                </label>
                <input
                  id="q-mobile"
                  name="q"
                  type="search"
                  placeholder="Rechercher un prêche, un article…"
                  className="w-full bg-transparent text-sm text-white placeholder:text-forest-100/60 focus:outline-none"
                />
              </div>
            </form>

            <ul className="divide-y divide-forest-800 border-y border-forest-800">
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className={`block py-3.5 font-display text-2xl transition-colors ${
                      pathname === l.href ? "text-gold-300" : "text-white hover:text-gold-300"
                    }`}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-6">
              <a
                href="/TRESOR-SPIRITUEL.apk"
                download="TRESOR-SPIRITUEL.apk"
                onClick={() => setOpen(false)}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-gold-500"
              >
                <Download className="h-4 w-4" aria-hidden />
                Télécharger l&apos;application Android (hors-ligne)
              </a>
            </div>

            {settings.site_tagline && (
              <p className="mt-6 max-w-sm text-sm leading-relaxed text-forest-100/70">
                {settings.site_tagline}
              </p>
            )}
          </div>,
          document.body
        )}
    </div>
  );
}
