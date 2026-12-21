import { query } from "@/server/db";
import { requireUser } from "@/server/auth";
import { requireSheetAccess } from "@/server/access";
import { photoPayload, readPhoto, verifyToken } from "@/server/storage";
import { ApiError, errorResponse, requireUuid } from "@/server/http";

type Ctx = { params: Promise<{ sheetId: string }> };

/** Photo privée d'une feuille : uniquement via URL signée et pour un membre de l'espace. */
export async function GET(req: Request, ctx: Ctx) {
  try {
    const sheetId = requireUuid((await ctx.params).sheetId, "identifiant de feuille");
    const url = new URL(req.url);
    const exp = Number(url.searchParams.get("exp"));
    const sig = url.searchParams.get("sig") ?? "";
    if (!verifyToken(photoPayload(sheetId, exp), exp, sig)) {
      throw new ApiError(403, "forbidden", "Lien de photo invalide ou expiré.");
    }
    const user = await requireUser();
    await requireSheetAccess(user.id, sheetId);
    const rows = await query<{ photo_path: string | null; photo_mime: string | null }>(
      "select photo_path, photo_mime from sheets where id = $1",
      [sheetId],
    );
    const path = rows[0]?.photo_path;
    if (!path) throw new ApiError(404, "not_found", "Photo introuvable.");
    const bytes = await readPhoto(path);
    if (!bytes) throw new ApiError(404, "not_found", "Photo introuvable.");
    return new Response(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": rows[0].photo_mime ?? "image/jpeg",
        "Cache-Control": "private, no-store",
        "Content-Length": String(bytes.byteLength),
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
