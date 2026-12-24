import { NextResponse } from "next/server";
import { query } from "./db";

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function apiError(status: number, code: string, message: string): NextResponse {
  return NextResponse.json({ error: { code, message } }, { status });
}

export function json(data: unknown, status = 200): NextResponse {
  return NextResponse.json(data, { status });
}

/** Traduit une erreur levée dans une route en réponse d'erreur homogène, sans trace technique. */
export function errorResponse(error: unknown): NextResponse {
  if (error instanceof ApiError) return apiError(error.status, error.code, error.message);
  const pgError = error as { code?: string };
  // 23505 = unique_violation, 23514 = check_violation, 23503 = foreign_key_violation
  if (pgError?.code === "23505") {
    return apiError(409, "conflict", "Cette ressource existe déjà.");
  }
  if (pgError?.code === "23514" || pgError?.code === "23503") {
    return apiError(400, "invalid_input", "Données invalides.");
  }
  if (pgError?.code === "22P02") {
    return apiError(400, "invalid_input", "Identifiant ou valeur invalide.");
  }
  console.error("[api] erreur interne", error instanceof Error ? error.message : "inconnue");
  return apiError(500, "internal_error", "Une erreur interne est survenue. Réessayez plus tard.");
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID_RE.test(value);
}

export function requireUuid(value: unknown, label = "identifiant"): string {
  if (!isUuid(value)) throw new ApiError(400, "invalid_input", `Le ${label} est invalide.`);
  return value;
}

export async function readJson(req: Request): Promise<Record<string, unknown>> {
  const length = Number(req.headers.get("content-length") ?? 0);
  if (length > 1_000_000) throw new ApiError(413, "file_too_large", "Requête trop volumineuse.");
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    throw new ApiError(400, "invalid_input", "Le corps de la requête doit être du JSON valide.");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ApiError(400, "invalid_input", "Le corps de la requête doit être un objet JSON.");
  }
  return body as Record<string, unknown>;
}

/** Vérifie que les requêtes qui modifient l'état viennent bien du même site (protection CSRF). */
export function assertSameOrigin(req: Request): void {
  const origin = req.headers.get("origin");
  if (!origin) {
    // Sans en-tête Origin, on accepte seulement un navigateur qui signale explicitement le même site.
    const fetchSite = req.headers.get("sec-fetch-site");
    if (fetchSite === "same-origin" || fetchSite === "none") return;
    throw new ApiError(403, "forbidden", "Origine non autorisée.");
  }
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  let originHost = "";
  try {
    originHost = new URL(origin).host;
  } catch {
    throw new ApiError(403, "forbidden", "Origine non autorisée.");
  }
  if (!host || originHost !== host) {
    throw new ApiError(403, "forbidden", "Origine non autorisée.");
  }
}

/**
 * Limitation de débit en fenêtre fixe, stockée en base (D1 ou PostgreSQL) :
 * le compteur est partagé entre toutes les instances.
 */
export async function rateLimit(key: string, limit: number, windowMs: number): Promise<void> {
  const resetAt = new Date(Date.now() + windowMs);
  const rows = await query<{ count: number }>(
    `insert into rate_limits (bucket_key, count, reset_at) values ($1, 1, $2)
     on conflict (bucket_key) do update
       set count = case when rate_limits.reset_at <= now() then 1 else rate_limits.count + 1 end,
           reset_at = case when rate_limits.reset_at <= now() then $2 else rate_limits.reset_at end
     returning count`,
    [key, resetAt],
  );
  const count = Number(rows[0]?.count ?? 0);
  if (count > limit) {
    throw new ApiError(429, "rate_limited", "Trop de requêtes. Patientez un instant puis réessayez.");
  }
  if (count === 1 && Math.random() < 0.05) {
    void query("delete from rate_limits where reset_at <= now()").catch(() => {});
  }
}

export function clientIp(req: Request): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip") ?? req.headers.get("remote-addr") ?? "unknown";
}
