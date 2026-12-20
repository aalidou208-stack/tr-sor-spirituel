import Link from "next/link";

/**
 * Marque TRESORSPIRITUEL — arche (mihrab) inscrite dans un octogone,
 * filet or. Lisible jusqu'à 16px, monochrome-compatible.
 */
export function Mark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-label="TRESORSPIRITUEL"
      fill="none"
    >
      <path
        d="M20.5 3h23L61 20.5v23L43.5 61h-23L3 43.5v-23L20.5 3Z"
        stroke="currentColor"
        strokeWidth="2.4"
      />
      <path
        d="M32 14c5.4 0 9.4 4.1 9.4 9.6V50h-6.6V34.6c0-2.4-1.3-3.9-3.4-3.9s-3.4 1.5-3.4 3.9V50h-6.6V23.6C21.6 18.1 25.6 14 32 14Z"
        fill="currentColor"
        opacity="0.92"
      />
      <path d="M14 54h36" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" className="group flex items-center gap-3" aria-label="TRESORSPIRITUEL, accueil">
      <span className="text-gold-600 transition-transform duration-300 group-hover:-translate-y-0.5">
        <Mark className={compact ? "h-8 w-8" : "h-10 w-10"} />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display font-semibold tracking-tight text-forest-800 ${
            compact ? "text-xl" : "text-2xl"
          }`}
        >
          Tresor<span className="text-gold-700">spirituel</span>
        </span>
        {!compact && (
          <span className="eyebrow mt-1 text-[0.6rem] text-ink-500">
            Le savoir spirituel à la portée de tous
          </span>
        )}
      </span>
    </Link>
  );
}
