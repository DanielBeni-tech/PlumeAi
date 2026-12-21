import { query } from "@/server/db";
import { requireUser } from "@/server/auth";
import { audit, requireMembership, requireOwner } from "@/server/access";
import { ApiError, assertSameOrigin, errorResponse, json, requireUuid } from "@/server/http";

type Ctx = { params: Promise<{ id: string; userId: string }> };

export async function DELETE(req: Request, ctx: Ctx) {
  try {
    assertSameOrigin(req);
    const user = await requireUser();
    const params = await ctx.params;
    const spaceId = requireUuid(params.id, "identifiant d'espace");
    const targetId = requireUuid(params.userId, "identifiant de membre");
    const membership = await requireMembership(user.id, spaceId);
    requireOwner(membership);
    if (targetId === membership.ownerId) {
      throw new ApiError(403, "forbidden", "Le propriétaire ne peut pas être retiré. Il doit supprimer l'espace.");
    }
    const removed = await query(
      "delete from space_members where space_id = $1 and user_id = $2 returning user_id",
      [spaceId, targetId],
    );
    if (!removed[0]) throw new ApiError(404, "not_found", "Membre introuvable.");
    await audit(user.id, "member.remove", "space", spaceId, { removedUserId: targetId });
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
