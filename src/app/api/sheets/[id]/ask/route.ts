import { requireUser } from "@/server/auth";
import { askSheetAI } from "@/server/sheets";
import { assertSameOrigin, errorResponse, json, rateLimit, readJson, requireUuid } from "@/server/http";

type Ctx = { params: Promise<{ id: string }> };

/** Demande à l'IA de modifier toute la feuille selon une consigne libre. */
export async function POST(req: Request, ctx: Ctx) {
  try {
    assertSameOrigin(req);
    const user = await requireUser();
    const sheetId = requireUuid((await ctx.params).id, "identifiant de feuille");
    await rateLimit(`ask:${user.id}`, 20, 60 * 1000);
    // Plafond quotidien pour maîtriser le coût des appels IA (le quota de feuilles n'est pas consommé).
    await rateLimit(`ask-day:${user.id}`, 50, 24 * 60 * 60 * 1000);
    const body = await readJson(req);
    const result = await askSheetAI(user.id, sheetId, body.instruction);
    return json(result);
  } catch (error) {
    return errorResponse(error);
  }
}
