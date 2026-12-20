import Link from "next/link";
import { ArrowRight } from "lucide-react";

/** Titre de section numéroté — signature éditoriale du site. */
export function SectionHeading({
  index,
  eyebrow,
  title,
  description,
  href,
  linkLabel = "Tout voir",
  tone = "light",
}: {
  index?: string;
  eyebrow?: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  return (
    <div className="mb-8 flex flex-col gap-5 border-t pt-6 sm:flex-row sm:items-end sm:justify-between"
      style={{ borderColor: dark ? "rgba(231,206,122,.35)" : "var(--color-sand-300)" }}
    >
      <div className="max-w-2xl">
        <span
          className={`eyebrow flex items-center gap-3 ${dark ? "text-gold-300" : "text-gold-700"}`}
        >
          {index && <span className="font-display text-base font-semibold not-italic">{index}</span>}
          {eyebrow && (
            <>
              <span className={`h-px w-6 ${dark ? "bg-gold-300/70" : "bg-gold-600"}`} aria-hidden />
              {eyebrow}
            </>
          )}
        </span>
        <h2
          className={`mt-3 font-display text-3xl font-semibold leading-tight sm:text-[2.4rem] ${
            dark ? "text-white" : "text-forest-800"
          }`}
        >
          {title}
        </h2>
        {description && (
          <p className={`mt-3 text-[0.95rem] leading-relaxed ${dark ? "text-forest-100/80" : "text-ink-500"}`}>
            {description}
          </p>
        )}
      </div>
      {href && (
        <Link
          href={href}
          className={`eyebrow group inline-flex shrink-0 items-center gap-2 text-[0.65rem] transition-colors ${
            dark ? "text-gold-300 hover:text-white" : "text-forest-700 hover:text-gold-700"
          }`}
        >
          {linkLabel}
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden />
        </Link>
      )}
    </div>
  );
}
