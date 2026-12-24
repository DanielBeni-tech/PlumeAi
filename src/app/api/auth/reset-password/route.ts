import { batch, query } from "@/server/db";
import { hashPassword, hashToken, validatePassword } from "@/server/auth";
import { ApiError, assertSameOrigin, errorResponse, json, readJson } from "@/server/http";

export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
    const body = await readJson(req);
    const token = typeof body.token === "string" ? body.token : "";
    if (!token) throw new ApiError(400, "invalid_input", "Jeton de réinitialisation manquant.");
    const password = validatePassword(body.password);

    // Consommation atomique du jeton : deux requêtes simultanées ne peuvent pas l'utiliser deux fois.
    const res = await query<{ user_id: string }>(
      `update password_resets set used_at = now()
        where token_hash = $1 and used_at is null and expires_at > now()
        returning user_id`,
      [hashToken(token)],
    );
    if (!res[0]) throw new ApiError(400, "invalid_input", "Ce lien de réinitialisation est invalide ou expiré.");
    const userId = res[0].user_id;
    await batch([
      { text: "update profiles set password_hash = $2 where id = $1", params: [userId, hashPassword(password)] },
      // Toutes les sessions existantes sont invalidées après un changement de mot de passe.
      { text: "delete from sessions where user_id = $1", params: [userId] },
    ]);
    return json({ ok: true });
  } catch (error) {
    return errorResponse(error);
  }
}
