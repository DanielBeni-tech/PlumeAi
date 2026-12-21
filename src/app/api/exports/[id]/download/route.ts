import { query } from "@/server/db";
import { requireUser } from "@/server/auth";
import { requireMembership } from "@/server/access";
import { exportPayload, verifyToken } from "@/server/storage";
import { ApiError, errorResponse, requireUuid } from "@/server/http";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: Request, ctx: Ctx) {
  try {
    const exportId = requireUuid((await ctx.params).id, "identifiant d'export");
    const url = new URL(req.url);
    const exp = Number(url.searchParams.get("exp"));
    const sig = url.searchParams.get("sig") ?? "";
    if (!verifyToken(exportPayload(exportId, exp), exp, sig)) {
      throw new ApiError(403, "forbidden", "Lien de téléchargement invalide ou expiré.");
    }
    const user = await requireUser();
    const rows = await query<{
      space_id: string;
      status: string;
      file_name: string | null;
      mime: string | null;
      content: Buffer | null;
      expires_at: Date;
    }>("select space_id, status, file_name, mime, content, expires_at from exports where id = $1", [exportId]);
    const row = rows[0];
    if (!row) throw new ApiError(404, "not_found", "Export introuvable.");
    await requireMembership(user.id, row.space_id);
    if (row.status !== "done" || !row.content) throw new ApiError(404, "not_found", "Export introuvable.");
    if (row.expires_at.getTime() <= Date.now()) {
      throw new ApiError(410, "gone", "Ce fichier d'export a expiré. Relancez l'export.");
    }
    const fileName = (row.file_name ?? "export").replace(/["\\\r\n]/g, "_");
    return new Response(new Uint8Array(row.content), {
      status: 200,
      headers: {
        "Content-Type": row.mime ?? "application/octet-stream",
        "Content-Disposition": `attachment; filename="${fileName}"`,
        "Cache-Control": "private, no-store",
        "Content-Length": String(row.content.byteLength),
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
