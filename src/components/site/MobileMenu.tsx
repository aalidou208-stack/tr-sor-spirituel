"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { NAV } from "@/components/site/Header";

const EXTRA = [
  { href: "/predicateurs", label: "Prédicateurs" },
  { href: "/contact", label: "Contact" },
  { href: "/admin", label: "Administration" },
];

export function MobileMenu({ settings }: { settings: Record<string, string> }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const links = [...NAV, ...EXTRA];

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
        className="flex h-10 w-10 items-center justify-center rounded-full border border-sand-300 text-forest-800 transition-colors hover:border-gold-600 hover:text-gold-700"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {open && (
        <div className="fixed inset-x-0 top-[108px] bottom-0 z-50 overflow-y-auto bg-forest-900 px-4 pb-10 pt-6 text-white shadow-2xl sm:px-6">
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

          {settings.site_tagline && (
            <p className="mt-6 max-w-sm text-sm leading-relaxed text-forest-100/70">
              {settings.site_tagline}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
