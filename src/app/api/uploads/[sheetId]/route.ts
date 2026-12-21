import { query } from "@/server/db";
import { audit } from "@/server/access";
import {
  detectImageMime,
  extForMime,
  maxPhotoBytes,
  photoPath,
  savePhoto,
  uploadPayload,
  verifyToken,
} from "@/server/storage";
import { ApiError, assertSameOrigin, errorResponse, json, requireUuid } from "@/server/http";
import { getSessionUser } from "@/server/auth";

type Ctx = { params: Promise<{ sheetId: string }> };

/** Téléversement de la photo via URL signée (durée courte, liée à la feuille et à l'espace). */
export async function PUT(req: Request, ctx: Ctx) {
  try {
    assertSameOrigin(req);
    const sheetId = requireUuid((await ctx.params).sheetId, "identifiant de feuille");
    const url = new URL(req.url);
    const exp = Number(url.searchParams.get("exp"));
    const sig = url.searchParams.get("sig") ?? "";
    const sheets = await query<{ space_id: string; status: string }>(
      "select space_id, status from sheets where id = $1",
      [sheetId],
    );
    const sheet = sheets[0];
    if (!sheet) throw new ApiError(404, "not_found", "Feuille introuvable.");
    if (!verifyToken(uploadPayload(sheetId, sheet.space_id, exp), exp, sig)) {
      throw new ApiError(403, "forbidden", "Lien de téléversement invalide ou expiré.");
    }
    if (sheet.status !== "uploaded" && sheet.status !== "failed") {
      throw new ApiError(409, "conflict", "Cette feuille a déjà une photo.");
    }
    const length = Number(req.headers.get("content-length") ?? 0);
    if (length > maxPhotoBytes()) {
      throw new ApiError(413, "file_too_large", "La photo dépasse la taille maximale de 8 Mo.");
    }
    const bytes = new Uint8Array(await req.arrayBuffer());
    // Le type est détecté par les premiers octets, pas par l'en-tête client.
    const mime = detectImageMime(bytes);
    if (!mime) {
      throw new ApiError(415, "unsupported_media", "Format de photo non accepté. Utilisez JPEG, PNG ou WebP.");
    }
    const relativePath = photoPath(sheet.space_id, sheetId, extForMime(mime));
    await savePhoto(relativePath, bytes);
    await query(
      `update sheets set photo_path = $2, photo_mime = $3, photo_bytes = $4,
              photo_uploaded_at = now(), failure_reason = null, updated_at = now()
        where id = $1`,
      [sheetId, relativePath, mime, bytes.byteLength],
    );
    const user = await getSessionUser();
    await audit(user?.id ?? null, "sheet.upload", "sheet", sheetId, { bytes: bytes.byteLength });
    return json({ ok: true, mime, bytes: bytes.byteLength });
  } catch (error) {
    return errorResponse(error);
  }
}
