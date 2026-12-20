import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { logoutAction } from "@/lib/actions";
import { Mark } from "@/components/site/Logo";
import { AdminNav } from "@/components/admin/AdminNav";
import type { Admin } from "@/db/schema";

export function Shell({
  admin,
  title,
  subtitle,
  children,
}: {
  admin: Admin;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-sand-100">
      <div className="flex min-h-screen flex-col lg:flex-row">
        {/* rail latéral */}
        <aside className="hidden w-64 shrink-0 flex-col bg-forest-900 lg:flex">
          <div className="flex items-center gap-2.5 border-b border-forest-800 px-5 py-5">
            <span className="text-gold-500">
              <Mark className="h-8 w-8" />
            </span>
            <span className="leading-none">
              <span className="block font-display text-lg font-semibold text-white">
                Tresor<span className="text-gold-500">spirituel</span>
              </span>
              <span className="eyebrow mt-1 block text-[0.5rem] text-forest-100/60">
                Administration
              </span>
            </span>
          </div>

          <div className="flex-1 overflow-y-auto px-3 py-4">
            <AdminNav />
          </div>

          <div className="border-t border-forest-800 px-5 py-4">
            <p className="truncate font-display text-base text-white">{admin.name}</p>
            <p className="eyebrow mt-0.5 text-[0.5rem] text-gold-300">
              {admin.role === "superadmin" ? "Superadministrateur" : "Éditeur"}
            </p>
            <div className="mt-3 flex items-center gap-4">
              <Link
                href="/"
                target="_blank"
                className="eyebrow inline-flex items-center gap-1.5 text-[0.55rem] text-forest-100/70 hover:text-gold-300"
              >
                <ExternalLink className="h-3 w-3" aria-hidden /> Voir le site
              </Link>
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="eyebrow inline-flex items-center gap-1.5 text-[0.55rem] text-forest-100/70 hover:text-gold-300"
                >
                  <LogOut className="h-3 w-3" aria-hidden /> Déconnexion
                </button>
              </form>
            </div>
          </div>
        </aside>

        {/* colonne principale */}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-40 border-b border-sand-200 bg-white/95 backdrop-blur">
            <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6">
              <div className="min-w-0">
                <h1 className="truncate font-display text-2xl font-semibold text-forest-800">
                  {title}
                </h1>
                {subtitle && <p className="truncate text-[0.78rem] text-ink-500">{subtitle}</p>}
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <Link
                  href="/"
                  target="_blank"
                  className="eyebrow hidden rounded-full border border-sand-300 px-4 py-2 text-[0.58rem] text-ink-700 transition-colors hover:border-forest-700 hover:text-forest-700 sm:inline-block"
                >
                  Voir le site
                </Link>
                <form action={logoutAction}>
                  <button
                    type="submit"
                    className="eyebrow rounded-full bg-forest-800 px-4 py-2 text-[0.58rem] text-gold-300 transition-colors hover:bg-forest-700"
                  >
                    Déconnexion
                  </button>
                </form>
              </div>
            </div>
            <AdminNav horizontal />
          </header>

          <main className="flex-1 px-4 py-6 sm:px-6 lg:py-8">{children}</main>

          <footer className="border-t border-sand-200 px-4 py-4 text-[0.7rem] text-ink-500 sm:px-6">
            TRESORSPIRITUEL · Tableau de bord · {admin.email}
          </footer>
        </div>
      </div>
    </div>
  );
}
