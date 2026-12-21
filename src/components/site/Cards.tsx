"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, CalendarDays, Headphones, MapPin, Play, User } from "lucide-react";
import { formatDate } from "@/lib/format";
import { CardPlayer } from "@/components/site/CardPlayer";

/* ---------------------------------- reveal ------------------------------- */

export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------- sermon card ----------------------------- */

export type SermonCardData = {
  slug: string;
  title: string;
  summary?: string | null;
  coverUrl?: string | null;
  videoUrl?: string | null;
  audioUrl?: string | null;
  type: string;
  category?: string | null;
  place?: string | null;
  publishedAt?: string | Date | null;
  preacherName?: string | null;
  preacherSlug?: string | null;
};

export function SermonCard({ s, priority = false }: { s: SermonCardData; priority?: boolean }) {
  const isAudio = s.type === "audio";
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-sand-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-sand-300 hover:shadow-lift">
      <CardPlayer url={isAudio ? s.audioUrl : s.videoUrl} type={s.type} title={s.title}>
      <Link href={`/preches/${s.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-forest-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={s.coverUrl || "/images/hero-home-2.jpg"}
          alt={s.title}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-forest-950/70 via-transparent to-transparent" />
        <span
          className={`eyebrow absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.58rem] ${
            isAudio ? "bg-forest-900/90 text-gold-300" : "bg-gold-600 text-forest-950"
          }`}
        >
          {isAudio ? <Headphones className="h-3 w-3" /> : <Play className="h-3 w-3" />}
          {isAudio ? "Audio" : "Vidéo"}
        </span>
        {s.category && (
          <span className="eyebrow absolute bottom-3 left-3 text-[0.58rem] text-white/90">
            {s.category}
          </span>
        )}
      </Link>
      </CardPlayer>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-[1.4rem] font-semibold leading-snug text-forest-800">
          <Link href={`/preches/${s.slug}`} className="transition-colors hover:text-gold-700">
            {s.title}
          </Link>
        </h3>
        {s.summary && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-500">{s.summary}</p>
        )}

        <div className="mt-4 space-y-1.5 text-[0.78rem] text-ink-500">
          {s.preacherName && (
            <p className="flex items-center gap-2">
              <User className="h-3.5 w-3.5 text-gold-600" aria-hidden />
              {s.preacherSlug ? (
                <Link href={`/predicateurs/${s.preacherSlug}`} className="hover:text-forest-700 hover:underline">
                  {s.preacherName}
                </Link>
              ) : (
                s.preacherName
              )}
            </p>
          )}
          <p className="flex items-center gap-2">
            <CalendarDays className="h-3.5 w-3.5 text-gold-600" aria-hidden />
            <time dateTime={typeof s.publishedAt === "string" ? s.publishedAt : s.publishedAt?.toISOString()}>
              {formatDate(s.publishedAt)}
            </time>
            {s.place && (
              <>
                <MapPin className="ml-2 h-3.5 w-3.5 text-gold-600" aria-hidden />
                {s.place}
              </>
            )}
          </p>
        </div>

        <Link
          href={`/preches/${s.slug}`}
          className="eyebrow mt-5 inline-flex items-center gap-1.5 border-t border-sand-200 pt-4 text-[0.62rem] text-forest-700 transition-colors hover:text-gold-700"
        >
          Consulter
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>
    </article>
  );
}

/* ----------------------------- preacher card ----------------------------- */

export type PreacherCardData = {
  slug: string;
  fullName: string;
  shortBio?: string | null;
  photoUrl?: string | null;
  role?: string | null;
  sermonCount: number;
};

export function PreacherCard({ p }: { p: PreacherCardData }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-sand-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-gold-600/60 hover:shadow-lift">
      <Link href={`/predicateurs/${p.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-forest-800">
        {p.photoUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={p.photoUrl}
            alt={p.fullName}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          // emplacement photo à remplacer depuis l'administration
          <span className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[linear-gradient(140deg,#0b3b2e,#05201a)]">
            <span className="font-display text-5xl font-semibold text-gold-500/90">
              {p.fullName
                .split(/\s+/)
                .slice(0, 2)
                .map((w) => w[0])
                .join("")}
            </span>
            <span className="eyebrow text-[0.55rem] text-forest-100/60">Photo à renseigner</span>
          </span>
        )}
        <span className="absolute inset-0 bg-gradient-to-t from-forest-950/60 to-transparent" />
        <span className="eyebrow absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-[0.55rem] text-forest-800">
          {p.sermonCount} prêche{p.sermonCount > 1 ? "s" : ""}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-[1.35rem] font-semibold leading-snug text-forest-800">
          <Link href={`/predicateurs/${p.slug}`} className="transition-colors hover:text-gold-700">
            {p.fullName}
          </Link>
        </h3>
        {p.role && <p className="eyebrow mt-1.5 text-[0.58rem] text-gold-700">{p.role}</p>}
        {p.shortBio && (
          <p className="mt-3 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-500">{p.shortBio}</p>
        )}
        <Link
          href={`/predicateurs/${p.slug}`}
          className="eyebrow mt-5 inline-flex items-center gap-1.5 text-[0.62rem] text-forest-700 transition-colors hover:text-gold-700"
        >
          Voir ses prêches
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </article>
  );
}

/* ------------------------------ article card ----------------------------- */

export type ArticleCardData = {
  slug: string;
  title: string;
  excerpt?: string | null;
  coverUrl?: string | null;
  category?: string | null;
  publishedAt?: string | Date | null;
};

export function ArticleCard({ a, href }: { a: ArticleCardData; href: string }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-sm border border-sand-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-sand-300 hover:shadow-lift">
      <Link href={`${href}/${a.slug}`} className="relative block aspect-[16/9] overflow-hidden bg-forest-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={a.coverUrl || "/images/article-history.jpg"}
          alt={a.title}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-forest-950/65 to-transparent" />
        {a.category && (
          <span className="eyebrow absolute bottom-3 left-3 text-[0.56rem] text-gold-300">{a.category}</span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-[1.35rem] font-semibold leading-snug text-forest-800">
          <Link href={`${href}/${a.slug}`} className="transition-colors hover:text-gold-700">
            {a.title}
          </Link>
        </h3>
        {a.excerpt && (
          <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-ink-500">{a.excerpt}</p>
        )}
        <div className="mt-4 flex items-center justify-between border-t border-sand-200 pt-3">
          <time className="text-[0.75rem] text-ink-500" dateTime={typeof a.publishedAt === "string" ? a.publishedAt : a.publishedAt?.toISOString()}>
            {formatDate(a.publishedAt)}
          </time>
          <ArrowUpRight className="h-4 w-4 text-gold-600 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>
    </article>
  );
}
