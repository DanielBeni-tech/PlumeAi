import { requireUser } from "@/server/auth";
import { replaceRows } from "@/server/sheets";
import { assertSameOrigin, errorResponse, json, readJson, requireUuid } from "@/server/http";

type Ctx = { params: Promise<{ id: string }> };

/** Enregistre en lot les lignes corrigées (remplace toutes les lignes de la feuille). */
export async function PUT(req: Request, ctx: Ctx) {
  try {
    assertSameOrigin(req);
    const user = await requireUser();
    const sheetId = requireUuid((await ctx.params).id, "identifiant de feuille");
    const body = await readJson(req);
    const sheet = await replaceRows(user.id, sheetId, body);
    return json({ sheet });
  } catch (error) {
    return errorResponse(error);
  }
}
