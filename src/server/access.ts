import { query } from "./db";
import { ApiError } from "./http";

export type Role = "owner" | "contributor";

export type Membership = { spaceId: string; role: Role; ownerId: string };

/**
 * Renvoie l'appartenance de l'utilisateur à l'espace.
 * Un non-membre reçoit 404 pour ne pas révéler l'existence de l'espace.
 */
export async function requireMembership(userId: string, spaceId: string): Promise<Membership> {
  const rows = await query<{ role: Role; owner_id: string }>(
    `select m.role, s.owner_id
       from space_members m join spaces s on s.id = m.space_id
      where m.space_id = $1 and m.user_id = $2`,
    [spaceId, userId],
  );
  if (!rows[0]) throw new ApiError(404, "not_found", "Espace introuvable.");
  return { spaceId, role: rows[0].role, ownerId: rows[0].owner_id };
}

export function requireOwner(membership: Membership): void {
  if (membership.role !== "owner") {
    throw new ApiError(403, "forbidden", "Seul le propriétaire peut faire cette action.");
  }
}

export type SheetAccess = {
  id: string;
  spaceId: string;
  authorId: string;
  status: "uploaded" | "processing" | "needs_review" | "validated" | "failed";
  role: Role;
};

/**
 * Charge une feuille et vérifie que l'utilisateur est membre de son espace.
 * `edit` exige le rôle auteur ou propriétaire (PRD, section 7).
 */
export async function requireSheetAccess(
  userId: string,
  sheetId: string,
  edit = false,
): Promise<SheetAccess> {
  const rows = await query<{
    id: string;
    space_id: string;
    author_id: string;
    status: SheetAccess["status"];
    role: Role;
  }>(
    `select sh.id, sh.space_id, sh.author_id, sh.status, m.role
       from sheets sh join space_members m on m.space_id = sh.space_id and m.user_id = $2
      where sh.id = $1`,
    [sheetId, userId],
  );
  const row = rows[0];
  if (!row) throw new ApiError(404, "not_found", "Feuille introuvable.");
  if (edit && row.role !== "owner" && row.author_id !== userId) {
    throw new ApiError(403, "forbidden", "Seul l'auteur ou le propriétaire peut modifier cette feuille.");
  }
  return { id: row.id, spaceId: row.space_id, authorId: row.author_id, status: row.status, role: row.role };
}

export async function audit(
  userId: string | null,
  action: string,
  targetType: string | null,
  targetId: string | null,
  metadata: Record<string, unknown> = {},
): Promise<void> {
  // Jamais de contenu extrait dans le journal : identifiants et actions seulement.
  await query(
    "insert into audit_log (user_id, action, target_type, target_id, metadata) values ($1, $2, $3, $4, $5)",
    [userId, action, targetType, targetId, JSON.stringify(metadata)],
  );
}
