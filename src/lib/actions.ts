"use server";

import { revalidatePath } from "next/cache";
import { redirect, unstable_rethrow } from "next/navigation";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import {
  admins,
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
import {
  clearSessionCookie,
  clientIp,
  isFormFlooded,
  getCurrentAdmin,
  isLoginBlocked,
  isSuperAdmin,
  recordLoginAttempt,
  setSessionCookie,
} from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";
import { slugify } from "@/lib/seed";

function fail(list: string, error: string): never {
  redirect(`${list}?error=${encodeURIComponent(error)}`);
}

function ok(list: string, note = "1"): never {
  redirect(`${list}?saved=${note}`);
}

function str(v: FormDataEntryValue | null): string {
  return typeof v === "string" ? v.trim() : "";
}

function dateOrNull(v: FormDataEntryValue | null): Date | null {
  const s = str(v);
  if (!s) return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

async function uniqueSlug(table: "sermons" | "articles" | "preachers", base: string, id = 0) {
  let slug = slugify(base) || "sans-titre";
  for (let i = 2; i < 50; i++) {
    const existing =
      table === "sermons"
        ? await db.select({ id: sermons.id }).from(sermons).where(eq(sermons.slug, slug)).limit(1)
        : table === "articles"
          ? await db.select({ id: articles.id }).from(articles).where(eq(articles.slug, slug)).limit(1)
          : await db.select({ id: preachers.id }).from(preachers).where(eq(preachers.slug, slug)).limit(1);
    if (!existing.length || existing[0].id === id) return slug;
    slug = `${slugify(base)}-${i}`;
  }
  return `${slug}-${Date.now()}`;
}

function revalidateAll() {
  revalidatePath("/");
  revalidatePath("/preches");
  revalidatePath("/histoire");
  revalidatePath("/mka");
  revalidatePath("/ansarullah");
  revalidatePath("/actualites");
  revalidatePath("/recherche");
}

/* ============================ AUTHENTIFICATION ======================= */

export async function loginAction(formData: FormData): Promise<void> {
  const email = str(formData.get("email")).toLowerCase();
  const password = str(formData.get("password"));
  if (!email || !password) fail("/admin/login", "Adresse e-mail et mot de passe requis.");

  const ip = await clientIp();
  if (await isLoginBlocked(email, ip)) {
    fail("/admin/login", "Trop de tentatives. Réessayez dans quelques minutes.");
  }

  const [admin] = await db
    .select()
    .from(admins)
    .where(eq(admins.email, email))
    .limit(1);

  const valid = Boolean(admin && admin.active && verifyPassword(password, admin.passwordHash));
  await recordLoginAttempt(email, ip, valid);
  if (!valid || !admin) fail("/admin/login", "Identifiants incorrects.");

  await db
    .update(admins)
    .set({ lastLoginAt: new Date() })
    .where(eq(admins.id, admin.id));
  await setSessionCookie(admin.id, admin.passwordHash);
  revalidatePath("/admin");
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/admin/login");
}

/* ============================== PRÉDICATEURS ========================= */

export async function savePreacherAction(formData: FormData): Promise<void> {
  if (!(await getCurrentAdmin())) redirect("/admin/login");
  const id = Number(str(formData.get("id")) || 0);
  const fullName = str(formData.get("fullName"));
  if (!fullName) fail("/admin/predicateurs", "Le nom complet est obligatoire.");
  try {
    const slug = await uniqueSlug(
      "preachers",
      str(formData.get("slug")) || fullName,
      id
    );
    const values = {
      fullName,
      slug,
      role: str(formData.get("role")) || null,
      shortBio: str(formData.get("shortBio")) || null,
      biography: str(formData.get("biography")) || null,
      photoUrl: str(formData.get("photoUrl")) || null,
      active: formData.get("active") === "on",
    };
    if (id) await db.update(preachers).set(values).where(eq(preachers.id, id));
    else await db.insert(preachers).values(values);
  } catch (e) {
    unstable_rethrow(e);
    fail("/admin/predicateurs", `Enregistrement impossible : ${(e as Error).message}`);
  }
  revalidateAll();
  ok("/admin/predicateurs");
}

export async function deletePreacherAction(formData: FormData): Promise<void> {
  if (!(await getCurrentAdmin())) redirect("/admin/login");
  const id = Number(str(formData.get("id")));
  if (!id) fail("/admin/predicateurs", "Identifiant invalide.");
  try {
    await db.update(sermons).set({ preacherId: null }).where(eq(sermons.preacherId, id));
    await db.delete(preachers).where(eq(preachers.id, id));
  } catch (e) {
    unstable_rethrow(e);
    fail("/admin/predicateurs", `Suppression impossible : ${(e as Error).message}`);
  }
  revalidateAll();
  ok("/admin/predicateurs", "supprime");
}

/* ================================= PRÊCHES =========================== */

export async function saveSermonAction(formData: FormData): Promise<void> {
  if (!(await getCurrentAdmin())) redirect("/admin/login");
  const id = Number(str(formData.get("id")) || 0);
  const title = str(formData.get("title"));
  if (!title) fail("/admin/preches", "Le titre est obligatoire.");
  try {
    const slug = id
      ? str(formData.get("slug")) || (await uniqueSlug("sermons", title, id))
      : await uniqueSlug("sermons", title);
    const preacherId = Number(str(formData.get("preacherId")) || 0) || null;
    const values = {
      title,
      slug,
      summary: str(formData.get("summary")) || null,
      body: str(formData.get("body")) || null,
      preacherId,
      category: str(formData.get("category")) || null,
      type: str(formData.get("type")) === "audio" ? "audio" : "video",
      videoUrl: str(formData.get("videoUrl")) || null,
      audioUrl: str(formData.get("audioUrl")) || null,
      coverUrl: str(formData.get("coverUrl")) || null,
      place: str(formData.get("place")) || null,
      status: ["published", "draft", "scheduled"].includes(str(formData.get("status")))
        ? str(formData.get("status"))
        : "published",
      publishedAt: dateOrNull(formData.get("publishedAt")) ?? new Date(),
    };
    if (id) await db.update(sermons).set(values).where(eq(sermons.id, id));
    else await db.insert(sermons).values(values);
  } catch (e) {
    unstable_rethrow(e);
    fail("/admin/preches", `Enregistrement impossible : ${(e as Error).message}`);
  }
  revalidateAll();
  ok("/admin/preches");
}

export async function deleteSermonAction(formData: FormData): Promise<void> {
  if (!(await getCurrentAdmin())) redirect("/admin/login");
  const id = Number(str(formData.get("id")));
  if (!id) fail("/admin/preches", "Identifiant invalide.");
  try {
    await db
      .delete(comments)
      .where(and(eq(comments.targetType, "sermon"), eq(comments.targetId, id)));
    await db.delete(sermons).where(eq(sermons.id, id));
  } catch (e) {
    unstable_rethrow(e);
    fail("/admin/preches", `Suppression impossible : ${(e as Error).message}`);
  }
  revalidateAll();
  ok("/admin/preches", "supprime");
}

/* ================================ ARTICLES =========================== */

export async function saveArticleAction(formData: FormData): Promise<void> {
  if (!(await getCurrentAdmin())) redirect("/admin/login");
  const id = Number(str(formData.get("id")) || 0);
  const title = str(formData.get("title"));
  const section = str(formData.get("section"));
  if (!title) fail("/admin/contenus", "Le titre est obligatoire.");
  if (!["histoire", "mka", "ansar", "actualites"].includes(section)) {
    fail("/admin/contenus", "Section invalide.");
  }
  try {
    const slug = id
      ? str(formData.get("slug")) || (await uniqueSlug("articles", title, id))
      : await uniqueSlug("articles", title);
    const values = {
      title,
      slug,
      section,
      category: str(formData.get("category")) || null,
      excerpt: str(formData.get("excerpt")) || null,
      body: str(formData.get("body")) || null,
      coverUrl: str(formData.get("coverUrl")) || null,
      status: ["published", "draft", "scheduled"].includes(str(formData.get("status")))
        ? str(formData.get("status"))
        : "published",
      publishedAt: dateOrNull(formData.get("publishedAt")) ?? new Date(),
    };
    if (id) await db.update(articles).set(values).where(eq(articles.id, id));
    else await db.insert(articles).values(values);
  } catch (e) {
    unstable_rethrow(e);
    fail("/admin/contenus", `Enregistrement impossible : ${(e as Error).message}`);
  }
  revalidateAll();
  ok("/admin/contenus");
}

export async function deleteArticleAction(formData: FormData): Promise<void> {
  if (!(await getCurrentAdmin())) redirect("/admin/login");
  const id = Number(str(formData.get("id")));
  if (!id) fail("/admin/contenus", "Identifiant invalide.");
  try {
    await db.delete(media).where(eq(media.articleId, id));
    await db.delete(articles).where(eq(articles.id, id));
  } catch (e) {
    unstable_rethrow(e);
    fail("/admin/contenus", `Suppression impossible : ${(e as Error).message}`);
  }
  revalidateAll();
  ok("/admin/contenus", "supprime");
}

/* =============================== BANNIÈRES =========================== */

export async function saveBannerAction(formData: FormData): Promise<void> {
  if (!(await getCurrentAdmin())) redirect("/admin/login");
  const key = str(formData.get("key"));
  if (!["home", "histoire", "mka", "ansar"].includes(key)) {
    fail("/admin/bannieres", "Bannière inconnue.");
  }
  try {
    await db
      .update(banners)
      .set({
        title: str(formData.get("title")) || null,
        subtitle: str(formData.get("subtitle")) || null,
        ctaLabel: str(formData.get("ctaLabel")) || null,
        ctaHref: str(formData.get("ctaHref")) || null,
        active: formData.get("active") === "on",
        intervalMs: Math.min(30000, Math.max(2000, Number(str(formData.get("intervalMs")) || 5000))),
      })
      .where(eq(banners.key, key));
  } catch (e) {
    unstable_rethrow(e);
    fail("/admin/bannieres", `Enregistrement impossible : ${(e as Error).message}`);
  }
  revalidateAll();
  ok("/admin/bannieres");
}

export async function addBannerSlideAction(formData: FormData): Promise<void> {
  if (!(await getCurrentAdmin())) redirect("/admin/login");
  const key = str(formData.get("key"));
  const url = str(formData.get("url"));
  if (!url) fail("/admin/bannieres", "Chemin ou URL de l'image obligatoire.");
  try {
    const [banner] = await db.select().from(banners).where(eq(banners.key, key)).limit(1);
    if (!banner) fail("/admin/bannieres", "Bannière inconnue.");
    const last = await db
      .select({ n: bannerSlides.sortOrder })
      .from(bannerSlides)
      .where(eq(bannerSlides.bannerId, banner.id))
      .orderBy(desc(bannerSlides.sortOrder))
      .limit(1);
    await db.insert(bannerSlides).values({
      bannerId: banner.id,
      url,
      caption: str(formData.get("caption")) || null,
      sortOrder: (last[0]?.n ?? -1) + 1,
    });
  } catch (e) {
    unstable_rethrow(e);
    fail("/admin/bannieres", `Ajout impossible : ${(e as Error).message}`);
  }
  revalidateAll();
  ok("/admin/bannieres", "image-ajoutee");
}

export async function deleteBannerSlideAction(formData: FormData): Promise<void> {
  if (!(await getCurrentAdmin())) redirect("/admin/login");
  const id = Number(str(formData.get("id")));
  try {
    await db.delete(bannerSlides).where(eq(bannerSlides.id, id));
  } catch (e) {
    unstable_rethrow(e);
    fail("/admin/bannieres", `Suppression impossible : ${(e as Error).message}`);
  }
  revalidateAll();
  ok("/admin/bannieres", "image-supprimee");
}

export async function moveBannerSlideAction(formData: FormData): Promise<void> {
  if (!(await getCurrentAdmin())) redirect("/admin/login");
  const id = Number(str(formData.get("id")));
  const dir = str(formData.get("dir")) === "up" ? -1 : 1;
  try {
    const [slide] = await db.select().from(bannerSlides).where(eq(bannerSlides.id, id)).limit(1);
    if (!slide) fail("/admin/bannieres", "Image introuvable.");
    const siblings = await db
      .select()
      .from(bannerSlides)
      .where(eq(bannerSlides.bannerId, slide.bannerId))
      .orderBy(bannerSlides.sortOrder, bannerSlides.id);
    const idx = siblings.findIndex((s) => s.id === id);
    const swap = siblings[idx + dir];
    if (!swap) ok("/admin/bannieres", "borne");
    await db
      .update(bannerSlides)
      .set({ sortOrder: swap.sortOrder })
      .where(eq(bannerSlides.id, slide.id));
    await db
      .update(bannerSlides)
      .set({ sortOrder: slide.sortOrder })
      .where(eq(bannerSlides.id, swap.id));
  } catch (e) {
    unstable_rethrow(e);
    fail("/admin/bannieres", `Déplacement impossible : ${(e as Error).message}`);
  }
  revalidateAll();
  ok("/admin/bannieres", "deplace");
}

/* ================================ MÉDIAS ============================= */

export async function addMediaAction(formData: FormData): Promise<void> {
  if (!(await getCurrentAdmin())) redirect("/admin/login");
  const url = str(formData.get("url"));
  const section = str(formData.get("section"));
  if (!url) fail("/admin/medias", "Chemin ou URL du fichier obligatoire.");
  if (!["histoire", "mka", "ansar", "actualites", "predicateur"].includes(section)) {
    fail("/admin/medias", "Section invalide.");
  }
  try {
    const kind = str(formData.get("kind")) === "pdf" ? "pdf" : str(formData.get("kind")) === "video" ? "video" : "image";
    const last = await db
      .select({ n: media.sortOrder })
      .from(media)
      .orderBy(desc(media.sortOrder))
      .limit(1);
    await db.insert(media).values({
      section,
      kind,
      url,
      caption: str(formData.get("caption")) || null,
      sortOrder: (last[0]?.n ?? -1) + 1,
    });
  } catch (e) {
    unstable_rethrow(e);
    fail("/admin/medias", `Ajout impossible : ${(e as Error).message}`);
  }
  revalidateAll();
  ok("/admin/medias", "ajoute");
}

export async function deleteMediaAction(formData: FormData): Promise<void> {
  if (!(await getCurrentAdmin())) redirect("/admin/login");
  const id = Number(str(formData.get("id")));
  try {
    await db.delete(media).where(eq(media.id, id));
  } catch (e) {
    unstable_rethrow(e);
    fail("/admin/medias", `Suppression impossible : ${(e as Error).message}`);
  }
  revalidateAll();
  ok("/admin/medias", "supprime");
}

export async function moveMediaAction(formData: FormData): Promise<void> {
  if (!(await getCurrentAdmin())) redirect("/admin/login");
  const id = Number(str(formData.get("id")));
  const dir = str(formData.get("dir")) === "up" ? -1 : 1;
  try {
    const [item] = await db.select().from(media).where(eq(media.id, id)).limit(1);
    if (!item) fail("/admin/medias", "Élément introuvable.");
    const siblings = await db
      .select()
      .from(media)
      .where(eq(media.section, item.section!))
      .orderBy(media.sortOrder, media.id);
    const idx = siblings.findIndex((m) => m.id === id);
    const swap = siblings[idx + dir];
    if (!swap) ok("/admin/medias", "borne");
    await db.update(media).set({ sortOrder: swap.sortOrder }).where(eq(media.id, item.id));
    await db.update(media).set({ sortOrder: item.sortOrder }).where(eq(media.id, swap.id));
  } catch (e) {
    unstable_rethrow(e);
    fail("/admin/medias", `Déplacement impossible : ${(e as Error).message}`);
  }
  revalidateAll();
  ok("/admin/medias", "deplace");
}

/* =============================== CONTACT ============================= */

export async function submitContactAction(formData: FormData): Promise<void> {
  const name = str(formData.get("name"));
  const email = str(formData.get("email"));
  const body = str(formData.get("body"));
  // champ piège : seul un robot le remplit
  if (str(formData.get("website"))) redirect("/contact?sent=1");
  if (!name || !email || !body) fail("/contact", "Nom, e-mail et message sont obligatoires.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail("/contact", "Adresse e-mail invalide.");
  if (body.length < 10) fail("/contact", "Votre message est trop court.");
  if (await isFormFlooded("contact", 5)) {
    fail("/contact", "Trop d'envois. Réessayez dans quelques minutes.");
  }
  try {
    await db.insert(messages).values({
      name: name.slice(0, 160),
      email: email.slice(0, 190),
      phone: str(formData.get("phone")).slice(0, 60) || null,
      subject: str(formData.get("subject")).slice(0, 300) || null,
      body: body.slice(0, 5000),
    });
  } catch (e) {
    unstable_rethrow(e);
    fail("/contact", `Envoi impossible : ${(e as Error).message}`);
  }
  revalidatePath("/contact");
  redirect("/contact?sent=1");
}

/* ============================== COMMENTAIRES ========================= */

export async function submitCommentAction(formData: FormData): Promise<void> {
  const targetType = str(formData.get("targetType")) === "article" ? "article" : "sermon";
  const targetId = Number(str(formData.get("targetId")) || 0);
  const author = str(formData.get("author"));
  const content = str(formData.get("content"));
  const retour = str(formData.get("back"));
  // uniquement une page du site, jamais une adresse externe
  const back = /^\/[a-z0-9\-_/]*$/i.test(retour) && !retour.startsWith("//") ? retour : "/";
  if (str(formData.get("website"))) redirect(`${back}?comment=1`);
  if (!targetId) fail(back, "Publication introuvable.");
  if (!author || !content) fail(back, "Nom et commentaire obligatoires.");
  const flag = await db.select().from(settings).where(eq(settings.key, "comments_enabled"));
  if (flag[0]?.value !== "1") fail(back, "Les commentaires sont désactivés.");
  if (await isFormFlooded("commentaire", 10)) {
    fail(back, "Trop d'envois. Réessayez dans quelques minutes.");
  }
  try {
    await db.insert(comments).values({
      targetType,
      targetId,
      author: author.slice(0, 160),
      content: content.slice(0, 2000),
      status: "pending",
    });
  } catch (e) {
    unstable_rethrow(e);
    fail(back, `Envoi impossible : ${(e as Error).message}`);
  }
  revalidatePath(back);
  redirect(`${back}?comment=1`);
}

/* ============================ MODÉRATION ============================= */

export async function moderateCommentAction(formData: FormData): Promise<void> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  const id = Number(str(formData.get("id")));
  const action = str(formData.get("action"));
  try {
    if (action === "delete") await db.delete(comments).where(eq(comments.id, id));
    else
      await db
        .update(comments)
        .set({ status: action === "approve" ? "approved" : "pending" })
        .where(eq(comments.id, id));
  } catch (e) {
    unstable_rethrow(e);
    fail("/admin/commentaires", `Opération impossible : ${(e as Error).message}`);
  }
  revalidateAll();
  ok("/admin/commentaires", action);
}

export async function toggleMessageAction(formData: FormData): Promise<void> {
  if (!(await getCurrentAdmin())) redirect("/admin/login");
  const id = Number(str(formData.get("id")));
  const action = str(formData.get("action"));
  try {
    if (action === "delete") await db.delete(messages).where(eq(messages.id, id));
    else {
      const [m] = await db.select().from(messages).where(eq(messages.id, id)).limit(1);
      if (m) await db.update(messages).set({ read: !m.read }).where(eq(messages.id, id));
    }
  } catch (e) {
    unstable_rethrow(e);
    fail("/admin/messages", `Opération impossible : ${(e as Error).message}`);
  }
  revalidatePath("/admin/messages");
  ok("/admin/messages", action);
}

/* ============================== PARAMÈTRES =========================== */

export async function saveSettingsAction(formData: FormData): Promise<void> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  if (!isSuperAdmin(admin)) fail("/admin/parametres", "Réservé au superadministrateur.");
  const keys = [
    "site_name",
    "site_tagline",
    "contact_email",
    "contact_phone",
    "contact_address",
    "facebook_url",
    "youtube_url",
    "instagram_url",
    "whatsapp_url",
    "footer_note",
    "comments_enabled",
  ];
  try {
    for (const key of keys) {
      const value = key === "comments_enabled" ? (formData.get(key) === "on" ? "1" : "0") : str(formData.get(key));
      await db
        .insert(settings)
        .values({ key, value })
        .onConflictDoUpdate({ target: settings.key, set: { value } });
    }
  } catch (e) {
    unstable_rethrow(e);
    fail("/admin/parametres", `Enregistrement impossible : ${(e as Error).message}`);
  }
  revalidateAll();
  revalidatePath("/contact");
  ok("/admin/parametres");
}

export async function createAdminAction(formData: FormData): Promise<void> {
  const current = await getCurrentAdmin();
  if (!current || !isSuperAdmin(current)) fail("/admin/parametres", "Réservé au superadministrateur.");
  const name = str(formData.get("name"));
  const email = str(formData.get("email")).toLowerCase();
  const password = str(formData.get("password"));
  if (!name || !email) fail("/admin/parametres", "Nom et adresse e-mail obligatoires.");
  if (password.length < 10) fail("/admin/parametres", "Le mot de passe doit contenir au moins 10 caractères.");
  const existing = await db.select().from(admins).where(eq(admins.email, email)).limit(1);
  if (existing.length) fail("/admin/parametres", "Cette adresse e-mail existe déjà.");
  try {
    await db.insert(admins).values({
      name,
      email,
      passwordHash: hashPassword(password),
      role: str(formData.get("role")) === "superadmin" ? "superadmin" : "editor",
      active: true,
    });
  } catch (e) {
    unstable_rethrow(e);
    fail("/admin/parametres", `Création impossible : ${(e as Error).message}`);
  }
  revalidatePath("/admin/parametres");
  ok("/admin/parametres", "admin-cree");
}

export async function deleteAdminAction(formData: FormData): Promise<void> {
  const current = await getCurrentAdmin();
  if (!current || !isSuperAdmin(current)) fail("/admin/parametres", "Réservé au superadministrateur.");
  const id = Number(str(formData.get("id")));
  if (id === current.id) fail("/admin/parametres", "Vous ne pouvez pas supprimer votre propre compte.");
  try {
    await db.delete(admins).where(eq(admins.id, id));
  } catch (e) {
    unstable_rethrow(e);
    fail("/admin/parametres", `Suppression impossible : ${(e as Error).message}`);
  }
  revalidatePath("/admin/parametres");
  ok("/admin/parametres", "admin-supprime");
}

export async function changePasswordAction(formData: FormData): Promise<void> {
  const current = await getCurrentAdmin();
  if (!current) redirect("/admin/login");
  const currentPassword = str(formData.get("currentPassword"));
  const next = str(formData.get("newPassword"));
  if (!verifyPassword(currentPassword, current.passwordHash)) {
    fail("/admin/parametres", "Mot de passe actuel incorrect.");
  }
  if (next.length < 10) fail("/admin/parametres", "Le nouveau mot de passe doit contenir au moins 10 caractères.");
  try {
    const passwordHash = hashPassword(next);
    await db.update(admins).set({ passwordHash }).where(eq(admins.id, current.id));
    // les autres sessions sont fermées, celle-ci est renouvelée
    await setSessionCookie(current.id, passwordHash);
  } catch (e) {
    unstable_rethrow(e);
    fail("/admin/parametres", `Mise à jour impossible : ${(e as Error).message}`);
  }
  ok("/admin/parametres", "mdp-change");
}


