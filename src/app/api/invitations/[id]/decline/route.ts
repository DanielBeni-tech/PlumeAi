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
    const rows = await query<{ id: string; email: string; status: string; expires_at: Date }>(
      "select id, email, status, expires_at from invitations where id = $1 for update",
      [invitationId],
    );
    const invitation = rows[0];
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
    await query("update invitations set status = 'declined', responded_at = now() where id = $1", [invitationId]);
    await audit(user.id, "invitation.decline", "invitation", invitationId);
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
