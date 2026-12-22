import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Mail, MapPin, Phone } from "lucide-react";
import { submitContactAction } from "@/lib/actions";
import { getSettings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contactez l'équipe de TRESORSPIRITUEL : formulaire, adresse e-mail, téléphone et réseaux sociaux.",
};

const fieldCls =
  "mt-1.5 w-full rounded-sm border border-sand-300 bg-white px-3.5 py-3 text-sm text-ink-900 placeholder:text-ink-300 focus:border-gold-600 focus:outline-none";

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; error?: string }>;
}) {
  const sp = await searchParams;
  const settings = await getSettings();

  const socials = [
    { href: settings.facebook_url, label: "Facebook" },
    { href: settings.youtube_url, label: "YouTube" },
    { href: settings.instagram_url, label: "Instagram" },
    { href: settings.whatsapp_url, label: "WhatsApp" },
  ].filter((s) => s.href);

  return (
    <div>
      <header className="relative isolate overflow-hidden bg-forest-950">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/hero-home-3.jpg"
          alt=""
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <span className="absolute inset-0 bg-gradient-to-r from-forest-950/95 via-forest-950/80 to-forest-950/50" />
        <div className="relative mx-auto max-w-none px-4 py-16 sm:px-6 lg:py-24">
          <span className="eyebrow flex items-center gap-3 text-gold-300">
            <span className="h-px w-8 bg-gold-600" aria-hidden />
            Nous écrire
          </span>
          <h1 className="mt-4 max-w-2xl font-display text-4xl font-semibold leading-tight text-white sm:text-6xl">
            Contact
          </h1>
          <p className="mt-4 max-w-xl text-[0.97rem] leading-relaxed text-forest-100/85">
            Une question sur un enseignement, une proposition de publication ou un document à
            transmettre à l'équipe ? Écrivez-nous.
          </p>
        </div>
      </header>

      <div className="mx-auto grid max-w-none gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.2fr_1fr] lg:py-16">
        {/* formulaire */}
        <section aria-label="Formulaire de contact">
          {sp.sent && (
            <p
              role="status"
              className="mb-6 flex items-start gap-3 rounded-sm border border-forest-700 bg-forest-100 px-4 py-4 text-sm text-forest-800"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-700" aria-hidden />
              Votre message a bien été envoyé. L'administration vous répondra dès que possible.
            </p>
          )}
          {sp.error && (
            <p
              role="alert"
              className="mb-6 rounded-sm border border-red-300 bg-red-50 px-4 py-4 text-sm text-red-800"
            >
              {decodeURIComponent(sp.error)}
            </p>
          )}

          <form action={submitContactAction} className="rounded-sm border border-sand-200 bg-white p-6">
            <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block">
                <span className="eyebrow text-[0.58rem] text-ink-700">Nom complet *</span>
                <input name="name" required maxLength={160} placeholder="Votre nom" className={fieldCls} />
              </label>
              <label className="block">
                <span className="eyebrow text-[0.58rem] text-ink-700">Adresse e-mail *</span>
                <input
                  name="email"
                  type="email"
                  required
                  maxLength={190}
                  placeholder="vous@exemple.com"
                  className={fieldCls}
                />
              </label>
              <label className="block">
                <span className="eyebrow text-[0.58rem] text-ink-700">Téléphone</span>
                <input name="phone" type="tel" maxLength={60} placeholder="+226 …" className={fieldCls} />
              </label>
              <label className="block">
                <span className="eyebrow text-[0.58rem] text-ink-700">Sujet</span>
                <input name="subject" maxLength={300} placeholder="Objet de votre message" className={fieldCls} />
              </label>
              <label className="block sm:col-span-2">
                <span className="eyebrow text-[0.58rem] text-ink-700">Message *</span>
                <textarea
                  name="body"
                  required
                  rows={6}
                  maxLength={5000}
                  placeholder="Votre message…"
                  className={fieldCls}
                />
              </label>
            </div>
            <p className="mt-3 text-[0.72rem] leading-relaxed text-ink-500">
              Les informations transmises servent uniquement à répondre à votre demande et ne sont
              jamais communiquées à des tiers.
            </p>
            <button
              type="submit"
              className="eyebrow mt-5 rounded-full bg-forest-800 px-7 py-3.5 text-[0.62rem] text-gold-300 transition-colors hover:bg-forest-700"
            >
              Envoyer le message
            </button>
          </form>
        </section>

        {/* coordonnées */}
        <aside className="space-y-5">
          <div className="rounded-sm border border-sand-200 bg-sand-100 p-6">
            <h2 className="eyebrow text-[0.6rem] text-gold-700">Coordonnées</h2>
            <ul className="mt-5 space-y-4 text-sm">
              {settings.contact_email && (
                <li className="flex items-start gap-3">
                  <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden />
                  <span>
                    <span className="eyebrow block text-[0.55rem] text-ink-500">E-mail</span>
                    <a href={`mailto:${settings.contact_email}`} className="text-forest-800 hover:text-gold-700">
                      {settings.contact_email}
                    </a>
                  </span>
                </li>
              )}
              {settings.contact_phone && (
                <li className="flex items-start gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden />
                  <span>
                    <span className="eyebrow block text-[0.55rem] text-ink-500">Téléphone</span>
                    <a
                      href={`tel:${settings.contact_phone.replace(/\s/g, "")}`}
                      className="text-forest-800 hover:text-gold-700"
                    >
                      {settings.contact_phone}
                    </a>
                  </span>
                </li>
              )}
              {settings.contact_address && (
                <li className="flex items-start gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden />
                  <span>
                    <span className="eyebrow block text-[0.55rem] text-ink-500">Adresse</span>
                    <span className="text-forest-800">{settings.contact_address}</span>
                  </span>
                </li>
              )}
              {!settings.contact_email && !settings.contact_phone && (
                <li className="text-ink-500">
                  Les coordonnées sont renseignées depuis le tableau de bord.
                </li>
              )}
            </ul>
          </div>

          <div className="rounded-sm border border-sand-200 bg-white p-6">
            <h2 className="eyebrow text-[0.6rem] text-gold-700">Réseaux sociaux</h2>
            {socials.length ? (
              <ul className="mt-4 flex flex-wrap gap-2">
                {socials.map((s) => (
                  <li key={s.label}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="eyebrow inline-block rounded-full border border-sand-300 px-4 py-2 text-[0.6rem] text-forest-700 transition-colors hover:border-gold-600 hover:text-gold-700"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-ink-500">
                Aucun lien de réseau social n'est encore configuré (paramètres du site).
              </p>
            )}
          </div>

          <div className="rounded-sm border border-sand-200 bg-forest-900 p-6 text-forest-100">
            <h2 className="eyebrow text-[0.6rem] text-gold-300">Contribuer</h2>
            <p className="mt-3 text-sm leading-relaxed text-forest-100/80">
              Vous disposez de photographies, de documents ou d'enregistrements à publier ? Signalez-le
              nous en indiquant la rubrique concernée.
            </p>
            <Link
              href="/histoire"
              className="eyebrow mt-4 inline-block text-[0.6rem] text-gold-300 hover:text-white"
            >
              Découvrir les rubriques →
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
