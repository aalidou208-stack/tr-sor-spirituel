import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { loginAction } from "@/lib/actions";
import { Mark } from "@/components/site/Logo";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Connexion administration" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const sp = await searchParams;

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-forest-950 px-4 py-12">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/images/hero-home-2.jpg"
        alt=""
        aria-hidden
        className="absolute inset-0 h-full w-full object-cover opacity-25"
      />
      <span className="absolute inset-0 bg-gradient-to-br from-forest-950/95 via-forest-950/85 to-forest-900/80" />

      <div className="relative w-full max-w-md">
        <div className="mb-7 flex flex-col items-center text-center">
          <span className="text-gold-500">
            <Mark className="h-12 w-12" />
          </span>
          <h1 className="mt-4 font-display text-3xl font-semibold text-white">
            Espace administration
          </h1>
          <p className="mt-2 text-sm text-forest-100/75">
            Bibliothèque numérique TRESORSPIRITUEL
          </p>
        </div>

        <div className="rounded-sm border border-forest-700 bg-white/97 p-6 shadow-lift sm:p-8">
          {sp.error && (
            <p
              role="alert"
              className="mb-5 rounded-sm border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800"
            >
              {decodeURIComponent(sp.error)}
            </p>
          )}

          <form action={loginAction} className="space-y-5">
            <label className="block">
              <span className="eyebrow text-[0.58rem] text-ink-700">Adresse e-mail</span>
              <input
                type="email"
                name="email"
                required
                autoComplete="username"
                placeholder="admin@tresorspirituel.bf"
                className="mt-1.5 w-full rounded-sm border border-sand-300 bg-white px-3.5 py-3 text-sm focus:border-gold-600 focus:outline-none"
              />
            </label>
            <label className="block">
              <span className="eyebrow text-[0.58rem] text-ink-700">Mot de passe</span>
              <input
                type="password"
                name="password"
                required
                autoComplete="current-password"
                placeholder="••••••••••••"
                className="mt-1.5 w-full rounded-sm border border-sand-300 bg-white px-3.5 py-3 text-sm focus:border-gold-600 focus:outline-none"
              />
            </label>
            <button
              type="submit"
              className="eyebrow w-full rounded-full bg-forest-800 px-6 py-3.5 text-[0.62rem] text-gold-300 transition-colors hover:bg-forest-700"
            >
              Se connecter
            </button>
          </form>

          <p className="mt-5 flex items-start gap-2 border-t border-sand-200 pt-4 text-[0.72rem] leading-relaxed text-ink-500">
            <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" aria-hidden />
            Connexion protégée : mots de passe hachés, limitation des tentatives et session signée.
          </p>
        </div>

        <p className="mt-6 text-center text-[0.75rem] text-forest-100/70">
          <Link href="/" className="underline-offset-4 hover:text-gold-300 hover:underline">
            Retour au site
          </Link>
        </p>
      </div>
    </div>
  );
}
