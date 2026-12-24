import { query } from "@/server/db";
import {
  destroySession,
  hashPassword,
  requireUser,
  revokeOtherSessions,
  toSessionUser,
  validatePassword,
  verifyPassword,
} from "@/server/auth";
import { getUsage } from "@/server/quota";
import { deleteSpacePhotos } from "@/server/storage";
import { ApiError, assertSameOrigin, errorResponse, json, rateLimit, readJson } from "@/server/http";

export async function GET() {
  try {
    const user = await requireUser();
    const usage = await getUsage(user.id);
    return json({ user, usage });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function PATCH(req: Request) {
  try {
    assertSameOrigin(req);
    const user = await requireUser();
    const body = await readJson(req);
    const sets: string[] = [];
    const params: unknown[] = [user.id];
    const add = (column: string, value: unknown) => {
      params.push(value);
      sets.push(`${column} = $${params.length}`);
    };
    if (body.name !== undefined) {
      const name = typeof body.name === "string" ? body.name.trim().replace(/\s+/g, " ").slice(0, 120) : "";
      if (!name) throw new ApiError(400, "invalid_input", "Le nom ne peut pas être vide.");
      add("name", name);
    }
    if (body.language !== undefined) {
      if (body.language !== "fr" && body.language !== "en") {
        throw new ApiError(400, "invalid_input", "Langue non prise en charge.");
      }
      add("language", body.language);
    }
    if (body.defaultOutputMode !== undefined) {
      if (body.defaultOutputMode !== "table" && body.defaultOutputMode !== "pages") {
        throw new ApiError(400, "invalid_input", "Mode de sortie invalide.");
      }
      add("default_output_mode", body.defaultOutputMode);
    }
    if (body.newPassword !== undefined) {
      await rateLimit(`password-change:${user.id}`, 10, 15 * 60 * 1000);
      const password = validatePassword(body.newPassword);
      const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
      if (!currentPassword) {
        throw new ApiError(400, "invalid_input", "Entrez votre mot de passe actuel.");
      }
      const current = await query<{ password_hash: string }>(
        "select password_hash from profiles where id = $1",
        [user.id],
      );
      if (!current[0] || !verifyPassword(currentPassword, current[0].password_hash)) {
        throw new ApiError(401, "unauthenticated", "Le mot de passe actuel est incorrect.");
      }
      add("password_hash", hashPassword(password));
    }
    if (sets.length === 0) throw new ApiError(400, "invalid_input", "Aucune modification fournie.");
    const rows = await query<{
      id: string;
      email: string;
      name: string;
      language: "fr" | "en";
      default_output_mode: "table" | "pages";
      created_at: Date;
    }>(
      `update profiles set ${sets.join(", ")} where id = $1
       returning id, email, name, language, default_output_mode, created_at`,
      params,
    );
    if (body.newPassword !== undefined) await revokeOtherSessions(user.id);
    return json({ user: toSessionUser(rows[0]) });
  } catch (error) {
    return errorResponse(error);
  }
}

/** Supprime le compte et toutes ses données (cascade sur espaces possédés, feuilles, lignes, exports). */
export async function DELETE(req: Request) {
  try {
    assertSameOrigin(req);
    const user = await requireUser();
    const body = await readJson(req);
    if (body.confirm !== user.email) {
      throw new ApiError(400, "invalid_input", "Confirmez la suppression avec l'adresse email de votre compte.");
    }
    const owned = await query<{ id: string }>("select id from spaces where owner_id = $1", [user.id]);
    for (const space of owned) await deleteSpacePhotos(space.id);
    // Les espaces possédés sont supprimés ; les espaces partagés restent aux autres membres.
    await query("delete from spaces where owner_id = $1", [user.id]);
    await query("delete from profiles where id = $1", [user.id]);
    await destroySession();
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
