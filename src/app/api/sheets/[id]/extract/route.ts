import { requireUser } from "@/server/auth";
import { runExtraction } from "@/server/sheets";
import { assertSameOrigin, errorResponse, json, rateLimit, requireUuid } from "@/server/http";

type Ctx = { params: Promise<{ id: string }> };

/** Lance la lecture IA de la feuille (quota réservé puis remboursé en cas d'échec). */
export async function POST(req: Request, ctx: Ctx) {
  try {
    assertSameOrigin(req);
    const user = await requireUser();
    const sheetId = requireUuid((await ctx.params).id, "identifiant de feuille");
    await rateLimit(`extract:${user.id}`, 10, 60 * 1000);
    const sheet = await runExtraction(user.id, sheetId);
    return json({ sheet });
  } catch (error) {
    return errorResponse(error);
  }
}
