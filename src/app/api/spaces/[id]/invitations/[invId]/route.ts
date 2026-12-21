import { query } from "@/server/db";
import { requireUser } from "@/server/auth";
import { audit, requireMembership, requireOwner } from "@/server/access";
import { ApiError, assertSameOrigin, errorResponse, json, requireUuid } from "@/server/http";

type Ctx = { params: Promise<{ id: string; invId: string }> };

export async function DELETE(req: Request, ctx: Ctx) {
  try {
    assertSameOrigin(req);
    const user = await requireUser();
    const params = await ctx.params;
    const spaceId = requireUuid(params.id, "identifiant d'espace");
    const invitationId = requireUuid(params.invId, "identifiant d'invitation");
    const membership = await requireMembership(user.id, spaceId);
    requireOwner(membership);
    const rows = await query<{ status: string }>(
      "select status from invitations where id = $1 and space_id = $2",
      [invitationId, spaceId],
    );
    if (!rows[0]) throw new ApiError(404, "not_found", "Invitation introuvable.");
    if (rows[0].status !== "pending") {
      throw new ApiError(409, "conflict", "Cette invitation a déjà été traitée.");
    }
    await query("update invitations set status = 'revoked', responded_at = now() where id = $1", [invitationId]);
    await audit(user.id, "invitation.revoke", "invitation", invitationId);
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
