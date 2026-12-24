import { randomBytes } from "node:crypto";
import { query } from "@/server/db";
import { hashToken, isValidEmail, normalizeEmail } from "@/server/auth";
import { assertSameOrigin, errorResponse, json, readJson, clientIp, rateLimit } from "@/server/http";

/**
 * Demande de réinitialisation. La réponse est toujours la même (pas de fuite sur l'existence du compte).
 * L'envoi d'email réel reste à brancher ; en développement, le jeton est renvoyé si EXPOSE_RESET_TOKEN=true.
 */
export async function POST(req: Request) {
  try {
    assertSameOrigin(req);
    await rateLimit(`forgot:${clientIp(req)}`, 10, 15 * 60 * 1000);
    const body = await readJson(req);
    const email = typeof body.email === "string" ? normalizeEmail(body.email) : "";
    const message = "Si un compte existe pour cet email, un lien de réinitialisation a été envoyé.";
    if (!isValidEmail(email)) return json({ message });

    const users = await query<{ id: string }>("select id from profiles where lower(email) = $1", [email]);
    let resetToken: string | undefined;
    if (users[0]) {
      const token = randomBytes(32).toString("hex");
      resetToken = token;
      // Un seul jeton actif par compte : les précédents sont invalidés.
      await query("delete from password_resets where user_id = $1 and used_at is null", [users[0].id]);
      await query(
        "insert into password_resets (token_hash, user_id, expires_at) values ($1, $2, now() + interval '1 hour')",
        [hashToken(token), users[0].id],
      );
    }
    return json({
      message,
      ...(process.env.EXPOSE_RESET_TOKEN === "true" && resetToken ? { resetToken } : {}),
    });
  } catch (error) {
    return errorResponse(error);
  }
}
