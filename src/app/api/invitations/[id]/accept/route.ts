import { withTransaction } from "@/server/db";
import { normalizeEmail, requireUser } from "@/server/auth";
import { audit } from "@/server/access";
import { ApiError, assertSameOrigin, errorResponse, json, requireUuid } from "@/server/http";

type Ctx = { params: Promise<{ id: string }> };

export async function POST(req: Request, ctx: Ctx) {
  try {
    assertSameOrigin(req);
    const user = await requireUser();
    const invitationId = requireUuid((await ctx.params).id, "identifiant d'invitation");
    const result = await withTransaction(async (client) => {
      const res = await client.query<{
        id: string;
        space_id: string;
        email: string;
        status: string;
        expires_at: Date;
      }>(
        "select id, space_id, email, status, expires_at from invitations where id = $1 for update",
        [invitationId],
      );
      const invitation = res.rows[0];
      // Un non-destinataire reçoit 404 pour ne pas révéler l'invitation.
      if (!invitation || normalizeEmail(invitation.email) !== normalizeEmail(user.email)) {
        throw new ApiError(404, "not_found", "Invitation introuvable.");
      }
      if (invitation.status !== "pending") {
        throw new ApiError(409, "conflict", "Cette invitation a déjà été traitée.");
      }
      if (invitation.expires_at.getTime() <= Date.now()) {
        await client.query("update invitations set status = 'expired' where id = $1", [invitationId]);
        throw new ApiError(409, "conflict", "Cette invitation a expiré.");
      }
      await client.query(
        `insert into space_members (space_id, user_id, role) values ($1, $2, 'contributor')
         on conflict (space_id, user_id) do nothing`,
        [invitation.space_id, user.id],
      );
      await client.query(
        "update invitations set status = 'accepted', responded_at = now() where id = $1",
        [invitationId],
      );
      return { spaceId: invitation.space_id };
    });
    await audit(user.id, "invitation.accept", "invitation", invitationId, { spaceId: result.spaceId });
    return json({ ok: true, spaceId: result.spaceId });
  } catch (error) {
    return errorResponse(error);
  }
}
