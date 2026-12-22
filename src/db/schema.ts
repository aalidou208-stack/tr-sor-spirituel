import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";

/**
 * TRESORSPIRITUEL — structure de la base de données.
 * Toutes les tables sont consommées par le tableau de bord administrateur.
 */

/* ------------------------------------------------------------------ */
/* Administrateurs                                                     */
/* ------------------------------------------------------------------ */
export const admins = pgTable(
  "admins",
  {
    id: serial("id").primaryKey(),
    email: varchar("email", { length: 190 }).notNull().unique(),
    name: varchar("name", { length: 120 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    /** superadmin : accès total · editor : contenus uniquement */
    role: varchar("role", { length: 32 }).notNull().default("editor"),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    lastLoginAt: timestamp("last_login_at"),
  },
  (t) => [uniqueIndex("admins_email_idx").on(t.email)]
);

/* ------------------------------------------------------------------ */
/* Paramètres généraux du site (clé / valeur)                          */
/* ------------------------------------------------------------------ */
export const settings = pgTable("settings", {
  key: varchar("key", { length: 120 }).primaryKey(),
  value: text("value"),
});

/* ------------------------------------------------------------------ */
/* Prédicateurs                                                         */
/* ------------------------------------------------------------------ */
export const preachers = pgTable(
  "preachers",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 160 }).notNull(),
    fullName: varchar("full_name", { length: 160 }).notNull(),
    shortBio: text("short_bio"),
    biography: text("biography"),
    photoUrl: varchar("photo_url", { length: 500 }),
    role: varchar("role", { length: 160 }),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("preachers_slug_idx").on(t.slug)]
);

/* ------------------------------------------------------------------ */
/* Prêches / enseignements                                              */
/* ------------------------------------------------------------------ */
export const sermons = pgTable(
  "sermons",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 200 }).notNull(),
    title: varchar("title", { length: 300 }).notNull(),
    summary: text("summary"),
    body: text("body"),
    preacherId: integer("preacher_id"),
    category: varchar("category", { length: 120 }),
    /** video | audio */
    type: varchar("type", { length: 16 }).notNull().default("video"),
    videoUrl: varchar("video_url", { length: 500 }),
    audioUrl: varchar("audio_url", { length: 500 }),
    coverUrl: varchar("cover_url", { length: 500 }),
    place: varchar("place", { length: 200 }),
    status: varchar("status", { length: 16 }).notNull().default("published"),
    publishedAt: timestamp("published_at"),
    views: integer("views").notNull().default(0),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("sermons_slug_idx").on(t.slug)]
);

/* ------------------------------------------------------------------ */
/* Articles (Histoire · MKA BF · Ansarullah BF · Actualités)            */
/* ------------------------------------------------------------------ */
export const articles = pgTable(
  "articles",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 200 }).notNull(),
    title: varchar("title", { length: 300 }).notNull(),
    excerpt: text("excerpt"),
    body: text("body"),
    /** histoire | mka | ansar | actualites */
    section: varchar("section", { length: 32 }).notNull(),
    category: varchar("category", { length: 160 }),
    coverUrl: varchar("cover_url", { length: 500 }),
    status: varchar("status", { length: 16 }).notNull().default("published"),
    publishedAt: timestamp("published_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("articles_slug_idx").on(t.slug)]
);

/* ------------------------------------------------------------------ */
/* Médias : photographies, vidéos, documents PDF (galerie & pièces)     */
/* ------------------------------------------------------------------ */
export const media = pgTable("media", {
  id: serial("id").primaryKey(),
  /** histoire | mka | ansar | actualites | predicateur */
  section: varchar("section", { length: 32 }),
  articleId: integer("article_id"),
  kind: varchar("kind", { length: 16 }).notNull().default("image"),
  url: varchar("url", { length: 500 }).notNull(),
  caption: varchar("caption", { length: 300 }),
  sortOrder: integer("sort_order").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/* ------------------------------------------------------------------ */
/* Bannières indépendantes par section                                  */
/* ------------------------------------------------------------------ */
export const banners = pgTable(
  "banners",
  {
    id: serial("id").primaryKey(),
    key: varchar("key", { length: 40 }).notNull(),
    title: varchar("title", { length: 300 }),
    subtitle: text("subtitle"),
    ctaLabel: varchar("cta_label", { length: 120 }),
    ctaHref: varchar("cta_href", { length: 300 }),
    active: boolean("active").notNull().default(true),
    intervalMs: integer("interval_ms").notNull().default(5000),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [uniqueIndex("banners_key_idx").on(t.key)]
);

export const bannerSlides = pgTable("banner_slides", {
  id: serial("id").primaryKey(),
  bannerId: integer("banner_id").notNull(),
  url: varchar("url", { length: 500 }).notNull(),
  caption: varchar("caption", { length: 300 }),
  sortOrder: integer("sort_order").notNull().default(0),
});

/* ------------------------------------------------------------------ */
/* Messages de contact                                                  */
/* ------------------------------------------------------------------ */
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  email: varchar("email", { length: 190 }).notNull(),
  phone: varchar("phone", { length: 60 }),
  subject: varchar("subject", { length: 300 }),
  body: text("body").notNull(),
  read: boolean("read").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/* ------------------------------------------------------------------ */
/* Commentaires (optionnels, modérés)                                   */
/* ------------------------------------------------------------------ */
export const comments = pgTable("comments", {
  id: serial("id").primaryKey(),
  targetType: varchar("target_type", { length: 20 }).notNull(),
  targetId: integer("target_id").notNull(),
  author: varchar("author", { length: 160 }).notNull(),
  content: text("content").notNull(),
  status: varchar("status", { length: 16 }).notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/* ------------------------------------------------------------------ */
/* Journal de connexion (sécurité)                                      */
/* ------------------------------------------------------------------ */
export const loginAttempts = pgTable("login_attempts", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 190 }),
  ip: varchar("ip", { length: 64 }),
  success: boolean("success").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type Admin = typeof admins.$inferSelect;
export type Preacher = typeof preachers.$inferSelect;
export type Sermon = typeof sermons.$inferSelect;
export type Article = typeof articles.$inferSelect;
export type Media = typeof media.$inferSelect;
export type Banner = typeof banners.$inferSelect;
export type BannerSlide = typeof bannerSlides.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type Comment = typeof comments.$inferSelect;

/* ------------------------------------------------------------------ */
/* Comptes Google Drive connectes (stockage des fichiers)               */
/* ------------------------------------------------------------------ */
export const driveAccounts = pgTable("drive_accounts", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 190 }).notNull().unique(),
  refreshToken: text("refresh_token").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

/* Recensement (registre confidentiel) */
export const recensement = pgTable("recensement", {
  id: serial("id").primaryKey(),
  lastName: varchar("last_name", { length: 120 }).notNull(),
  firstName: varchar("first_name", { length: 160 }).notNull(),
  birthDate: varchar("birth_date", { length: 10 }).notNull(),
  sex: varchar("sex", { length: 1 }).notNull(),
  country: varchar("country", { length: 100 }).notNull(),
  region: varchar("region", { length: 160 }).notNull(),
  jamaat: varchar("jamaat", { length: 160 }).notNull(),
  whatsapp: varchar("whatsapp", { length: 30 }).notNull(),
  missionary: varchar("missionary", { length: 200 }),
  story: text("story"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});
