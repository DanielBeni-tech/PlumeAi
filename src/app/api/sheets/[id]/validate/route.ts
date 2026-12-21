import { requireUser } from "@/server/auth";
import { validateSheet } from "@/server/sheets";
import { assertSameOrigin, errorResponse, json, requireUuid } from "@/server/http";

type Ctx = { params: Promise<{ id: string }> };

/** Valide la feuille et supprime définitivement la photo. */
export async function POST(req: Request, ctx: Ctx) {
  try {
    assertSameOrigin(req);
    const user = await requireUser();
    const sheetId = requireUuid((await ctx.params).id, "identifiant de feuille");
    const sheet = await validateSheet(user.id, sheetId);
    return json({ sheet });
  } catch (error) {
    return errorResponse(error);
  }
}
