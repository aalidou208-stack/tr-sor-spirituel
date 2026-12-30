import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ImageIcon,
  Inbox,
  MessageSquare,
  Mic,
  Users,
} from "lucide-react";
import { Shell } from "@/components/admin/Shell";
import { requireAdminPage } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import {
  adminArticles,
  adminComments,
  adminMessages,
  adminSermons,
  getSettings,
  getStats,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Tableau de bord" };

const CARDS = [
  { key: "sermons", label: "Prêches", href: "/admin/preches", icon: Mic },
  { key: "articles", label: "Articles", href: "/admin/contenus", icon: BookOpen },
  { key: "preachers", label: "Prédicateurs", href: "/admin/predicateurs", icon: Users },
  { key: "media", label: "Médias", href: "/admin/medias", icon: ImageIcon },
  { key: "messages", label: "Messages", href: "/admin/messages", icon: Inbox },
  { key: "pendingComments", label: "Commentaires en attente", href: "/admin/commentaires", icon: MessageSquare },
] as const;

export default async function AdminHome() {
  const admin = await requireAdminPage();
  const [stats, sermons, articles, messages, comments, settings] = await Promise.all([
    getStats(),
    adminSermons(),
    adminArticles(),
    adminMessages(),
    adminComments(),
    getSettings(),
  ]);

  const recent = sermons.slice(0, 5);
  const pendingComments = comments.filter((c) => c.status === "pending");
  const unread = messages.filter((m) => !m.read);

  return (
    <Shell
      admin={admin}
      title="Tableau de bord"
      subtitle={`Bienvenue, ${admin.name} · ${settings.site_name || "TRESORSPIRITUEL"}`}
    >
      {/* statistiques */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {CARDS.map((card) => {
          const Icon = card.icon;
          const value = stats[card.key];
          return (
            <Link
              key={card.key}
              href={card.href}
              className="group rounded-sm border border-sand-200 bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-gold-600 hover:shadow-lift"
            >
              <span className="flex items-center justify-between text-gold-600">
                <Icon className="h-4 w-4" aria-hidden />
                <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
              </span>
              <span className="mt-3 block font-display text-3xl font-semibold text-forest-800">
                {value}
              </span>
              <span className="eyebrow mt-1 block text-[0.52rem] leading-tight text-ink-500">
                {card.label}
              </span>
            </Link>
          );
        })}
      </div>

      {/* actions rapides */}
      <div className="mt-6 flex flex-wrap gap-3">
        {[
          { href: "/admin/preches/nouveau", label: "+ Nouveau prêche" },
          { href: "/admin/contenus/nouveau", label: "+ Nouvel article" },
          { href: "/admin/predicateurs/nouveau", label: "+ Nouveau prédicateur" },
          { href: "/admin/bannieres", label: "Gérer les bannières" },
          { href: "/admin/medias", label: "Ajouter un média" },
          { href: "/admin/stockage", label: "Stockage Drive" },
          { href: "/admin/ahmadis", label: "Recensement des Ahmadis" },
        ].map((a) => (
          <Link
            key={a.href}
            href={a.href}
            className="eyebrow rounded-full border border-forest-700 px-5 py-2.5 text-[0.6rem] text-forest-700 transition-colors hover:bg-forest-800 hover:text-gold-300"
          >
            {a.label}
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        {/* derniers prêches */}
        <section className="rounded-sm border border-sand-200 bg-white">
          <div className="flex items-center justify-between border-b border-sand-200 px-5 py-4">
            <h2 className="font-display text-xl font-semibold text-forest-800">
              Derniers prêches publiés
            </h2>
            <Link href="/admin/preches" className="eyebrow text-[0.58rem] text-forest-700 hover:text-gold-700">
              Tout voir →
            </Link>
          </div>
          <ul className="divide-y divide-sand-200">
            {recent.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/admin/preches/${s.id}`}
                  className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-sand-50"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium text-ink-900">{s.title}</span>
                    <span className="block truncate text-[0.75rem] text-ink-500">
                      {s.preacherName || "Sans prédicateur"} · {s.category || "Sans thème"} ·{" "}
                      {formatDate(s.publishedAt)}
                    </span>
                  </span>
                  <span
                    className={`eyebrow shrink-0 rounded-full px-2.5 py-1 text-[0.5rem] ${
                      s.status === "published"
                        ? "bg-forest-100 text-forest-700"
                        : "bg-gold-100 text-gold-700"
                    }`}
                  >
                    {s.status === "published" ? "Publié" : s.status === "scheduled" ? "Programmé" : "Brouillon"}
                  </span>
                </Link>
              </li>
            ))}
            {!recent.length && (
              <li className="px-5 py-6 text-sm text-ink-500">
                Aucun prêche.{" "}
                <Link href="/admin/preches/nouveau" className="text-forest-700 underline">
                  Créer le premier
                </Link>
                .
              </li>
            )}
          </ul>
        </section>

        <div className="space-y-6">
          {/* à traiter */}
          <section className="rounded-sm border border-sand-200 bg-white">
            <div className="border-b border-sand-200 px-5 py-4">
              <h2 className="font-display text-xl font-semibold text-forest-800">À traiter</h2>
            </div>
            <ul className="divide-y divide-sand-200 text-sm">
              <li className="flex items-center justify-between px-5 py-3.5">
                <span className="text-ink-700">Messages non lus</span>
                <span className="flex items-center gap-3">
                  <span className="font-display text-lg text-forest-800">{unread.length}</span>
                  <Link href="/admin/messages" className="eyebrow text-[0.55rem] text-forest-700">
                    Ouvrir
                  </Link>
                </span>
              </li>
              <li className="flex items-center justify-between px-5 py-3.5">
                <span className="text-ink-700">Commentaires en attente</span>
                <span className="flex items-center gap-3">
                  <span className="font-display text-lg text-forest-800">{pendingComments.length}</span>
                  <Link href="/admin/commentaires" className="eyebrow text-[0.55rem] text-forest-700">
                    Ouvrir
                  </Link>
                </span>
              </li>
              <li className="flex items-center justify-between px-5 py-3.5">
                <span className="text-ink-700">Articles publiés</span>
                <span className="font-display text-lg text-forest-800">
                  {articles.filter((a) => a.status === "published").length}
                </span>
              </li>
            </ul>
          </section>

          {/* derniers articles */}
          <section className="rounded-sm border border-sand-200 bg-white">
            <div className="flex items-center justify-between border-b border-sand-200 px-5 py-4">
              <h2 className="font-display text-xl font-semibold text-forest-800">Derniers articles</h2>
              <Link href="/admin/contenus" className="eyebrow text-[0.58rem] text-forest-700 hover:text-gold-700">
                Tout voir →
              </Link>
            </div>
            <ul className="divide-y divide-sand-200">
              {articles.slice(0, 5).map((a) => (
                <li key={a.id}>
                  <Link
                    href={`/admin/contenus/${a.id}`}
                    className="block px-5 py-3.5 transition-colors hover:bg-sand-50"
                  >
                    <span className="block truncate text-sm font-medium text-ink-900">{a.title}</span>
                    <span className="block text-[0.72rem] text-ink-500">
                      {a.section} · {a.category || "Sans catégorie"} · {formatDate(a.publishedAt)}
                    </span>
                  </Link>
                </li>
              ))}
              {!articles.length && <li className="px-5 py-6 text-sm text-ink-500">Aucun article.</li>}
            </ul>
          </section>
        </div>
      </div>
    </Shell>
  );
}
