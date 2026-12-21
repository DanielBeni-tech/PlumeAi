import { query } from "@/server/db";
import { requireUser } from "@/server/auth";
import { requireMembership } from "@/server/access";
import { exportUrlFor } from "@/server/storage";
import { ApiError, errorResponse, json, requireUuid } from "@/server/http";
import type { ExportFormat, FileMode } from "@/lib/types";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const user = await requireUser();
    const exportId = requireUuid((await ctx.params).id, "identifiant d'export");
    const rows = await query<{
      id: string;
      space_id: string;
      user_id: string;
      format: ExportFormat;
      file_mode: FileMode;
      sheet_ids: string[];
      status: "pending" | "done" | "failed";
      file_name: string | null;
      mime: string | null;
      size: number | null;
      created_at: Date;
      expires_at: Date;
    }>(
      `select id, space_id, user_id, format, file_mode, sheet_ids, status, file_name, mime, size, created_at, expires_at
         from exports where id = $1`,
      [exportId],
    );
    const row = rows[0];
    if (!row) throw new ApiError(404, "not_found", "Export introuvable.");
    await requireMembership(user.id, row.space_id);
    const expired = row.expires_at.getTime() <= Date.now();
    return json({
      export: {
        id: row.id,
        spaceId: row.space_id,
        userId: row.user_id,
        format: row.format,
        fileMode: row.file_mode,
        sheetIds: row.sheet_ids,
        status: row.status,
        fileName: row.file_name,
        mime: row.mime,
        size: row.size,
        createdAt: row.created_at.toISOString(),
        expiresAt: row.expires_at.toISOString(),
        downloadUrl: row.status === "done" && !expired ? exportUrlFor(row.id) : null,
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
