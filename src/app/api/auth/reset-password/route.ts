import { withTransaction } from "@/server/db";
import { hashPassword, hashToken, validatePassword } from "@/server/auth";
import { ApiError, assertSameOrigin, errorResponse, json, readJson } from "@/server/http";

export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
    const body = await readJson(req);
    const token = typeof body.token === "string" ? body.token : "";
    if (!token) throw new ApiError(400, "invalid_input", "Jeton de réinitialisation manquant.");
    const password = validatePassword(body.password);

    await withTransaction(async (client) => {
      const res = await client.query<{ user_id: string }>(
        `select user_id from password_resets
          where token_hash = $1 and used_at is null and expires_at > now()
          for update`,
        [hashToken(token)],
      );
      if (!res.rows[0]) throw new ApiError(400, "invalid_input", "Ce lien de réinitialisation est invalide ou expiré.");
      const userId = res.rows[0].user_id;
      await client.query("update profiles set password_hash = $2 where id = $1", [userId, hashPassword(password)]);
      await client.query("update password_resets set used_at = now() where token_hash = $1", [hashToken(token)]);
      // Toutes les sessions existantes sont invalidées après un changement de mot de passe.
      await client.query("delete from sessions where user_id = $1", [userId]);
    });
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
