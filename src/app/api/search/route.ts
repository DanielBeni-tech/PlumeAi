import { query } from "@/server/db";
import { requireUser } from "@/server/auth";
import { errorResponse, json } from "@/server/http";

/**
 * Recherche dans les espaces dont l'utilisateur est membre :
 * titres de feuilles et contenu des lignes. Seuls les espaces accessibles sont fouillés.
 */
export async function GET(req: Request) {
  try {
    const user = await requireUser();
    const url = new URL(req.url);
    const q = (url.searchParams.get("q") ?? "").trim().replace(/\s+/g, " ").slice(0, 100);
    if (q.length < 2) return json({ query: q, sheets: [], rows: [] });
    const pattern = `%${q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;

    const sheets = await query<{
      id: string;
      space_id: string;
      space_name: string;
      title: string;
      status: string;
      updated_at: Date;
    }>(
      `select sh.id, sh.space_id, s.name as space_name, sh.title, sh.status, sh.updated_at
         from sheets sh
         join spaces s on s.id = sh.space_id
         join space_members m on m.space_id = sh.space_id and m.user_id = $2
        where lower(sh.title) like lower($1) escape '\\'
        order by sh.updated_at desc
        limit 20`,
      [pattern, user.id],
    );

    const rows = await query<{
      id: string;
      sheet_id: string;
      space_id: string;
      space_name: string;
      sheet_title: string;
      cells: string[];
      updated_at: Date;
    }>(
      `select r.id, r.sheet_id, sh.space_id, s.name as space_name, sh.title as sheet_title, r.cells, r.updated_at
         from sheet_rows r
         join sheets sh on sh.id = r.sheet_id
         join spaces s on s.id = sh.space_id
         join space_members m on m.space_id = sh.space_id and m.user_id = $2
        where lower(r.cells::text) like lower($1) escape '\\'
        order by r.updated_at desc
        limit 20`,
      [pattern, user.id],
    );

    return json({
      query: q,
      sheets: sheets.map((s) => ({
        sheetId: s.id,
        spaceId: s.space_id,
        spaceName: s.space_name,
        title: s.title,
        status: s.status,
        updatedAt: s.updated_at.toISOString(),
      })),
      rows: rows.map((r) => ({
        rowId: r.id,
        sheetId: r.sheet_id,
        spaceId: r.space_id,
        spaceName: r.space_name,
        sheetTitle: r.sheet_title,
        cells: r.cells,
        updatedAt: r.updated_at.toISOString(),
      })),
    });
  } catch (error) {
    return errorResponse(error);
  }
}
