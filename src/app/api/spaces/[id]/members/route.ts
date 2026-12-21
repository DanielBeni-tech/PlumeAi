import { query } from "@/server/db";
import { requireUser } from "@/server/auth";
import { requireMembership } from "@/server/access";
import { errorResponse, json, requireUuid } from "@/server/http";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const user = await requireUser();
    const spaceId = requireUuid((await ctx.params).id, "identifiant d'espace");
    await requireMembership(user.id, spaceId);
    const members = await query<{ user_id: string; name: string; email: string; role: string; joined_at: Date }>(
      `select m.user_id, p.name, p.email, m.role, m.joined_at
         from space_members m join profiles p on p.id = m.user_id
        where m.space_id = $1 order by m.joined_at asc`,
      [spaceId],
    );
    return json({
      members: members.map((m) => ({
        userId: m.user_id,
        name: m.name,
        email: m.email,
        role: m.role,
        joinedAt: m.joined_at.toISOString(),
      })),
    });
  } catch (error) {
    return errorResponse(error);
  }
}
