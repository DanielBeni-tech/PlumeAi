import { query } from "@/server/db";
import { requireUser } from "@/server/auth";
import { audit, requireMembership, requireOwner } from "@/server/access";
import { deleteSpacePhotos } from "@/server/storage";
import { ApiError, assertSameOrigin, errorResponse, json, readJson, requireUuid } from "@/server/http";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: Request, ctx: Ctx) {
  try {
    const user = await requireUser();
    const spaceId = requireUuid((await ctx.params).id, "identifiant d'espace");
    const membership = await requireMembership(user.id, spaceId);
    const spaces = await query<{
      id: string;
      name: string;
      description: string;
      output_mode: "table" | "pages";
      owner_id: string;
      created_at: Date;
    }>("select id, name, description, output_mode, owner_id, created_at from spaces where id = $1", [spaceId]);
    if (!spaces[0]) throw new ApiError(404, "not_found", "Espace introuvable.");
    const members = await query<{ user_id: string; name: string; email: string; role: "owner" | "contributor"; joined_at: Date }>(
      `select m.user_id, p.name, p.email, m.role, m.joined_at
         from space_members m join profiles p on p.id = m.user_id
        where m.space_id = $1 order by m.joined_at asc`,
      [spaceId],
    );
    const counts = await query<{ sheet_count: string; validated_count: string; last_activity_at: Date | null }>(
      `select count(*)::text as sheet_count,
              count(*) filter (where status = 'validated')::text as validated_count,
              max(updated_at) as last_activity_at
         from sheets where space_id = $1`,
      [spaceId],
    );
    const s = spaces[0];
    return json({
      space: {
        id: s.id,
        name: s.name,
        description: s.description,
        outputMode: s.output_mode,
        ownerId: s.owner_id,
        role: membership.role,
        createdAt: s.created_at.toISOString(),
        sheetCount: Number(counts[0]?.sheet_count ?? 0),
        validatedCount: Number(counts[0]?.validated_count ?? 0),
        lastActivityAt: counts[0]?.last_activity_at ? counts[0].last_activity_at.toISOString() : null,
        members: members.map((m) => ({
          userId: m.user_id,
          name: m.name,
          email: m.email,
          role: m.role,
          joinedAt: m.joined_at.toISOString(),
        })),
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(req: Request, ctx: Ctx) {
  try {
    assertSameOrigin(req);
    const user = await requireUser();
    const spaceId = requireUuid((await ctx.params).id, "identifiant d'espace");
    const membership = await requireMembership(user.id, spaceId);
    requireOwner(membership);
    const body = await readJson(req);
    const sets: string[] = [];
    const params: unknown[] = [spaceId];
    const add = (column: string, value: unknown) => {
      params.push(value);
      sets.push(`${column} = $${params.length}`);
    };
    if (body.name !== undefined) {
      const name = typeof body.name === "string" ? body.name.trim().replace(/\s+/g, " ").slice(0, 120) : "";
      if (!name) throw new ApiError(400, "invalid_input", "Le nom ne peut pas être vide.");
      add("name", name);
    }
    if (body.description !== undefined) {
      if (typeof body.description !== "string") throw new ApiError(400, "invalid_input", "Description invalide.");
      add("description", body.description.trim().replace(/\s+/g, " ").slice(0, 500));
    }
    if (body.outputMode !== undefined) {
      if (body.outputMode !== "table" && body.outputMode !== "pages") {
        throw new ApiError(400, "invalid_input", "Mode de sortie invalide.");
      }
      add("output_mode", body.outputMode);
    }
    if (sets.length === 0) throw new ApiError(400, "invalid_input", "Aucune modification fournie.");
    const rows = await query(
      `update spaces set ${sets.join(", ")} where id = $1
       returning id, name, description, output_mode, owner_id, created_at`,
      params,
    );
    const s = rows[0];
    return json({
      space: {
        id: s.id,
        name: s.name,
        description: s.description,
        outputMode: s.output_mode,
        ownerId: s.owner_id,
        createdAt: s.created_at.toISOString(),
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(req: Request, ctx: Ctx) {
  try {
    assertSameOrigin(req);
    const user = await requireUser();
    const spaceId = requireUuid((await ctx.params).id, "identifiant d'espace");
    const membership = await requireMembership(user.id, spaceId);
    requireOwner(membership);
    await deleteSpacePhotos(spaceId);
    await query("delete from spaces where id = $1", [spaceId]);
    await audit(user.id, "space.delete", "space", spaceId);
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
