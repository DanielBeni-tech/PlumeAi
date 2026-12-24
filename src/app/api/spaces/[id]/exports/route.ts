import { query } from "@/server/db";
import { requireUser } from "@/server/auth";
import { audit, requireMembership } from "@/server/access";
import { buildExport, type ExportSheet } from "@/server/exports";
import { exportUrlFor } from "@/server/storage";
import { ApiError, assertSameOrigin, errorResponse, json, rateLimit, readJson, requireUuid } from "@/server/http";
import type { ExportFormat, FileMode } from "@/lib/types";

type Ctx = { params: Promise<{ id: string }> };

const FORMATS_BY_MODE: Record<"table" | "pages", ExportFormat[]> = {
  table: ["xlsx", "csv"],
  pages: ["docx", "pdf"],
};

/** D1 accepte au maximum 100 paramètres liés par requête : on découpe les listes d'identifiants. */
function chunk<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

type ExportRow = {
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
};

export function serializeExport(row: ExportRow) {
  return {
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
    downloadUrl: row.status === "done" ? exportUrlFor(row.id) : null,
  };
}

export async function POST(req: Request, ctx: Ctx) {
  try {
    assertSameOrigin(req);
    const user = await requireUser();
    const spaceId = requireUuid((await ctx.params).id, "identifiant d'espace");
    await requireMembership(user.id, spaceId);
    await rateLimit(`export:${user.id}`, 30, 60 * 60 * 1000);

    const spaces = await query<{ name: string; output_mode: "table" | "pages" }>(
      "select name, output_mode from spaces where id = $1",
      [spaceId],
    );
    const space = spaces[0];
    if (!space) throw new ApiError(404, "not_found", "Espace introuvable.");

    const body = await readJson(req);
    const format = body.format as ExportFormat;
    const allowed = FORMATS_BY_MODE[space.output_mode];
    if (!allowed.includes(format)) {
      throw new ApiError(
        400,
        "invalid_input",
        `Ce format n'est pas disponible pour cet espace. Formats acceptés : ${allowed.join(", ")}.`,
      );
    }
    const fileMode: FileMode = body.fileMode === "multiple" ? "multiple" : "single";
    if (body.fileMode !== undefined && body.fileMode !== "single" && body.fileMode !== "multiple") {
      throw new ApiError(400, "invalid_input", "Mode de fichier invalide.");
    }

    let requestedIds: string[] | null = null;
    if (body.sheetIds !== undefined) {
      if (!Array.isArray(body.sheetIds) || body.sheetIds.some((id) => typeof id !== "string")) {
        throw new ApiError(400, "invalid_input", "Le champ « sheetIds » doit être une liste d'identifiants.");
      }
      requestedIds = body.sheetIds as string[];
      if (requestedIds.length > 90) throw new ApiError(400, "invalid_input", "Trop de feuilles demandées (90 maximum).");
      for (const id of requestedIds) requireUuid(id, "identifiant de feuille");
    }

    // Seules les feuilles validées de cet espace sont exportées.
    if (requestedIds && requestedIds.length === 0) {
      throw new ApiError(400, "invalid_input", "Aucune feuille validée à exporter.");
    }
    const sheetParams: unknown[] = [spaceId];
    let sheetFilter = "";
    if (requestedIds) {
      sheetFilter = ` and id in (${requestedIds.map((_, i) => `$${i + 2}`).join(", ")})`;
      sheetParams.push(...requestedIds);
    }
    const sheetsRows = await query<{
      id: string;
      title: string;
      kind: "list" | "table";
      columns: string[];
    }>(
      `select id, title, kind, columns from sheets
        where space_id = $1 and status = 'validated'${sheetFilter}
        order by validated_at asc nulls last, created_at asc`,
      sheetParams,
    );
    if (sheetsRows.length === 0) {
      throw new ApiError(400, "invalid_input", "Aucune feuille validée à exporter.");
    }
    const rows: { sheet_id: string; cells: string[] }[] = [];
    for (const ids of chunk(sheetsRows.map((s) => s.id), 90)) {
      const part = await query<{ sheet_id: string; cells: string[] }>(
        `select sheet_id, cells from sheet_rows
          where sheet_id in (${ids.map((_, i) => `$${i + 1}`).join(", ")})
          order by position asc, id asc`,
        ids,
      );
      rows.push(...part);
    }
    const bySheet = new Map<string, string[][]>();
    for (const row of rows) {
      const list = bySheet.get(row.sheet_id) ?? [];
      list.push(row.cells);
      bySheet.set(row.sheet_id, list);
    }
    const exportSheets: ExportSheet[] = sheetsRows.map((s) => ({
      id: s.id,
      title: s.title,
      kind: s.kind,
      columns: s.columns,
      rows: bySheet.get(s.id) ?? [],
    }));

    const built = await buildExport({
      spaceName: space.name,
      sheets: exportSheets,
      format,
      fileMode,
    });

    const inserted = await query<ExportRow>(
      `insert into exports (space_id, user_id, format, file_mode, sheet_ids, status, file_name, mime, size, content)
       values ($1, $2, $3, $4, $5, 'done', $6, $7, $8, $9)
       returning id, space_id, user_id, format, file_mode, sheet_ids, status, file_name, mime, size, created_at, expires_at`,
      [
        spaceId,
        user.id,
        format,
        fileMode,
        JSON.stringify(exportSheets.map((s) => s.id)),
        built.fileName,
        built.mime,
        built.content.byteLength,
        Buffer.from(built.content),
      ],
    );
    await audit(user.id, "export.create", "export", inserted[0].id, { spaceId, format, fileMode });
    return json({ export: serializeExport(inserted[0]) }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
