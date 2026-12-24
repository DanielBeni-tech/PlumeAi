import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { query } from "./db";
import { ApiError } from "./http";

export const SESSION_COOKIE = "plume_session";
const SESSION_DAYS = 30;

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  language: "fr" | "en";
  defaultOutputMode: "table" | "pages";
  createdAt: string;
};

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

/** Politique minimale : 8 caractères, au moins une lettre et un chiffre. */
export function validatePassword(password: unknown): string {
  if (typeof password !== "string" || password.length < 8 || password.length > 200) {
    throw new ApiError(400, "invalid_input", "Le mot de passe doit contenir au moins 8 caractères.");
  }
  if (!/[A-Za-zÀ-ÿ]/.test(password) || !/[0-9]/.test(password)) {
    throw new ApiError(400, "invalid_input", "Le mot de passe doit contenir au moins une lettre et un chiffre.");
  }
  return password;
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [scheme, salt, hash] = stored.split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "hex");
  const actual = scryptSync(password, salt, expected.length);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

type ProfileRow = {
  id: string;
  email: string;
  name: string;
  language: "fr" | "en";
  default_output_mode: "table" | "pages";
  created_at: Date;
};

export function toSessionUser(row: ProfileRow): SessionUser {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    language: row.language,
    defaultOutputMode: row.default_output_mode,
    createdAt: row.created_at.toISOString(),
  };
}

export async function createSession(userId: string): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 3600 * 1000);
  await query("insert into sessions (token_hash, user_id, expires_at) values ($1, $2, $3)", [
    hashToken(token),
    userId,
    expiresAt,
  ]);
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await query("delete from sessions where token_hash = $1", [hashToken(token)]);
  jar.delete(SESSION_COOKIE);
}

/** Ferme les autres sessions du compte sans déconnecter la session courante. */
export async function revokeOtherSessions(userId: string): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await query("delete from sessions where user_id = $1 and token_hash <> $2", [userId, hashToken(token)]);
  } else {
    await query("delete from sessions where user_id = $1", [userId]);
  }
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const rows = await query<ProfileRow>(
    `select p.id, p.email, p.name, p.language, p.default_output_mode, p.created_at
       from sessions s join profiles p on p.id = s.user_id
      where s.token_hash = $1 and s.expires_at > now()`,
    [hashToken(token)],
  );
  return rows[0] ? toSessionUser(rows[0]) : null;
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) throw new ApiError(401, "unauthenticated", "Connectez-vous pour continuer.");
  return user;
}
