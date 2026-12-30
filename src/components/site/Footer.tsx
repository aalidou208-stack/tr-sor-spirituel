import Link from "next/link";
import { Download, Mail, MapPin, Phone } from "lucide-react";
import { Mark } from "@/components/site/Logo";

const COLS = [
  {
    title: "Bibliothèque",
    links: [
      { href: "/preches", label: "Prêches" },
      { href: "/predicateurs", label: "Prédicateurs" },
      { href: "/recherche", label: "Recherche" },
      { href: "/actualites", label: "Actualités" },
    ],
  },
  {
    title: "Sections",
    links: [
      { href: "/histoire", label: "Histoire" },
      { href: "/mka", label: "MKA Burkina Faso" },
      { href: "/ansarullah", label: "Ansarullah Burkina Faso" },
    ],
  },
];

export function Footer({ settings }: { settings: Record<string, string> }) {
  const year = new Date().getFullYear();
  const socials = [
    { href: settings.facebook_url, label: "Facebook" },
    { href: settings.youtube_url, label: "YouTube" },
    { href: settings.instagram_url, label: "Instagram" },
    { href: settings.whatsapp_url, label: "WhatsApp" },
  ].filter((s) => s.href);

  return (
    <footer className="mt-20 bg-forest-900 text-forest-100">
      <div className="h-px w-full rule-gold opacity-70" />
      <div className="mx-auto grid max-w-none gap-12 px-4 py-14 sm:px-6 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <div className="flex items-center gap-3 text-gold-500">
            <Mark className="h-9 w-9" />
            <span className="font-display text-2xl font-semibold text-white">
              Tresor<span className="text-gold-500">spirituel</span>
            </span>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-forest-100/75">
            {settings.footer_note ||
              "Bibliothèque numérique des enseignements spirituels et de l'histoire de la communauté Ahmadiyya."}
          </p>
          <a
            href="/TRESOR-SPIRITUEL.apk"
            download="TRESOR-SPIRITUEL.apk"
            className="mt-5 inline-flex items-center gap-2 rounded-full border border-gold-500/50 bg-forest-800 px-4 py-2 text-xs font-semibold text-gold-300 transition-colors hover:border-gold-300 hover:bg-gold-600 hover:text-white"
          >
            <Download className="h-3.5 w-3.5" aria-hidden />
            Télécharger l&apos;app Android (APK)
          </a>
        </div>

        {COLS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h3 className="eyebrow mb-4 text-gold-500">{col.title}</h3>
            <ul className="space-y-2.5 text-sm">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-forest-100/80 transition-colors hover:text-gold-300">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div>
          <h3 className="eyebrow mb-4 text-gold-500">Contact</h3>
          <ul className="space-y-3 text-sm text-forest-100/80">
            {settings.contact_email && (
              <li className="flex gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" aria-hidden />
                <a href={`mailto:${settings.contact_email}`} className="hover:text-gold-300">
                  {settings.contact_email}
                </a>
              </li>
            )}
            {settings.contact_phone && (
              <li className="flex gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" aria-hidden />
                <a href={`tel:${settings.contact_phone.replace(/\s/g, "")}`} className="hover:text-gold-300">
                  {settings.contact_phone}
                </a>
              </li>
            )}
            {settings.contact_address && (
              <li className="flex gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-500" aria-hidden />
                <span>{settings.contact_address}</span>
              </li>
            )}
          </ul>
          {socials.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer nofollow"
                    className="eyebrow rounded-full border border-forest-700 px-3 py-1.5 text-[0.6rem] text-forest-100/80 transition-colors hover:border-gold-600 hover:text-gold-300"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="border-t border-forest-800">
        <div className="mx-auto flex max-w-none flex-col gap-2 px-4 py-5 text-[0.72rem] text-forest-100/60 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {year} TRESORSPIRITUEL — {settings.site_tagline || "Le savoir spirituel à la portée de tous"}</p>
          <Link href="/admin" className="transition-colors hover:text-gold-300">
            Espace administration
          </Link>
        </div>
      </div>
    </footer>
  );
}
