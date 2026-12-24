import { query } from "./db";
import type { InvitationStatus, OutputMode, Role, SheetStatus } from "@/lib/types";

/** Lectures serveur pour les pages (l'appartenance est toujours contrôlée par l'identifiant utilisateur). */

export type SpaceSummaryView = {
  id: string;
  name: string;
  description: string;
  outputMode: OutputMode;
  ownerId: string;
  role: Role;
  sheetCount: number;
  createdAt: string;
  lastActivityAt: string | null;
};

export type MemberView = { userId: string; name: string; email: string; role: Role; joinedAt: string };

export type SpaceDetailView = {
  id: string;
  name: string;
  description: string;
  outputMode: OutputMode;
  ownerId: string;
  role: Role;
  createdAt: string;
  sheetCount: number;
  validatedCount: number;
  members: MemberView[];
};

export type SheetListItem = {
  id: string;
  spaceId: string;
  title: string;
  kind: "list" | "table";
  status: SheetStatus;
  authorId: string;
  authorName: string;
  createdAt: string;
  updatedAt: string;
  validatedAt: string | null;
  lineCount: number;
  doubtCount: number;
};

export type ReceivedInvitationView = {
  id: string;
  spaceId: string;
  spaceName: string;
  email: string;
  invitedByName: string;
  status: "pending";
  createdAt: string;
  expiresAt: string;
};

export type SpaceInvitationView = {
  id: string;
  email: string;
  role: Role;
  status: InvitationStatus;
  createdAt: string;
  expiresAt: string;
};

export async function listSpaceSummaries(userId: string): Promise<SpaceSummaryView[]> {
  const rows = await query<{
    id: string;
    name: string;
    description: string;
    output_mode: OutputMode;
    owner_id: string;
    created_at: Date;
    role: Role;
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
    [userId],
  );
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    description: r.description,
    outputMode: r.output_mode,
    ownerId: r.owner_id,
    role: r.role,
    sheetCount: Number(r.sheet_count),
    createdAt: r.created_at.toISOString(),
    lastActivityAt: r.last_activity_at ? r.last_activity_at.toISOString() : null,
  }));
}

export async function getSpaceDetail(userId: string, spaceId: string): Promise<SpaceDetailView | null> {
  const spaces = await query<{
    id: string;
    name: string;
    description: string;
    output_mode: OutputMode;
    owner_id: string;
    created_at: Date;
    role: Role;
  }>(
    `select s.id, s.name, s.description, s.output_mode, s.owner_id, s.created_at, m.role
       from spaces s join space_members m on m.space_id = s.id and m.user_id = $2
      where s.id = $1`,
    [spaceId, userId],
  );
  const s = spaces[0];
  if (!s) return null;

  const members = await query<{ user_id: string; name: string; email: string; role: Role; joined_at: Date }>(
    `select m.user_id, p.name, p.email, m.role, m.joined_at
       from space_members m join profiles p on p.id = m.user_id
      where m.space_id = $1 order by m.joined_at asc`,
    [spaceId],
  );
  const counts = await query<{ sheet_count: string; validated_count: string }>(
    `select count(*)::text as sheet_count,
            count(*) filter (where status = 'validated')::text as validated_count
       from sheets where space_id = $1`,
    [spaceId],
  );
  return {
    id: s.id,
    name: s.name,
    description: s.description,
    outputMode: s.output_mode,
    ownerId: s.owner_id,
    role: s.role,
    createdAt: s.created_at.toISOString(),
    sheetCount: Number(counts[0]?.sheet_count ?? 0),
    validatedCount: Number(counts[0]?.validated_count ?? 0),
    members: members.map((m) => ({
      userId: m.user_id,
      name: m.name,
      email: m.email,
      role: m.role,
      joinedAt: m.joined_at.toISOString(),
    })),
  };
}

async function isMember(userId: string, spaceId: string): Promise<boolean> {
  const rows = await query("select 1 from space_members where space_id = $1 and user_id = $2", [spaceId, userId]);
  return Boolean(rows[0]);
}

const SHEET_LIST_SQL = `
  select sh.id, sh.space_id, sh.title, sh.kind, sh.status, sh.author_id, p.name as author_name,
         sh.created_at, sh.updated_at, sh.validated_at,
         (select count(*) from sheet_rows r where r.sheet_id = sh.id)::text as line_count,
         (select count(*) from sheet_rows r where r.sheet_id = sh.id and r.doubt)::text as doubt_count
    from sheets sh join profiles p on p.id = sh.author_id
   where sh.space_id = $1
   order by sh.created_at desc`;

type SheetListDb = {
  id: string;
  space_id: string;
  title: string;
  kind: "list" | "table";
  status: SheetStatus;
  author_id: string;
  author_name: string;
  created_at: Date;
  updated_at: Date;
  validated_at: Date | null;
  line_count: string;
  doubt_count: string;
};

function toSheetListItem(row: SheetListDb): SheetListItem {
  return {
    id: row.id,
    spaceId: row.space_id,
    title: row.title,
    kind: row.kind,
    status: row.status,
    authorId: row.author_id,
    authorName: row.author_name,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
    validatedAt: row.validated_at ? row.validated_at.toISOString() : null,
    lineCount: Number(row.line_count),
    doubtCount: Number(row.doubt_count),
  };
}

export async function listSheetsForSpace(userId: string, spaceId: string): Promise<SheetListItem[] | null> {
  if (!(await isMember(userId, spaceId))) return null;
  const rows = await query<SheetListDb>(SHEET_LIST_SQL, [spaceId]);
  return rows.map(toSheetListItem);
}

export async function listMyInvitations(userId: string): Promise<ReceivedInvitationView[]> {
  await query("update invitations set status = 'expired' where status = 'pending' and expires_at <= now()");
  const rows = await query<{
    id: string;
    space_id: string;
    space_name: string;
    email: string;
    invited_by_name: string;
    created_at: Date;
    expires_at: Date;
  }>(
    `select i.id, i.space_id, s.name as space_name, i.email, p.name as invited_by_name, i.created_at, i.expires_at
       from invitations i
       join spaces s on s.id = i.space_id
       join profiles p on p.id = i.invited_by
      where lower(i.email) = (select lower(email) from profiles where id = $1)
        and i.status = 'pending' and i.expires_at > now()
      order by i.created_at desc`,
    [userId],
  );
  return rows.map((r) => ({
    id: r.id,
    spaceId: r.space_id,
    spaceName: r.space_name,
    email: r.email,
    invitedByName: r.invited_by_name,
    status: "pending" as const,
    createdAt: r.created_at.toISOString(),
    expiresAt: r.expires_at.toISOString(),
  }));
}

/** Invitations d'un espace (propriétaire seulement) ; renvoie null sinon. */
export async function listSpaceInvitations(userId: string, spaceId: string): Promise<SpaceInvitationView[] | null> {
  const rows = await query<{ role: Role }>(
    "select role from space_members where space_id = $1 and user_id = $2",
    [spaceId, userId],
  );
  if (rows[0]?.role !== "owner") return null;
  await query(
    "update invitations set status = 'expired' where space_id = $1 and status = 'pending' and expires_at <= now()",
    [spaceId],
  );
  const invitations = await query<{
    id: string;
    email: string;
    role: Role;
    status: InvitationStatus;
    created_at: Date;
    expires_at: Date;
  }>(
    `select id, email, role, status, created_at, expires_at
       from invitations where space_id = $1 and status = 'pending' order by created_at desc`,
    [spaceId],
  );
  return invitations.map((r) => ({
    id: r.id,
    email: r.email,
    role: r.role,
    status: r.status,
    createdAt: r.created_at.toISOString(),
    expiresAt: r.expires_at.toISOString(),
  }));
}

export type SearchGroup = {
  space: { id: string; name: string; role: Role };
  sheets: SheetListItem[];
};

export type SearchRowMatch = {
  rowId: string;
  sheetId: string;
  sheetTitle: string;
  spaceId: string;
  spaceName: string;
  cells: string[];
};

export type SearchResult = { groups: SearchGroup[]; rows: SearchRowMatch[] };

/** Recherche dans les espaces de l'utilisateur : nom d'espace, titre de feuille, auteur, contenu des lignes. */
export async function searchForUser(userId: string, rawQuery: string): Promise<SearchResult> {
  const q = rawQuery.trim().replace(/\s+/g, " ").slice(0, 100);
  const spaces = await listSpaceSummaries(userId);
  const pattern = `%${q.replace(/[\\%_]/g, (m) => `\\${m}`)}%`;

  let rowMatches: SearchRowMatch[] = [];
  let matchedRowSheetIds = new Set<string>();
  if (q.length >= 2) {
    const rows = await query<{
      id: string;
      sheet_id: string;
      space_id: string;
      space_name: string;
      sheet_title: string;
      cells: string[];
    }>(
      `select r.id, r.sheet_id, sh.space_id, s.name as space_name, sh.title as sheet_title, r.cells
         from sheet_rows r
         join sheets sh on sh.id = r.sheet_id
         join spaces s on s.id = sh.space_id
         join space_members m on m.space_id = sh.space_id and m.user_id = $2
        where lower(r.cells::text) like lower($1) escape '\\'
        order by r.updated_at desc
        limit 20`,
      [pattern, userId],
    );
    rowMatches = rows.map((r) => ({
      rowId: r.id,
      sheetId: r.sheet_id,
      sheetTitle: r.sheet_title,
      spaceId: r.space_id,
      spaceName: r.space_name,
      cells: r.cells,
    }));
    matchedRowSheetIds = new Set(rowMatches.map((r) => r.sheetId));
  }

  const needle = q.toLowerCase();
  const groups: SearchGroup[] = [];
  for (const space of spaces) {
    if (q.length === 0) {
      const sheets = (await listSheetsForSpace(userId, space.id)) ?? [];
      groups.push({ space: { id: space.id, name: space.name, role: space.role }, sheets });
      continue;
    }
    if (q.length < 2) continue;
    const spaceMatches = space.name.toLowerCase().includes(needle);
    const allSheets = (await listSheetsForSpace(userId, space.id)) ?? [];
    const sheets = allSheets.filter(
      (sheet) =>
        spaceMatches ||
        sheet.title.toLowerCase().includes(needle) ||
        sheet.authorName.toLowerCase().includes(needle) ||
        matchedRowSheetIds.has(sheet.id),
    );
    if (spaceMatches || sheets.length > 0) {
      groups.push({ space: { id: space.id, name: space.name, role: space.role }, sheets });
    }
  }
  return { groups, rows: rowMatches };
}
