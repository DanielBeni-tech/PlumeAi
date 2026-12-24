import { query } from "@/server/db";
import { requireUser } from "@/server/auth";
import { requireMembership } from "@/server/access";
import { createSheet, serializeSheet } from "@/server/sheets";
import { ApiError, assertSameOrigin, errorResponse, json, rateLimit, readJson, requireUuid } from "@/server/http";

type Ctx = { params: Promise<{ id: string }> };

type SheetRowDb = {
  id: string;
  space_id: string;
  title: string;
  kind: "list" | "table";
  status: "uploaded" | "processing" | "needs_review" | "validated" | "failed";
  author_id: string;
  author_name: string;
  columns: string[];
  photo_path: string | null;
  photo_mime: string | null;
  failure_reason: string | null;
  created_at: Date;
  updated_at: Date;
  validated_at: Date | null;
};

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const user = await requireUser();
    const spaceId = requireUuid((await ctx.params).id, "identifiant d'espace");
    await requireMembership(user.id, spaceId);
    const rows = await query<SheetRowDb>(
      `select sh.id, sh.space_id, sh.title, sh.kind, sh.status, sh.author_id, p.name as author_name,
              sh.columns, sh.photo_path, sh.photo_mime, sh.failure_reason, sh.created_at, sh.updated_at, sh.validated_at
         from sheets sh join profiles p on p.id = sh.author_id
        where sh.space_id = $1
        order by sh.created_at desc`,
      [spaceId],
    );
    return json({ sheets: rows.map((row) => serializeSheet(row, [])) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(req: Request, ctx: Ctx) {
  try {
    assertSameOrigin(req);
    const user = await requireUser();
    const spaceId = requireUuid((await ctx.params).id, "identifiant d'espace");
    await requireMembership(user.id, spaceId);
    await rateLimit(`sheet-create:${user.id}`, 60, 60 * 60 * 1000);
    const body = await readJson(req);
    const title = typeof body.title === "string" ? body.title.trim().replace(/\s+/g, " ").slice(0, 200) : "";
    if (!title) throw new ApiError(400, "invalid_input", "Indiquez un titre pour la feuille.");
    const kind = body.kind === "table" ? "table" : body.kind === "list" ? "list" : "list";
    const created = await createSheet(user.id, spaceId, { title, kind, mime: "", bytes: 0 });
    return json(created, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
