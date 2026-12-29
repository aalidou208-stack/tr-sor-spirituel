import Link from "next/link";
import { Download, Search } from "lucide-react";
import { Logo } from "@/components/site/Logo";
import { MobileMenu } from "@/components/site/MobileMenu";

export const NAV = [
  { href: "/preches", label: "Prêches" },
  { href: "/histoire", label: "Histoire" },
  { href: "/mka", label: "MKA BF" },
  { href: "/ansarullah", label: "Ansarullah BF" },
  { href: "/actualites", label: "Actualités" },
];

export function Header({ settings }: { settings: Record<string, string> }) {
  const email = settings.contact_email || "";
  return (
    <header className="sticky top-0 z-50">
      {/* bandeau utilitaire */}
      <div className="bg-forest-900 text-forest-100">
        <div className="mx-auto flex h-9 max-w-none items-center justify-between gap-4 px-4 sm:px-6">
          <p className="eyebrow truncate text-[0.6rem] text-gold-300">
            Le savoir spirituel à la portée de tous
          </p>
          <div className="flex items-center gap-4 text-[0.7rem] tracking-wide">
            <a
              href="/TRESOR-SPIRITUEL.apk"
              download="TRESOR-SPIRITUEL.apk"
              className="inline-flex items-center gap-1.5 rounded-full bg-gold-600/20 px-2.5 py-1 text-gold-300 transition-colors hover:bg-gold-600 hover:text-white"
            >
              <Download className="h-3 w-3" aria-hidden />
              <span>App Android</span>
            </a>
            {email && (
              <a href={`mailto:${email}`} className="hidden hover:text-gold-300 sm:inline">
                {email}
              </a>
            )}
            <Link href="/contact" className="hidden hover:text-gold-300 sm:inline">
              Contact
            </Link>
            <Link
              href="/admin"
              className="hidden border-l border-forest-700 pl-4 text-gold-300 hover:text-white sm:inline"
            >
              Administration
            </Link>
          </div>
        </div>
      </div>

      {/* barre principale */}
      <div className="border-b border-sand-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-[88px] sm:h-[112px] lg:h-[128px] max-w-none items-center justify-between gap-6 px-4 sm:px-6">
          <Logo />

          <nav aria-label="Navigation principale" className="hidden lg:block">
            <ul className="flex items-center gap-7">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="relative py-2 text-[0.92rem] font-medium text-ink-700 transition-colors hover:text-forest-700 after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-gold-600 after:transition-transform hover:after:scale-x-100"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <form action="/recherche" method="get" className="hidden sm:block" role="search">
              <label htmlFor="q-header" className="sr-only">
                Rechercher sur le site
              </label>
              <div className="flex items-center gap-2 rounded-full border border-sand-300 bg-sand-50 px-3 py-1.5 transition-colors focus-within:border-gold-600">
                <Search className="h-3.5 w-3.5 text-ink-500" aria-hidden />
                <input
                  id="q-header"
                  name="q"
                  type="search"
                  placeholder="Rechercher…"
                  className="w-28 bg-transparent text-sm text-ink-900 placeholder:text-ink-300 focus:outline-none md:w-40"
                />
              </div>
            </form>
            <MobileMenu settings={settings} />
          </div>
        </div>
      </div>
    </header>
  );
}
