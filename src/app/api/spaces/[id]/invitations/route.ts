import { query } from "@/server/db";
import { isValidEmail, normalizeEmail, requireUser } from "@/server/auth";
import { audit, requireMembership, requireOwner } from "@/server/access";
import { ApiError, assertSameOrigin, errorResponse, json, rateLimit, readJson, requireUuid } from "@/server/http";

type Ctx = { params: Promise<{ id: string }> };

function serializeInvitation(row: {
  id: string;
  space_id: string;
  email: string;
  role: string;
  status: string;
  created_at: Date;
  expires_at: Date;
}) {
  return {
    id: row.id,
    spaceId: row.space_id,
    email: row.email,
    role: row.role,
    status: row.status,
    createdAt: row.created_at.toISOString(),
    expiresAt: row.expires_at.toISOString(),
  };
}

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const user = await requireUser();
    const spaceId = requireUuid((await ctx.params).id, "identifiant d'espace");
    const membership = await requireMembership(user.id, spaceId);
    requireOwner(membership);
    await query(
      "update invitations set status = 'expired' where space_id = $1 and status = 'pending' and expires_at <= now()",
      [spaceId],
    );
    const rows = await query<{
      id: string;
      space_id: string;
      email: string;
      role: string;
      status: string;
      created_at: Date;
      expires_at: Date;
    }>(
      `select id, space_id, email, role, status, created_at, expires_at
         from invitations where space_id = $1 order by created_at desc`,
      [spaceId],
    );
    return json({ invitations: rows.map(serializeInvitation) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(req: Request, ctx: Ctx) {
  try {
    assertSameOrigin(req);
    const user = await requireUser();
    const spaceId = requireUuid((await ctx.params).id, "identifiant d'espace");
    const membership = await requireMembership(user.id, spaceId);
    requireOwner(membership);
    await rateLimit(`invite:${spaceId}`, 20, 60 * 60 * 1000);
    const body = await readJson(req);
    const email = typeof body.email === "string" ? normalizeEmail(body.email) : "";
    if (!isValidEmail(email)) throw new ApiError(400, "invalid_input", "Adresse email invalide.");
    if (email === normalizeEmail(user.email)) {
      throw new ApiError(400, "invalid_input", "Vous ne pouvez pas vous inviter vous-même.");
    }
    const already = await query(
      `select 1 from space_members m join profiles p on p.id = m.user_id
        where m.space_id = $1 and lower(p.email) = $2`,
      [spaceId, email],
    );
    if (already[0]) throw new ApiError(409, "conflict", "Cette personne est déjà membre de l'espace.");
    await query(
      "update invitations set status = 'expired' where space_id = $1 and status = 'pending' and expires_at <= now()",
      [spaceId],
    );
    const pending = await query(
      "select 1 from invitations where space_id = $1 and lower(email) = $2 and status = 'pending'",
      [spaceId, email],
    );
    if (pending[0]) throw new ApiError(409, "conflict", "Une invitation est déjà en attente pour cet email.");

    const rows = await query<{
      id: string;
      space_id: string;
      email: string;
      role: string;
      status: string;
      created_at: Date;
      expires_at: Date;
    }>(
      `insert into invitations (space_id, email, invited_by)
       values ($1, $2, $3)
       returning id, space_id, email, role, status, created_at, expires_at`,
      [spaceId, email, user.id],
    );
    await audit(user.id, "invitation.create", "space", spaceId, { invitationId: rows[0].id });
    return json({ invitation: serializeInvitation(rows[0]) }, 201);
  } catch (error) {
    return errorResponse(error);
  }
}
