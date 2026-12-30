"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  FileText,
  GalleryHorizontal,
  Gauge,
  HardDrive,
  Image as ImageIcon,
  Inbox,
  MessageSquare,
  Mic,
  Settings,
  Users,
} from "lucide-react";

const ITEMS = [
  { href: "/admin", label: "Tableau de bord", icon: Gauge, exact: true },
  { href: "/admin/predicateurs", label: "Prédicateurs", icon: Users },
  { href: "/admin/preches", label: "Prêches", icon: Mic },
  { href: "/admin/contenus", label: "Articles & actualités", icon: BookOpen },
  { href: "/admin/bannieres", label: "Bannières", icon: ImageIcon },
  { href: "/admin/medias", label: "Médias & galeries", icon: GalleryHorizontal },
  { href: "/admin/messages", label: "Messages", icon: Inbox },
  { href: "/admin/commentaires", label: "Commentaires", icon: MessageSquare },
  { href: "/admin/ahmadis", label: "Recensement des Ahmadis", icon: Users },
  { href: "/admin/stockage", label: "Stockage Drive", icon: HardDrive },
  { href: "/admin/parametres", label: "Paramètres", icon: Settings },
];

export function AdminNav({ horizontal = false }: { horizontal?: boolean }) {
  const pathname = usePathname();

  const isActive = (item: (typeof ITEMS)[number]) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href);

  if (horizontal) {
    return (
      <nav
        aria-label="Navigation administration"
        className="flex gap-1 overflow-x-auto border-b border-forest-800 bg-forest-900 px-3 py-2 lg:hidden"
      >
        {ITEMS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`eyebrow whitespace-nowrap rounded-full px-3 py-2 text-[0.58rem] transition-colors ${
              isActive(item)
                ? "bg-gold-600 text-forest-950"
                : "text-forest-100/75 hover:bg-forest-800 hover:text-gold-300"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    );
  }

  return (
    <nav aria-label="Navigation administration" className="hidden flex-col gap-1 lg:flex">
      {ITEMS.map((item) => {
        const Icon = item.icon;
        const active = isActive(item);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`group relative flex items-center gap-3 rounded-sm px-3 py-2.5 text-sm transition-colors ${
              active
                ? "bg-forest-800 text-white"
                : "text-forest-100/70 hover:bg-forest-800/60 hover:text-white"
            }`}
          >
            <span
              className={`absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 transition-all ${
                active ? "bg-gold-600" : "bg-transparent group-hover:bg-gold-600/50"
              }`}
              aria-hidden
            />
            <Icon className={`h-4 w-4 ${active ? "text-gold-300" : "text-forest-100/55"}`} aria-hidden />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export const ADMIN_NAV_ITEMS = ITEMS;
export { FileText };
