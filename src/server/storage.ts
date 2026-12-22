import { createHmac, timingSafeEqual } from "node:crypto";
import { mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { ApiError } from "./http";

/**
 * Stockage privé des photos.
 * - Sur Cloudflare Workers : bucket R2 `FILES` (binding `env.FILES`), sans disque local.
 * - En local (Docker / next dev) : disque (PHOTO_DIR, hors dossier public).
 * L'accès passe uniquement par une URL signée à durée courte, générée après contrôle des droits.
 */

const MAX_BYTES = 8 * 1024 * 1024;
const SIGN_TTL_SECONDS = 300;

type R2ObjectBodyLike = { arrayBuffer(): Promise<ArrayBuffer> };
type R2BucketLike = {
  put(key: string, value: Uint8Array, options?: { httpMetadata?: { contentType?: string } }): Promise<unknown>;
  get(key: string): Promise<R2ObjectBodyLike | null>;
  delete(keys: string | string[]): Promise<void>;
  list(options: { prefix?: string; cursor?: string }): Promise<{
    objects: { key: string }[];
    truncated: boolean;
    cursor?: string;
  }>;
};

function r2Bucket(): R2BucketLike | null {
  const key = Symbol.for("__cloudflare-context__");
  const ctx = (globalThis as unknown as Record<symbol, { env?: { FILES?: R2BucketLike } } | undefined>)[key];
  return ctx?.env?.FILES ?? null;
}

function secret(): string {
  const value = process.env.SIGNING_SECRET;
  if (!value || value.length < 16) throw new Error("SIGNING_SECRET manquant (16 caractères minimum)");
  return value;
}

function photoRoot(): string {
  return path.resolve(/*turbopackIgnore: true*/ process.env.PHOTO_DIR || path.join(process.cwd(), ".data", "photos"));
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

/** Construit `exp` et une signature HMAC pour une charge utile donnée (durée courte). */
export function makeSignedParams(payloadFor: (exp: number) => string, ttlSeconds = SIGN_TTL_SECONDS): { exp: number; sig: string } {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  return { exp, sig: sign(payloadFor(exp)) };
}

export function verifyToken(payload: string, exp: number, sig: string): boolean {
  if (!Number.isFinite(exp) || exp < Math.floor(Date.now() / 1000)) return false;
  if (typeof sig !== "string" || !/^[0-9a-f]{64}$/.test(sig)) return false;
  const expected = Buffer.from(sign(payload), "hex");
  const actual = Buffer.from(sig, "hex");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export function photoPayload(sheetId: string, exp: number): string {
  return `sheet:${sheetId}:${exp}`;
}

export function exportPayload(exportId: string, exp: number): string {
  return `export:${exportId}:${exp}`;
}

/** URL de téléchargement signée d'un export (durée 24 h). */
export function exportUrlFor(exportId: string): string {
  const { exp, sig } = makeSignedParams((e) => exportPayload(exportId, e), 24 * 3600);
  return `/api/exports/${exportId}/download?exp=${exp}&sig=${sig}`;
}

export function uploadPayload(sheetId: string, spaceId: string, exp: number): string {
  return `upload:${sheetId}:${spaceId}:${exp}`;
}

export function photoPath(spaceId: string, sheetId: string, ext: string): string {
  return `spaces/${spaceId}/sheets/${sheetId}.${ext}`;
}

function resolvePhoto(relativePath: string): string {
  const full = path.resolve(photoRoot(), relativePath);
  const root = photoRoot();
  if (!full.startsWith(root + path.sep)) throw new ApiError(400, "invalid_input", "Chemin de photo invalide.");
  return full;
}

/** Détecte le type réel du fichier par ses premiers octets (JPEG, PNG, WebP). */
export function detectImageMime(bytes: Uint8Array): "image/jpeg" | "image/png" | "image/webp" | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
    bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a
  ) {
    return "image/png";
  }
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
    bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
  ) {
    return "image/webp";
  }
  return null;
}

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

export function extForMime(mime: string): string {
  return EXT[mime] ?? "bin";
}

export async function savePhoto(relativePath: string, bytes: Uint8Array): Promise<string> {
  if (bytes.byteLength > MAX_BYTES) {
    throw new ApiError(413, "file_too_large", "La photo dépasse la taille maximale de 8 Mo.");
  }
  const mime = detectImageMime(bytes);
  if (!mime) {
    throw new ApiError(415, "unsupported_media", "Format de photo non accepté. Utilisez JPEG, PNG ou WebP.");
  }
  const bucket = r2Bucket();
  if (bucket) {
    await bucket.put(relativePath, bytes, { httpMetadata: { contentType: mime } });
    return mime;
  }
  const full = resolvePhoto(relativePath);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, bytes);
  return mime;
}

export async function readPhoto(relativePath: string): Promise<Uint8Array | null> {
  const bucket = r2Bucket();
  if (bucket) {
    try {
      const object = await bucket.get(relativePath);
      return object ? new Uint8Array(await object.arrayBuffer()) : null;
    } catch {
      return null;
    }
  }
  try {
    return await readFile(/*turbopackIgnore: true*/ resolvePhoto(relativePath));
  } catch {
    return null;
  }
}

export async function deletePhoto(relativePath: string | null): Promise<void> {
  if (!relativePath) return;
  const bucket = r2Bucket();
  if (bucket) {
    try {
      await bucket.delete(relativePath);
    } catch {
      /* objet déjà absent */
    }
    return;
  }
  try {
    await rm(resolvePhoto(relativePath), { force: true });
  } catch {
    /* fichier déjà absent */
  }
}

export async function deleteSpacePhotos(spaceId: string): Promise<void> {
  const bucket = r2Bucket();
  if (bucket) {
    try {
      const prefix = `spaces/${spaceId}/`;
      let cursor: string | undefined;
      for (;;) {
        const page = await bucket.list(cursor ? { prefix, cursor } : { prefix });
        if (page.objects.length > 0) {
          await bucket.delete(page.objects.map((o) => o.key));
        }
        if (!page.truncated || !page.cursor) break;
        cursor = page.cursor;
      }
    } catch {
      /* déjà absent */
    }
    return;
  }
  try {
    await rm(path.resolve(photoRoot(), "spaces", spaceId), { recursive: true, force: true });
  } catch {
    /* déjà absent */
  }
}

export function maxPhotoBytes(): number {
  return MAX_BYTES;
}
