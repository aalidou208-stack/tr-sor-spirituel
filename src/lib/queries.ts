import {
  and,
  count,
  desc,
  eq,
  gte,
  ilike,
  inArray,
  lte,
  or,
  sql,
  type SQL,
} from "drizzle-orm";
import { db } from "@/db";
import {
  articles,
  bannerSlides,
  banners,
  comments,
  media,
  messages,
  preachers,
  sermons,
  settings,
} from "@/db/schema";

// « Programmé » devient visible à sa date (filtrée par publishedAt)
const VISIBLES = ["published", "scheduled"];

export const SERMONS_PER_PAGE = 9;
export const ARTICLES_PER_PAGE = 6;

/* ----------------------------- paramètres --------------------------- */

export async function getSettings(): Promise<Record<string, string>> {
  const rows = await db.select().from(settings);
  const out: Record<string, string> = {};
  for (const r of rows) if (r.value != null) out[r.key] = r.value;
  return out;
}

/* ----------------------------- bannières ---------------------------- */

export type BannerData = {
  key: string;
  title: string | null;
  subtitle: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  intervalMs: number;
  active: boolean;
  slides: Array<{ id: number; url: string; caption: string | null }>;
};

export async function getBanner(key: string): Promise<BannerData | null> {
  const [row] = await db.select().from(banners).where(eq(banners.key, key)).limit(1);
  if (!row) return null;
  const slides = await db
    .select()
    .from(bannerSlides)
    .where(eq(bannerSlides.bannerId, row.id))
    .orderBy(bannerSlides.sortOrder, bannerSlides.id);
  return {
    key: row.key,
    title: row.title,
    subtitle: row.subtitle,
    ctaLabel: row.ctaLabel,
    ctaHref: row.ctaHref,
    intervalMs: row.intervalMs,
    active: row.active,
    slides: slides.map((s) => ({ id: s.id, url: s.url, caption: s.caption })),
  };
}

/* --------------------------- prédicateurs --------------------------- */

export type PreacherWithCount = {
  id: number;
  slug: string;
  fullName: string;
  shortBio: string | null;
  biography: string | null;
  photoUrl: string | null;
  role: string | null;
  active: boolean;
  sermonCount: number;
};

export async function listPreachers(onlyActive = true): Promise<PreacherWithCount[]> {
  const rows = await db
    .select({
      id: preachers.id,
      slug: preachers.slug,
      fullName: preachers.fullName,
      shortBio: preachers.shortBio,
      biography: preachers.biography,
      photoUrl: preachers.photoUrl,
      role: preachers.role,
      active: preachers.active,
      sermonCount: count(sermons.id),
    })
    .from(preachers)
    .leftJoin(
      sermons,
      and(
        eq(sermons.preacherId, preachers.id),
        inArray(sermons.status, VISIBLES),
        lte(sermons.publishedAt, new Date())
      )
    )
    .where(onlyActive ? eq(preachers.active, true) : undefined)
    .groupBy(preachers.id)
    .orderBy(preachers.fullName);
  return rows.map((r) => ({ ...r, sermonCount: Number(r.sermonCount) || 0 }));
}

export async function getPreacher(slug: string) {
  const [row] = await db
    .select()
    .from(preachers)
    .where(eq(preachers.slug, slug))
    .limit(1);
  return row ?? null;
}

/* ------------------------------ prêches ----------------------------- */

export type SermonFilters = {
  q?: string;
  preacherId?: number;
  category?: string;
  type?: string;
  from?: string;
  to?: string;
  page?: number;
  perPage?: number;
};

export type SermonRow = {
  id: number;
  slug: string;
  title: string;
  summary: string | null;
  category: string | null;
  type: string;
  coverUrl: string | null;
  place: string | null;
  publishedAt: Date | null;
  views: number;
  videoUrl: string | null;
  audioUrl: string | null;
  preacherName: string | null;
  preacherSlug: string | null;
};

function sermonConditions(f: SermonFilters): SQL[] {
  const cond: SQL[] = [inArray(sermons.status, VISIBLES)];
  cond.push(lte(sermons.publishedAt, new Date()));
  if (f.preacherId) cond.push(eq(sermons.preacherId, f.preacherId));
  if (f.category) cond.push(eq(sermons.category, f.category));
  if (f.type) cond.push(eq(sermons.type, f.type));
  if (f.from) cond.push(gte(sermons.publishedAt, new Date(f.from)));
  if (f.to) {
    const d = new Date(f.to);
    d.setHours(23, 59, 59, 999);
    cond.push(lte(sermons.publishedAt, d));
  }
  if (f.q) {
    const like = `%${f.q}%`;
    cond.push(
      or(
        ilike(sermons.title, like),
        ilike(sermons.summary, like),
        ilike(sermons.category, like),
        ilike(preachers.fullName, like)
      )!
    );
  }
  return cond;
}

export async function listSermons(f: SermonFilters = {}) {
  const page = Math.max(1, f.page ?? 1);
  const where = and(...sermonConditions(f));
  const [totalRow] = await db
    .select({ total: count() })
    .from(sermons)
    .leftJoin(preachers, eq(preachers.id, sermons.preacherId))
    .where(where);
  const total = Number(totalRow?.total ?? 0);

  const rows = await db
    .select({
      id: sermons.id,
      slug: sermons.slug,
      title: sermons.title,
      summary: sermons.summary,
      category: sermons.category,
      type: sermons.type,
      coverUrl: sermons.coverUrl,
      place: sermons.place,
      publishedAt: sermons.publishedAt,
      views: sermons.views,
      videoUrl: sermons.videoUrl,
      audioUrl: sermons.audioUrl,
      preacherName: preachers.fullName,
      preacherSlug: preachers.slug,
    })
    .from(sermons)
    .leftJoin(preachers, eq(preachers.id, sermons.preacherId))
    .where(where)
    .orderBy(desc(sermons.publishedAt), desc(sermons.id))
    .limit(f.perPage ?? SERMONS_PER_PAGE)
    .offset((page - 1) * (f.perPage ?? SERMONS_PER_PAGE));

  const categories = await db
    .selectDistinct({ category: sermons.category })
    .from(sermons)
    .where(and(inArray(sermons.status, VISIBLES), lte(sermons.publishedAt, new Date())))
    .orderBy(sermons.category);

  return {
    items: rows as SermonRow[],
    total,
    page,
    pages: Math.max(1, Math.ceil(total / (f.perPage ?? SERMONS_PER_PAGE))),
    categories: categories.map((c) => c.category).filter(Boolean) as string[],
  };
}

export async function getSermon(slug: string) {
  const [row] = await db
    .select({
      id: sermons.id,
      slug: sermons.slug,
      title: sermons.title,
      summary: sermons.summary,
      body: sermons.body,
      category: sermons.category,
      type: sermons.type,
      coverUrl: sermons.coverUrl,
      place: sermons.place,
      publishedAt: sermons.publishedAt,
      views: sermons.views,
      videoUrl: sermons.videoUrl,
      audioUrl: sermons.audioUrl,
      status: sermons.status,
      preacherId: sermons.preacherId,
      preacherName: preachers.fullName,
      preacherSlug: preachers.slug,
      preacherPhoto: preachers.photoUrl,
      preacherBio: preachers.shortBio,
    })
    .from(sermons)
    .leftJoin(preachers, eq(preachers.id, sermons.preacherId))
    .where(eq(sermons.slug, slug))
    .limit(1);
  return row ?? null;
}

export async function relatedSermons(
  sermon: { id: number; preacherId: number | null; category: string | null },
  limit = 3
) {
  return db
    .select({
      id: sermons.id,
      slug: sermons.slug,
      title: sermons.title,
      summary: sermons.summary,
      category: sermons.category,
      type: sermons.type,
      coverUrl: sermons.coverUrl,
      place: sermons.place,
      publishedAt: sermons.publishedAt,
      views: sermons.views,
      videoUrl: sermons.videoUrl,
      audioUrl: sermons.audioUrl,
      preacherName: preachers.fullName,
      preacherSlug: preachers.slug,
    })
    .from(sermons)
    .leftJoin(preachers, eq(preachers.id, sermons.preacherId))
    .where(
      and(
        inArray(sermons.status, VISIBLES),
        lte(sermons.publishedAt, new Date()),
        or(eq(sermons.preacherId, sermon.preacherId ?? -1), eq(sermons.category, sermon.category ?? ""))
      )
    )
    .orderBy(desc(sermons.publishedAt))
    .limit(limit + 1)
    .then((rows) => rows.filter((r) => r.id !== sermon.id).slice(0, limit) as SermonRow[]);
}

/** Incrémentation atomique du compteur de vues. */
export async function incrementViews(id: number) {
  try {
    await db.execute(sql`UPDATE sermons SET views = views + 1 WHERE id = ${id}`);
  } catch {
    /* le compteur est secondaire : on ignore toute erreur */
  }
}

/* ----------------------------- articles ----------------------------- */

export type ArticleFilters = {
  section?: string;
  category?: string;
  q?: string;
  page?: number;
};

export async function listArticles(f: ArticleFilters = {}) {
  const page = Math.max(1, f.page ?? 1);
  const cond: SQL[] = [inArray(articles.status, VISIBLES), lte(articles.publishedAt, new Date())];
  if (f.section) cond.push(eq(articles.section, f.section));
  if (f.category) cond.push(eq(articles.category, f.category));
  if (f.q) {
    const like = `%${f.q}%`;
    cond.push(or(ilike(articles.title, like), ilike(articles.excerpt, like), ilike(articles.body, like))!);
  }
  const where = and(...cond);
  const [totalRow] = await db.select({ total: count() }).from(articles).where(where);
  const total = Number(totalRow?.total ?? 0);

  const rows = await db
    .select()
    .from(articles)
    .where(where)
    .orderBy(desc(articles.publishedAt), desc(articles.id))
    .limit(ARTICLES_PER_PAGE)
    .offset((page - 1) * ARTICLES_PER_PAGE);

  const cats = await db
    .selectDistinct({ category: articles.category })
    .from(articles)
    .where(and(f.section ? eq(articles.section, f.section) : undefined, inArray(articles.status, VISIBLES), lte(articles.publishedAt, new Date())))
    .orderBy(articles.category);

  return {
    items: rows,
    total,
    page,
    pages: Math.max(1, Math.ceil(total / ARTICLES_PER_PAGE)),
    categories: cats.map((c) => c.category).filter(Boolean) as string[],
  };
}

export async function getArticle(slug: string) {
  const [row] = await db.select().from(articles).where(eq(articles.slug, slug)).limit(1);
  return row ?? null;
}

export async function relatedArticles(section: string, excludeId: number, limit = 3) {
  return db
    .select()
    .from(articles)
    .where(
      and(
        eq(articles.section, section),
        inArray(articles.status, VISIBLES),
        lte(articles.publishedAt, new Date())
      )
    )
    .orderBy(desc(articles.publishedAt))
    .limit(limit + 1)
    .then((rows) => rows.filter((r) => r.id !== excludeId).slice(0, limit));
}

/* ------------------------------ galeries ---------------------------- */

export async function listGallery(section: string) {
  return db
    .select()
    .from(media)
    .where(and(eq(media.section, section), eq(media.kind, "image")))
    .orderBy(media.sortOrder, media.id);
}

/* ---------------------------- actualités ---------------------------- */

export async function latestPublications(limit = 8) {
  const [s, a] = await Promise.all([
    listSermons({ page: 1 }),
    listArticles({ page: 1 }),
  ]);
  const merged = [
    ...s.items.slice(0, limit).map((x) => ({
      kind: "sermon" as const,
      id: x.id,
      slug: x.slug,
      title: x.title,
      excerpt: x.summary,
      coverUrl: x.coverUrl,
      section: "preches",
      category: x.category,
      type: x.type,
      publishedAt: x.publishedAt,
      author: x.preacherName,
    })),
    ...a.items.slice(0, limit).map((x) => ({
      kind: "article" as const,
      id: x.id,
      slug: x.slug,
      title: x.title,
      excerpt: x.excerpt,
      coverUrl: x.coverUrl,
      section: x.section,
      category: x.category,
      type: "article",
      publishedAt: x.publishedAt,
      author: null as string | null,
    })),
  ];
  return merged
    .sort((x, y) => (y.publishedAt?.getTime() ?? 0) - (x.publishedAt?.getTime() ?? 0))
    .slice(0, limit);
}

/* ---------------------------- recherche ----------------------------- */

export async function globalSearch(q: string) {
  const like = `%${q}%`;
  const [sermonRows, articleRows, preacherRows] = await Promise.all([
    db
      .select({
        id: sermons.id,
        slug: sermons.slug,
        title: sermons.title,
        summary: sermons.summary,
        coverUrl: sermons.coverUrl,
        publishedAt: sermons.publishedAt,
        type: sermons.type,
        author: preachers.fullName,
      })
      .from(sermons)
      .leftJoin(preachers, eq(preachers.id, sermons.preacherId))
      .where(
        and(
          inArray(sermons.status, VISIBLES),
          lte(sermons.publishedAt, new Date()),
          or(ilike(sermons.title, like), ilike(sermons.summary, like), ilike(preachers.fullName, like))
        )
      )
      .orderBy(desc(sermons.publishedAt))
      .limit(20),
    db
      .select({
        id: articles.id,
        slug: articles.slug,
        title: articles.title,
        summary: articles.excerpt,
        coverUrl: articles.coverUrl,
        publishedAt: articles.publishedAt,
        type: articles.section,
        category: articles.category,
      })
      .from(articles)
      .where(
        and(
          inArray(articles.status, VISIBLES),
          lte(articles.publishedAt, new Date()),
          or(ilike(articles.title, like), ilike(articles.excerpt, like))
        )
      )
      .orderBy(desc(articles.publishedAt))
      .limit(20),
    db
      .select({
        id: preachers.id,
        slug: preachers.slug,
        title: preachers.fullName,
        summary: preachers.shortBio,
        coverUrl: preachers.photoUrl,
        publishedAt: preachers.createdAt,
      })
      .from(preachers)
      .where(and(eq(preachers.active, true), or(ilike(preachers.fullName, like), ilike(preachers.shortBio, like))))
      .limit(20),
  ]);

  const articleHref = (section: string) =>
    section === "histoire" ? "/histoire" : section === "mka" ? "/mka" : section === "ansar" ? "/ansarullah" : "/actualites";

  return {
    sermons: sermonRows.map((r) => ({ ...r, href: `/preches/${r.slug}` })),
    articles: articleRows.map((r) => ({ ...r, href: `${articleHref(r.type)}/${r.slug}` })),
    preachers: preacherRows.map((r) => ({
      ...r,
      type: "predicateur" as string,
      href: `/predicateurs/${r.slug}`,
    })),
    total: sermonRows.length + articleRows.length + preacherRows.length,
  };
}

/* ---------------------------- statistiques -------------------------- */

export async function getStats() {
  const [c1, c2, c3, c4, c5, c6] = await Promise.all([
    db.select({ n: count() }).from(sermons),
    db.select({ n: count() }).from(articles),
    db.select({ n: count() }).from(preachers),
    db.select({ n: count() }).from(messages),
    db.select({ n: count() }).from(comments).where(eq(comments.status, "pending")),
    db.select({ n: count() }).from(media),
  ]);
  return {
    sermons: Number(c1[0]?.n ?? 0),
    articles: Number(c2[0]?.n ?? 0),
    preachers: Number(c3[0]?.n ?? 0),
    messages: Number(c4[0]?.n ?? 0),
    pendingComments: Number(c5[0]?.n ?? 0),
    media: Number(c6[0]?.n ?? 0),
  };
}

/* ------------------------- listes administrateur --------------------- */

export async function adminSermons() {
  return db
    .select({
      id: sermons.id,
      slug: sermons.slug,
      title: sermons.title,
      type: sermons.type,
      category: sermons.category,
      status: sermons.status,
      publishedAt: sermons.publishedAt,
      preacherName: preachers.fullName,
    })
    .from(sermons)
    .leftJoin(preachers, eq(preachers.id, sermons.preacherId))
    .orderBy(desc(sermons.publishedAt), desc(sermons.id));
}

export async function adminArticles(section?: string) {
  return db
    .select({
      id: articles.id,
      slug: articles.slug,
      title: articles.title,
      section: articles.section,
      category: articles.category,
      status: articles.status,
      publishedAt: articles.publishedAt,
    })
    .from(articles)
    .where(section ? eq(articles.section, section) : undefined)
    .orderBy(desc(articles.publishedAt), desc(articles.id));
}

export async function adminMessages() {
  return db.select().from(messages).orderBy(desc(messages.createdAt)).limit(200);
}

export async function adminComments() {
  return db.select().from(comments).orderBy(desc(comments.createdAt)).limit(200);
}

export async function adminMedia(section?: string) {
  return db
    .select()
    .from(media)
    .where(section ? eq(media.section, section) : undefined)
    .orderBy(media.sortOrder, media.id);
}

export async function adminBanner(key: string) {
  return getBanner(key);
}

export async function allBanners() {
  const rows = await db.select().from(banners).orderBy(banners.sortOrder, banners.id);
  const slides = await db.select().from(bannerSlides).orderBy(bannerSlides.sortOrder, bannerSlides.id);
  return rows.map((b) => ({ ...b, slides: slides.filter((s) => s.bannerId === b.id) }));
}

export async function allAdmins() {
  const { admins } = await import("@/db/schema");
  return db
    .select({
      id: admins.id,
      email: admins.email,
      name: admins.name,
      role: admins.role,
      active: admins.active,
      lastLoginAt: admins.lastLoginAt,
    })
    .from(admins)
    .orderBy(admins.createdAt);
}

export async function adminPreachers() {
  return db
    .select({
      id: preachers.id,
      slug: preachers.slug,
      fullName: preachers.fullName,
      role: preachers.role,
      photoUrl: preachers.photoUrl,
      active: preachers.active,
      sermonCount: count(sermons.id),
    })
    .from(preachers)
    .leftJoin(sermons, eq(sermons.preacherId, preachers.id))
    .groupBy(preachers.id)
    .orderBy(preachers.fullName);
}

export { inArray };
