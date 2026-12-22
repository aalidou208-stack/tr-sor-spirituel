import { createHmac, timingSafeEqual } from "crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { and, desc, eq, gte } from "drizzle-orm";
import { db } from "@/db";
import { admins, loginAttempts } from "@/db/schema";
import type { Admin } from "@/db/schema";

const COOKIE_NAME = "ts_admin";
const MAX_AGE = 60 * 60 * 10; // 10 heures

const secret = () =>
  process.env.SESSION_SECRET || "tresorspirituel-secret-a-changer-en-production";

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url");
}

// La signature dépend du mot de passe : le changer ferme toutes les sessions.
export function createSessionToken(adminId: number, passwordHash: string): string {
  const expires = Math.floor(Date.now() / 1000) + MAX_AGE;
  const payload = `${adminId}.${expires}`;
  return `${payload}.${sign(`${payload}.${passwordHash}`)}`;
}

function validSignature(token: string, passwordHash: string): boolean {
  const [id, expires, sig] = token.split(".");
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(`${id}.${expires}.${passwordHash}`));
  return a.length === b.length && timingSafeEqual(a, b);
}

export function readSessionToken(token: string | undefined): number | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [id, expires] = parts;
  if (Number(expires) * 1000 < Date.now()) return null;
  const numeric = Number(id);
  return Number.isFinite(numeric) ? numeric : null;
}

export async function setSessionCookie(adminId: number, passwordHash: string) {
  const store = await cookies();
  store.set(COOKIE_NAME, createSessionToken(adminId, passwordHash), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

/** Administrateur connecté ou null. */
export async function getCurrentAdmin(): Promise<Admin | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  const id = readSessionToken(token);
  if (!token || !id) return null;
  const [row] = await db
    .select()
    .from(admins)
    .where(and(eq(admins.id, id), eq(admins.active, true)))
    .limit(1);
  return row && validSignature(token, row.passwordHash) ? row : null;
}

export async function requireAdmin(): Promise<Admin> {
  const admin = await getCurrentAdmin();
  if (!admin) throw new Error("NON_AUTHENTIFIE");
  return admin;
}

/** Garde de page : redirige vers la connexion si aucune session valide. */
export async function requireAdminPage(): Promise<Admin> {
  const admin = await getCurrentAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

export function isSuperAdmin(admin: Admin | null): boolean {
  return admin?.role === "superadmin";
}

/* ------------------------- limitation des tentatives ---------------- */

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 6; // par adresse IP
const MAX_ATTEMPTS_TOTAL = 50; // toutes adresses IP confondues

export async function clientIp(): Promise<string> {
  const h = await headers();
  const ip = h.get("x-real-ip") || h.get("x-forwarded-for")?.split(",")[0] || "inconnue";
  return ip.trim().slice(0, 64);
}

export async function isLoginBlocked(email: string, ip: string): Promise<boolean> {
  const since = new Date(Date.now() - WINDOW_MS);
  const rows = await db
    .select()
    .from(loginAttempts)
    .where(
      and(
        eq(loginAttempts.email, email),
        eq(loginAttempts.success, false),
        gte(loginAttempts.createdAt, since)
      )
    );
  return (
    rows.filter((r) => r.ip === ip).length >= MAX_ATTEMPTS ||
    rows.length >= MAX_ATTEMPTS_TOTAL
  );
}

/** Limite les formulaires publics : "max" envois par IP sur 15 minutes. */
export async function isFormFlooded(form: string, max: number): Promise<boolean> {
  const ip = await clientIp();
  const key = `form:${form}`;
  const since = new Date(Date.now() - WINDOW_MS);
  const rows = await db
    .select({ id: loginAttempts.id })
    .from(loginAttempts)
    .where(
      and(
        eq(loginAttempts.email, key),
        eq(loginAttempts.ip, ip),
        gte(loginAttempts.createdAt, since)
      )
    );
  if (rows.length >= max) return true;
  await db.insert(loginAttempts).values({ email: key, ip, success: true });
  return false;
}

export async function recordLoginAttempt(
  email: string,
  ip: string,
  success: boolean
) {
  await db.insert(loginAttempts).values({ email, ip, success });
  if (success) {
    // conserve seulement les 200 dernières lignes
    const old = await db
      .select({ id: loginAttempts.id })
      .from(loginAttempts)
      .orderBy(desc(loginAttempts.id))
      .offset(200);
    if (old.length) {
      await db.delete(loginAttempts).where(eq(loginAttempts.id, old[0].id));
    }
  }
}
