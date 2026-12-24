import { query } from "@/server/db";
import { normalizeEmail, requireUser } from "@/server/auth";
import { audit } from "@/server/access";
import { ApiError, assertSameOrigin, errorResponse, json, requireUuid } from "@/server/http";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: Ctx) {
  try {
    assertSameOrigin(req);
    const user = await requireUser();
    const invitationId = requireUuid((await ctx.params).id, "identifiant d'invitation");
    const rows = await query<{
      id: string;
      space_id: string;
      email: string;
      status: string;
      expires_at: Date;
    }>("select id, space_id, email, status, expires_at from invitations where id = $1", [invitationId]);
    const invitation = rows[0];
    // Un non-destinataire reçoit 404 pour ne pas révéler l'invitation.
    if (!invitation || normalizeEmail(invitation.email) !== normalizeEmail(user.email)) {
      throw new ApiError(404, "not_found", "Invitation introuvable.");
    }
    if (invitation.status !== "pending") {
      throw new ApiError(409, "conflict", "Cette invitation a déjà été traitée.");
    }
    if (invitation.expires_at.getTime() <= Date.now()) {
      await query("update invitations set status = 'expired' where id = $1", [invitationId]);
      throw new ApiError(409, "conflict", "Cette invitation a expiré.");
    }
    // Acceptation conditionnelle : évite qu'une invitation soit acceptée deux fois ou après expiration.
    const claimed = await query<{ space_id: string }>(
      `update invitations set status = 'accepted', responded_at = now()
        where id = $1 and status = 'pending' and expires_at > now()
        returning space_id`,
      [invitationId],
    );
    if (!claimed[0]) {
      await query(
        "update invitations set status = 'expired' where id = $1 and status = 'pending' and expires_at <= now()",
        [invitationId],
      );
      throw new ApiError(409, "conflict", "Cette invitation a déjà été traitée.");
    }
    await query(
      `insert into space_members (space_id, user_id, role) values ($1, $2, 'contributor')
       on conflict (space_id, user_id) do nothing`,
      [claimed[0].space_id, user.id],
    );
    const result = { spaceId: claimed[0].space_id };
    await audit(user.id, "invitation.accept", "invitation", invitationId, { spaceId: result.spaceId });
    return json({ ok: true, spaceId: result.spaceId });
  } catch (error) {
    return errorResponse(error);
  }
}
