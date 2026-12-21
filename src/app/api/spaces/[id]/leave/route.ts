import { query } from "@/server/db";
import { requireUser } from "@/server/auth";
import { audit, requireMembership } from "@/server/access";
import { ApiError, assertSameOrigin, errorResponse, json, requireUuid } from "@/server/http";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: Ctx) {
  try {
    assertSameOrigin(req);
    const user = await requireUser();
    const spaceId = requireUuid((await ctx.params).id, "identifiant d'espace");
    const membership = await requireMembership(user.id, spaceId);
    if (membership.role === "owner") {
      throw new ApiError(403, "forbidden", "Le propriétaire ne peut pas quitter l'espace. Il doit le supprimer.");
    }
    await query("delete from space_members where space_id = $1 and user_id = $2", [spaceId, user.id]);
    await audit(user.id, "member.leave", "space", spaceId);
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
