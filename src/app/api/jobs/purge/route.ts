import { query } from "@/server/db";
import { ApiError, errorResponse, json } from "@/server/http";

/**
 * Tâche de purge périodique (à appeler par un cron avec l'en-tête
 * `Authorization: Bearer $CRON_SECRET`). Supprime exports expirés, sessions expirées,
 * jetons de réinitialisation usagés et invitations expirées.
 */
export async function POST(req: Request) {
  try {
    const secret = process.env.CRON_SECRET;
    if (!secret || secret.length < 16) {
      throw new ApiError(503, "unavailable", "La tâche de purge n'est pas configurée.");
    }
    const header = req.headers.get("authorization") ?? "";
    if (header !== `Bearer ${secret}`) {
      throw new ApiError(401, "unauthenticated", "Non autorisé.");
    }
    const exports = await query("delete from exports where expires_at <= now() returning id");
    const sessions = await query("delete from sessions where expires_at <= now() returning user_id");
    const resets = await query(
      "delete from password_resets where expires_at <= now() or used_at is not null returning user_id",
    );
    await query(
      "update invitations set status = 'expired' where status = 'pending' and expires_at <= now()",
    );
    const invitations = await query(
      "delete from invitations where status in ('expired', 'revoked', 'declined', 'accepted') and responded_at < now() - interval '90 days' returning id",
    );
    const rateLimits = await query("delete from rate_limits where reset_at <= now() returning bucket_key");
    return json({
      ok: true,
      purged: {
        exports: exports.length,
        sessions: sessions.length,
        passwordResets: resets.length,
        invitations: invitations.length,
        rateLimits: rateLimits.length,
      },
    });
  } catch (error) {
    return errorResponse(error);
  }
}
