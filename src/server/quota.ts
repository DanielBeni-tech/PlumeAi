import { withTransaction } from "./db";
import { ApiError } from "./http";

export function quotaLimit(): number {
  const raw = Number(process.env.QUOTA_MONTHLY_LIMIT ?? 50);
  return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 50;
}

export function currentPeriod(now = new Date()): string {
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function periodEnd(now = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1));
}

export async function getUsage(userId: string): Promise<{ used: number; limit: number; remaining: number; period: string; resetsAt: string }> {
  const period = currentPeriod();
  const { query } = await import("./db");
  const rows = await query<{ used: number }>(
    "select used from usage_counter where user_id = $1 and period = $2",
    [userId, period],
  );
  const used = rows[0]?.used ?? 0;
  const limit = quotaLimit();
  return { used, limit, remaining: Math.max(0, limit - used), period, resetsAt: periodEnd().toISOString() };
}

/**
 * Réserve une unité de quota de façon atomique (pas de dépassement en cas de requêtes parallèles).
 * Renvoie la période réservée, à rembourser via refundUsage si l'extraction échoue.
 */
export async function reserveUsage(userId: string): Promise<string> {
  const period = currentPeriod();
  const limit = quotaLimit();
  return withTransaction(async (client) => {
    const result = await client.query<{ used: number }>(
      `insert into usage_counter (user_id, period, used) values ($1, $2, 1)
       on conflict (user_id, period) do update
         set used = usage_counter.used + 1
         where usage_counter.used < $3
       returning used`,
      [userId, period, limit],
    );
    if (!result.rows[0]) {
      throw new ApiError(402, "quota_exceeded", "Votre quota mensuel de feuilles est atteint.");
    }
    return period;
  });
}

export async function refundUsage(userId: string, period: string): Promise<void> {
  const { query } = await import("./db");
  await query(
    "update usage_counter set used = greatest(used - 1, 0) where user_id = $1 and period = $2",
    [userId, period],
  );
}
