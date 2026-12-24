import { query } from "@/server/db";
import { requireUser } from "@/server/auth";
import { audit } from "@/server/access";
import { ApiError, assertSameOrigin, errorResponse, json, rateLimit, readJson } from "@/server/http";

export async function GET() {
  try {
    const user = await requireUser();
    const rows = await query<{
      id: string;
      name: string;
      description: string;
      output_mode: "table" | "pages";
      owner_id: string;
      created_at: Date;
      role: "owner" | "contributor";
      sheet_count: string;
      last_activity_at: Date | null;
    }>(
      `select s.id, s.name, s.description, s.output_mode, s.owner_id, s.created_at, m.role,
              (select count(*) from sheets sh where sh.space_id = s.id)::text as sheet_count,
              greatest(s.created_at,
                       coalesce((select max(sh.updated_at) from sheets sh where sh.space_id = s.id), s.created_at),
                       m.joined_at) as last_activity_at
         from spaces s join space_members m on m.space_id = s.id
        where m.user_id = $1
        order by last_activity_at desc`,
      [user.id],
    );
    return json({
      spaces: rows.map((r) => ({
        id: r.id,
        name: r.name,
        description: r.description,
        outputMode: r.output_mode,
        ownerId: r.owner_id,
        role: r.role,
        sheetCount: Number(r.sheet_count),
        createdAt: r.created_at.toISOString(),
        lastActivityAt: r.last_activity_at ? r.last_activity_at.toISOString() : null,
      })),
    });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
    const user = await requireUser();
    await rateLimit(`space-create:${user.id}`, 30, 60 * 60 * 1000);
    const body = await readJson(req);
    const name = typeof body.name === "string" ? body.name.trim().replace(/\s+/g, " ").slice(0, 120) : "";
    if (!name) throw new ApiError(400, "invalid_input", "Indiquez un nom pour l'espace.");
    const description =
      typeof body.description === "string" ? body.description.trim().replace(/\s+/g, " ").slice(0, 500) : "";
    const modeInput = body.outputMode ?? body.output_mode;
    const outputMode = modeInput === "pages" ? "pages" : modeInput === "table" ? "table" : user.defaultOutputMode;

    const rows = await query<{ id: string }>(
      `insert into spaces (name, description, output_mode, owner_id) values ($1, $2, $3, $4) returning id`,
      [name, description, outputMode, user.id],
    );
    const spaceId = rows[0].id;
    await query("insert into space_members (space_id, user_id, role) values ($1, $2, 'owner')", [spaceId, user.id]);
    await audit(user.id, "space.create", "space", spaceId);
    return json(
      { space: { id: spaceId, name, description, outputMode, ownerId: user.id, role: "owner", sheetCount: 0 } },
      201,
    );
  } catch (error) {
    return errorResponse(error);
  }
}
