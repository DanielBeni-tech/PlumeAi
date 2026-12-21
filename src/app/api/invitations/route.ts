import { query } from "@/server/db";
import { normalizeEmail, requireUser } from "@/server/auth";
import { errorResponse, json } from "@/server/http";

/** Mes invitations reçues (en attente uniquement), pour l'email de mon compte. */
export async function GET() {
  try {
    const user = await requireUser();
    const email = normalizeEmail(user.email);
    await query("update invitations set status = 'expired' where status = 'pending' and expires_at <= now()");
    const rows = await query<{
      id: string;
      space_id: string;
      space_name: string;
      email: string;
      invited_by_name: string;
      created_at: Date;
      expires_at: Date;
    }>(
      `select i.id, i.space_id, s.name as space_name, i.email, p.name as invited_by_name, i.created_at, i.expires_at
         from invitations i
         join spaces s on s.id = i.space_id
         join profiles p on p.id = i.invited_by
        where lower(i.email) = $1 and i.status = 'pending' and i.expires_at > now()
        order by i.created_at desc`,
      [email],
    );
    return json({
      invitations: rows.map((r) => ({
        id: r.id,
        spaceId: r.space_id,
        spaceName: r.space_name,
        email: r.email,
        invitedByName: r.invited_by_name,
        status: "pending",
        createdAt: r.created_at.toISOString(),
        expiresAt: r.expires_at.toISOString(),
      })),
    });
  } catch (error) {
    return errorResponse(error);
  }
}
