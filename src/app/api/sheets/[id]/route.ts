import { query } from "@/server/db";
import { requireUser } from "@/server/auth";
import { audit, requireSheetAccess } from "@/server/access";
import { loadSheetDetail } from "@/server/sheets";
import { deletePhoto } from "@/server/storage";
import { ApiError, assertSameOrigin, errorResponse, json, readJson, requireUuid } from "@/server/http";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const user = await requireUser();
    const sheetId = requireUuid((await ctx.params).id, "identifiant de feuille");
    return json({ sheet: await loadSheetDetail(user.id, sheetId) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(req: Request, ctx: Ctx) {
  try {
    assertSameOrigin(req);
    const user = await requireUser();
    const sheetId = requireUuid((await ctx.params).id, "identifiant de feuille");
    const access = await requireSheetAccess(user.id, sheetId, true);
    if (access.status === "processing") {
      throw new ApiError(409, "conflict", "La lecture de cette feuille est en cours.");
    }
    const body = await readJson(req);
    const sets: string[] = [];
    const params: unknown[] = [sheetId];
    const add = (column: string, value: unknown) => {
      params.push(value);
      sets.push(`${column} = $${params.length}`);
    };
    if (body.title !== undefined) {
      const title = typeof body.title === "string" ? body.title.trim().replace(/\s+/g, " ").slice(0, 200) : "";
      if (!title) throw new ApiError(400, "invalid_input", "Le titre ne peut pas être vide.");
      add("title", title);
    }
    if (body.kind !== undefined) {
      if (body.kind !== "list" && body.kind !== "table") {
        throw new ApiError(400, "invalid_input", "Type de feuille invalide.");
      }
      if (access.status !== "needs_review" && access.status !== "validated") {
        throw new ApiError(409, "conflict", "Cette feuille ne peut pas être modifiée dans son état actuel.");
      }
      add("kind", body.kind);
    }
    if (body.columns !== undefined) {
      if (access.status !== "needs_review" && access.status !== "validated") {
        throw new ApiError(409, "conflict", "Cette feuille ne peut pas être modifiée dans son état actuel.");
      }
      if (!Array.isArray(body.columns)) throw new ApiError(400, "invalid_input", "Le champ « columns » doit être une liste.");
      const cleaned = body.columns
        .map((c) => (typeof c === "string" ? c.trim().replace(/\s+/g, " ").slice(0, 80) : ""))
        .filter(Boolean)
        .slice(0, 30);
      if (cleaned.length === 0) throw new ApiError(400, "invalid_input", "Il faut au moins une colonne.");
      add("columns", JSON.stringify(cleaned));
    }
    if (sets.length === 0) throw new ApiError(400, "invalid_input", "Aucune modification fournie.");
    await query(`update sheets set ${sets.join(", ")}, updated_at = now() where id = $1`, params);
    await audit(user.id, "sheet.update", "sheet", sheetId);
    return json({ sheet: await loadSheetDetail(user.id, sheetId) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(req: Request, ctx: Ctx) {
  try {
    assertSameOrigin(req);
    const user = await requireUser();
    const sheetId = requireUuid((await ctx.params).id, "identifiant de feuille");
    const access = await requireSheetAccess(user.id, sheetId, true);
    if (access.status === "processing") {
      throw new ApiError(409, "conflict", "La lecture de cette feuille est en cours.");
    }
    const rows = await query<{ photo_path: string | null }>("select photo_path from sheets where id = $1", [sheetId]);
    await deletePhoto(rows[0]?.photo_path ?? null);
    await query("delete from sheets where id = $1", [sheetId]);
    await audit(user.id, "sheet.delete", "sheet", sheetId);
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
