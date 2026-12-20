"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";

export type BannerSlide = { id: number; url: string; caption: string | null };

export type BannerDataLike = {
  key: string;
  title: string | null;
  subtitle: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  intervalMs: number;
  active: boolean;
  slides: BannerSlide[];
};

const DEFAULT_SLIDES: BannerSlide[] = [
  { id: 1, url: "/images/hero-home-1.jpg", caption: null },
  { id: 2, url: "/images/hero-home-2.jpg", caption: null },
  { id: 3, url: "/images/hero-home-3.jpg", caption: null },
];

export function Banner({
  data,
  eyebrow,
  fallbackSlides = DEFAULT_SLIDES,
}: {
  data: BannerDataLike | null;
  eyebrow: string;
  fallbackSlides?: BannerSlide[];
}) {
  const reduce = useReducedMotion();
  const slides = data && data.active && data.slides.length ? data.slides : fallbackSlides;
  const interval = data?.intervalMs || 5000;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const go = useCallback(
    (next: number) => setIndex((next + slides.length) % slides.length),
    [slides.length]
  );

  useEffect(() => {
    if (slides.length < 2 || paused || reduce) return;
    timer.current = setTimeout(() => go(index + 1), interval);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [index, interval, paused, reduce, go, slides.length]);

  const title = data?.title || "Le savoir spirituel à la portée de tous";
  const subtitle = data?.subtitle || "";
  const ctaLabel = data?.ctaLabel || "Découvrir";
  const ctaHref = data?.ctaHref || "/";
  const isInternal = ctaHref.startsWith("/");

  return (
    <section
      className="grain relative isolate overflow-hidden bg-forest-950"
      aria-roledescription="carrousel"
      aria-label={eyebrow}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative h-[68vh] min-h-[460px] w-full sm:h-[74vh] lg:h-[80vh]">
        {/* images */}
        {slides.map((slide, i) => (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-[1200ms] ease-out ${
              i === index ? "opacity-100" : "opacity-0"
            }`}
            aria-hidden={i !== index}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slide.url}
              alt={slide.caption || title}
              loading={i === 0 ? "eager" : "lazy"}
              decoding="async"
              className="h-full w-full object-cover object-center"
            />
          </div>
        ))}

        {/* voiles de lisibilité */}
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950/92 via-forest-950/60 to-forest-950/25" />
        <div className="absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-forest-950/85 to-transparent" />

        {/* texte */}
        <div className="absolute inset-0">
          <div className="mx-auto flex h-full max-w-[1400px] flex-col justify-end px-4 pb-16 sm:px-6 sm:pb-20 lg:justify-center lg:pb-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={title}
                initial={reduce ? false : { opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduce ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-3xl"
              >
                <span className="eyebrow inline-flex items-center gap-3 text-gold-300">
                  <span className="h-px w-8 bg-gold-600" aria-hidden />
                  {eyebrow}
                </span>
                <h1 className="mt-5 font-display text-[2.5rem] font-semibold leading-[1.05] text-white sm:text-6xl lg:text-[4.25rem]">
                  {title}
                </h1>
                {subtitle && (
                  <p className="mt-5 max-w-xl text-[0.98rem] leading-relaxed text-forest-100/85 sm:text-lg">
                    {subtitle}
                  </p>
                )}
                <div className="mt-8 flex flex-wrap items-center gap-3">
                  {isInternal ? (
                    <Link
                      href={ctaHref}
                      className="eyebrow inline-flex items-center gap-2 rounded-full bg-gold-600 px-6 py-3.5 text-[0.65rem] text-forest-950 transition-colors hover:bg-gold-500"
                    >
                      {ctaLabel}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </Link>
                  ) : (
                    <a
                      href={ctaHref}
                      className="eyebrow inline-flex items-center gap-2 rounded-full bg-gold-600 px-6 py-3.5 text-[0.65rem] text-forest-950 transition-colors hover:bg-gold-500"
                    >
                      {ctaLabel}
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </a>
                  )}
                  <Link
                    href="/histoire"
                    className="eyebrow inline-flex items-center gap-2 rounded-full border border-white/35 px-6 py-3.5 text-[0.65rem] text-white transition-colors hover:border-gold-500 hover:text-gold-300"
                  >
                    Explorer la bibliothèque
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* flèches */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(index - 1)}
              aria-label="Image précédente"
              className="absolute left-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-forest-950/40 text-white backdrop-blur transition-all hover:border-gold-600 hover:text-gold-300 sm:flex lg:left-6"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              aria-label="Image suivante"
              className="absolute right-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 bg-forest-950/40 text-white backdrop-blur transition-all hover:border-gold-600 hover:text-gold-300 sm:flex lg:right-6"
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </>
        )}

        {/* indicateurs */}
        {slides.length > 1 && (
          <div className="absolute bottom-5 right-4 flex items-center gap-3 sm:right-6 lg:bottom-8">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Afficher l'image ${i + 1}`}
                aria-current={i === index}
                className="group flex items-center gap-2"
              >
                <span
                  className={`block h-0.5 transition-all duration-500 ${
                    i === index ? "w-10 bg-gold-600" : "w-5 bg-white/40 group-hover:bg-white/80"
                  }`}
                />
                <span
                  className={`eyebrow text-[0.6rem] transition-colors ${
                    i === index ? "text-gold-300" : "text-white/50"
                  }`}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
