import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, User } from "lucide-react";
import { Pagination } from "@/components/site/Pagination";
import { Reveal, SermonCard, type SermonCardData } from "@/components/site/Cards";
import { SectionHeading } from "@/components/site/SectionHeading";
import { getPreacher, listSermons } from "@/lib/queries";

export const dynamic = "force-dynamic";

async function load(slug: string) {
  const preacher = await getPreacher(slug);
  if (!preacher || !preacher.active) return null;
  return preacher;
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const preacher = await load(slug);
  if (!preacher) return { title: "Prédicateur introuvable" };
  return {
    title: preacher.fullName,
    description: preacher.shortBio || `Prêches de ${preacher.fullName}.`,
    openGraph: { title: preacher.fullName, description: preacher.shortBio || undefined },
  };
}

export default async function PreacherPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const preacher = await load(slug);
  if (!preacher) notFound();

  const [sermons] = await Promise.all([
    listSermons({ preacherId: preacher.id, q: sp.q, page: Number(sp.page || 1) }),
  ]);

  return (
    <div>
      {/* profil */}
      <header className="bg-forest-900">
        <div className="mx-auto grid max-w-[1400px] gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[300px_1fr] lg:py-14">
          <div className="relative aspect-[4/5] w-full max-w-[300px] overflow-hidden rounded-sm border border-forest-700 bg-forest-800">
            {preacher.photoUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={preacher.photoUrl}
                alt={preacher.fullName}
                className="h-full w-full object-cover object-top"
                loading="eager"
              />
            ) : (
              <span className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[linear-gradient(140deg,#0b3b2e,#05201a)]">
                <span className="font-display text-6xl font-semibold text-gold-500/90">
                  {preacher.fullName
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((w) => w[0])
                    .join("")}
                </span>
                <span className="eyebrow text-[0.55rem] text-forest-100/60">Photo à renseigner</span>
              </span>
            )}
            <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-950/90 to-transparent p-4">
              <span className="eyebrow text-[0.58rem] text-gold-300">
                {sermons.total} prêche{sermons.total > 1 ? "s" : ""}
              </span>
            </span>
          </div>

          <div className="self-center">
            <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-2 text-[0.72rem] text-forest-100/75">
              <Link href="/" className="hover:text-gold-300">
                Accueil
              </Link>
              <span aria-hidden>/</span>
              <Link href="/predicateurs" className="hover:text-gold-300">
                Prédicateurs
              </Link>
              <span aria-hidden>/</span>
              <span className="text-gold-300">{preacher.fullName}</span>
            </nav>

            <span className="eyebrow mt-6 inline-flex items-center gap-2 text-[0.6rem] text-gold-300">
              <User className="h-3.5 w-3.5" aria-hidden />
              {preacher.role || "Prédicateur"}
            </span>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-tight text-white sm:text-5xl">
              {preacher.fullName}
            </h1>

            {preacher.biography && (
              <div className="prose-ts mt-5 max-w-2xl text-[0.97rem] [&_p]:text-forest-100/85">
                {preacher.biography.split(/\n{2,}/).filter(Boolean).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ses prêches */}
      <section className="mx-auto max-w-[1400px] px-4 pt-12 sm:px-6">
        <SectionHeading
          index={String(sermons.total).padStart(2, "0")}
          eyebrow="Ses enseignements"
          title="Tous les prêches"
          description="Recherche et filtre au sein des publications de ce prédicateur."
        />

        <form method="get" action={`/predicateurs/${preacher.slug}`} className="mb-8 flex max-w-md items-center gap-2">
          <label htmlFor="q" className="sr-only">
            Rechercher parmi ses prêches
          </label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={sp.q || ""}
            placeholder="Titre ou thème…"
            className="flex-1 rounded-full border border-sand-300 bg-white px-4 py-2.5 text-sm focus:border-gold-600 focus:outline-none"
          />
          <button
            type="submit"
            className="eyebrow rounded-full bg-forest-800 px-5 py-3 text-[0.6rem] text-gold-300 transition-colors hover:bg-forest-700"
          >
            Filtrer
          </button>
        </form>

        {sermons.items.length ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {sermons.items.map((s, i) => (
              <Reveal key={s.id} delay={(i % 3) * 0.06}>
                <SermonCard s={s as unknown as SermonCardData} />
              </Reveal>
            ))}
          </div>
        ) : (
          <div className="rounded-sm border border-dashed border-sand-300 bg-sand-100 px-6 py-14 text-center">
            <BookOpen className="mx-auto h-6 w-6 text-gold-600" aria-hidden />
            <p className="mt-3 font-display text-2xl text-forest-800">Aucun prêche publié</p>
            <p className="mt-2 text-sm text-ink-500">
              Les enseignements de ce prédicateur seront publiés prochainement.
            </p>
            <Link
              href="/preches"
              className="eyebrow mt-6 inline-block rounded-full border border-forest-700 px-6 py-3 text-[0.6rem] text-forest-700 hover:bg-forest-800 hover:text-gold-300"
            >
              Voir tous les prêches
            </Link>
          </div>
        )}

        <Pagination page={sermons.page} pages={sermons.pages} basePath={`/predicateurs/${preacher.slug}`} params={{ q: sp.q }} />
      </section>
    </div>
  );
}
