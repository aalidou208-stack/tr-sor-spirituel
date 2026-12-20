import Link from "next/link";

export function Pagination({
  page,
  pages,
  basePath,
  params = {},
}: {
  page: number;
  pages: number;
  basePath: string;
  params?: Record<string, string | undefined>;
}) {
  if (pages <= 1) return null;
  const hrefFor = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
    if (p > 1) sp.set("page", String(p));
    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };

  const numbers: number[] = [];
  const from = Math.max(1, page - 2);
  const to = Math.min(pages, page + 2);
  for (let i = from; i <= to; i++) numbers.push(i);

  return (
    <nav aria-label="Pagination" className="mt-12 flex items-center justify-center gap-2">
      {page > 1 ? (
        <Link
          href={hrefFor(page - 1)}
          className="eyebrow rounded-full border border-sand-300 px-4 py-2.5 text-[0.62rem] text-ink-700 transition-colors hover:border-forest-700 hover:text-forest-700"
        >
          Précédent
        </Link>
      ) : (
        <span className="eyebrow cursor-not-allowed rounded-full border border-sand-200 px-4 py-2.5 text-[0.62rem] text-ink-300">
          Précédent
        </span>
      )}

      {numbers.map((n) =>
        n === page ? (
          <span
            key={n}
            aria-current="page"
            className="eyebrow flex h-10 w-10 items-center justify-center rounded-full bg-forest-800 text-[0.65rem] text-gold-300"
          >
            {n}
          </span>
        ) : (
          <Link
            key={n}
            href={hrefFor(n)}
            className="eyebrow flex h-10 w-10 items-center justify-center rounded-full border border-sand-300 text-[0.65rem] text-ink-700 transition-colors hover:border-gold-600 hover:text-gold-700"
          >
            {n}
          </Link>
        )
      )}

      {page < pages ? (
        <Link
          href={hrefFor(page + 1)}
          className="eyebrow rounded-full border border-sand-300 px-4 py-2.5 text-[0.62rem] text-ink-700 transition-colors hover:border-forest-700 hover:text-forest-700"
        >
          Suivant
        </Link>
      ) : (
        <span className="eyebrow cursor-not-allowed rounded-full border border-sand-200 px-4 py-2.5 text-[0.62rem] text-ink-300">
          Suivant
        </span>
      )}
    </nav>
  );
}
