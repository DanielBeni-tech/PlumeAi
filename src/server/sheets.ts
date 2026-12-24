import { randomUUID } from "node:crypto";
import { batch, query, type DbStatement } from "./db";
import { ApiError } from "./http";
import { audit, requireSheetAccess, type SheetAccess } from "./access";
import { editSheetWithAI, extractSheet } from "./ai";
import { refundUsage, reserveUsage, getUsage } from "./quota";
import {
  deletePhoto,
  extForMime,
  makeSignedParams,
  photoPayload,
  photoPath,
  readPhoto,
  uploadPayload,
} from "./storage";

type SheetRowDb = {
  id: string;
  space_id: string;
  title: string;
  kind: "list" | "table";
  status: SheetAccess["status"];
  author_id: string;
  author_name?: string;
  columns: string[];
  photo_path: string | null;
  photo_mime: string | null;
  failure_reason: string | null;
  created_at: Date;
  updated_at: Date;
  validated_at: Date | null;
};

type RowDb = {
  id: string;
  position: number;
  cells: string[];
  confidence: number | null;
  doubt: boolean;
};

export function photoUrlFor(sheetId: string): string {
  const { exp, sig } = makeSignedParams((e) => photoPayload(sheetId, e));
  return `/api/photos/${sheetId}?exp=${exp}&sig=${sig}`;
}

export function uploadUrlFor(sheetId: string, spaceId: string): string {
  const { exp, sig } = makeSignedParams((e) => uploadPayload(sheetId, spaceId, e));
  return `/api/uploads/${sheetId}?exp=${exp}&sig=${sig}`;
}

export function serializeRow(row: RowDb) {
  return {
    id: row.id,
    position: row.position,
    cells: row.cells,
    confidence: row.confidence,
    doubt: row.doubt,
  };
}

export function serializeSheet(sheet: SheetRowDb, rows: RowDb[]) {
  const hasPhoto = Boolean(sheet.photo_path);
  return {
    id: sheet.id,
    spaceId: sheet.space_id,
    title: sheet.title,
    kind: sheet.kind,
    status: sheet.status,
    authorId: sheet.author_id,
    ...(sheet.author_name ? { authorName: sheet.author_name } : {}),
    columns: sheet.columns,
    hasPhoto,
    photoUrl: hasPhoto ? photoUrlFor(sheet.id) : null,
    failureReason: sheet.failure_reason,
    createdAt: sheet.created_at.toISOString(),
    updatedAt: sheet.updated_at.toISOString(),
    validatedAt: sheet.validated_at ? sheet.validated_at.toISOString() : null,
    rows: rows.map(serializeRow),
  };
}

async function fetchRows(sheetId: string): Promise<RowDb[]> {
  return query<RowDb>(
    "select id, position, cells, confidence, doubt from sheet_rows where sheet_id = $1 order by position asc, id asc",
    [sheetId],
  );
}

type RowInsert = {
  id?: string;
  position: number;
  cells: string[];
  confidence: number | null;
  doubt: boolean;
};

/**
 * Prépare les insertions de lignes par paquets de 13 (91 paramètres au maximum),
 * sous la limite de 100 paramètres liés par requête de D1.
 */
function insertRowsStatements(sheetId: string, rows: RowInsert[], userId: string): DbStatement[] {
  const statements: DbStatement[] = [];
  const chunkSize = 13;
  for (let start = 0; start < rows.length; start += chunkSize) {
    const chunk = rows.slice(start, start + chunkSize);
    const params: unknown[] = [];
    const tuples = chunk.map((row, i) => {
      const base = i * 7;
      params.push(
        row.id ?? randomUUID(),
        sheetId,
        row.position,
        JSON.stringify(row.cells),
        row.confidence,
        row.doubt,
        userId,
      );
      return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5}, $${base + 6}, $${base + 7})`;
    });
    statements.push({
      text: `insert into sheet_rows (id, sheet_id, position, cells, confidence, doubt, updated_by) values ${tuples.join(", ")}`,
      params,
    });
  }
  return statements;
}

export async function loadSheetDetail(userId: string, sheetId: string) {
  const access = await requireSheetAccess(userId, sheetId);
  const sheets = await query<SheetRowDb>(
    `select sh.id, sh.space_id, sh.title, sh.kind, sh.status, sh.author_id, p.name as author_name,
            sh.columns, sh.photo_path, sh.photo_mime, sh.failure_reason, sh.created_at, sh.updated_at, sh.validated_at
       from sheets sh join profiles p on p.id = sh.author_id
      where sh.id = $1`,
    [sheetId],
  );
  if (!sheets[0]) throw new ApiError(404, "not_found", "Feuille introuvable.");
  const rows = await fetchRows(sheetId);
  const spaces = await query<{ name: string }>("select name from spaces where id = $1", [access.spaceId]);
  const canEdit = access.role === "owner" || access.authorId === userId;
  return { ...serializeSheet(sheets[0], rows), spaceName: spaces[0]?.name ?? "", role: access.role, canEdit };
}

/** Crée une feuille en statut « uploaded » et renvoie l'URL de téléversement signée. */
export async function createSheet(
  userId: string,
  spaceId: string,
  input: { title: string; kind: "list" | "table"; mime: string; bytes: number },
) {
  const sheets = await query<{ id: string }>(
    `insert into sheets (space_id, title, kind, status, author_id)
     values ($1, $2, $3, 'uploaded', $4) returning id`,
    [spaceId, input.title, input.kind, userId],
  );
  const sheetId = sheets[0].id;
  await audit(userId, "sheet.create", "sheet", sheetId, { spaceId });
  return {
    sheetId,
    uploadUrl: uploadUrlFor(sheetId, spaceId),
    expiresIn: 300,
    maxBytes: 8 * 1024 * 1024,
  };
}

async function failExtraction(
  sheetId: string,
  userId: string,
  period: string | null,
  reason: string,
): Promise<void> {
  if (period) await refundUsage(userId, period);
  await query(
    "update sheets set status = 'failed', failure_reason = $2, updated_at = now() where id = $1",
    [sheetId, reason],
  );
}

/**
 * Lance la lecture IA d'une feuille (statut uploaded ou failed).
 * Le quota est réservé avant l'appel puis remboursé si la lecture échoue.
 */
export async function runExtraction(userId: string, sheetId: string) {
  const access = await requireSheetAccess(userId, sheetId, true);
  if (access.status === "processing") {
    throw new ApiError(409, "conflict", "La lecture de cette feuille est déjà en cours.");
  }
  if (access.status === "needs_review" || access.status === "validated") {
    throw new ApiError(409, "conflict", "Cette feuille a déjà été lue.");
  }
  const sheets = await query<{
    photo_path: string | null;
    photo_mime: string | null;
    photo_uploaded_at: Date | null;
  }>("select photo_path, photo_mime, photo_uploaded_at from sheets where id = $1", [sheetId]);
  const sheet = sheets[0];
  if (!sheet?.photo_path || !sheet.photo_uploaded_at) {
    throw new ApiError(409, "conflict", "Aucune photo n'a été téléversée pour cette feuille.");
  }
  const image = await readPhoto(sheet.photo_path);
  if (!image) {
    await failExtraction(sheetId, userId, null, "photo_missing");
    throw new ApiError(409, "conflict", "La photo de cette feuille est introuvable. Reprenez la photo.");
  }
  const mime = sheet.photo_mime ?? "image/jpeg";

  // Passage en « processing » conditionnel : évite deux lectures simultanées.
  const locked = await query<{ id: string }>(
    "update sheets set status = 'processing', failure_reason = null, updated_at = now() where id = $1 and status in ('uploaded', 'failed') returning id",
    [sheetId],
  );
  if (!locked[0]) throw new ApiError(409, "conflict", "Cette feuille est déjà en cours de lecture.");

  let period: string | null = null;
  try {
    period = await reserveUsage(userId);
    const extraction = await extractSheet(image, mime);
    const statements: DbStatement[] = [{ text: "delete from sheet_rows where sheet_id = $1", params: [sheetId] }];
    statements.push(
      ...insertRowsStatements(
        sheetId,
        extraction.rows.map((row, i) => ({
          position: i,
          cells: row.cells,
          confidence: row.confidence,
          doubt: row.doubt,
        })),
        userId,
      ),
    );
    statements.push({
      text: `update sheets set status = 'needs_review', kind = $2, columns = $3,
                title = coalesce($4, title), failure_reason = null, updated_at = now()
          where id = $1`,
      params: [sheetId, extraction.kind, JSON.stringify(extraction.columns), extraction.title],
    });
    await batch(statements);
    await audit(userId, "sheet.extract", "sheet", sheetId, { rows: extraction.rows.length });
    return loadSheetDetail(userId, sheetId);
  } catch (error) {
    if (error instanceof ApiError && error.code === "unreadable_image") {
      await failExtraction(sheetId, userId, period, "unreadable_image");
    } else if (error instanceof ApiError && error.code === "quota_exceeded") {
      // Rien n'a été réservé : la feuille reste téléversée pour être relancée plus tard.
      await query("update sheets set status = 'uploaded', updated_at = now() where id = $1", [sheetId]);
    } else {
      await failExtraction(sheetId, userId, period, "ai_unavailable");
    }
    throw error;
  }
}

/** Valide la feuille : statut « validated » et suppression définitive de la photo. */
export async function validateSheet(userId: string, sheetId: string) {
  const access = await requireSheetAccess(userId, sheetId, true);
  if (access.status !== "needs_review") {
    throw new ApiError(409, "conflict", "Seule une feuille à corriger peut être validée.");
  }
  const rows = await query<{ photo_path: string | null }>("select photo_path from sheets where id = $1", [sheetId]);
  await query(
    `update sheets set status = 'validated', validated_at = now(),
            image_deleted_at = case when photo_path is not null then now() else image_deleted_at end,
            photo_path = null, photo_mime = null, photo_bytes = null, updated_at = now()
      where id = $1`,
    [sheetId],
  );
  await deletePhoto(rows[0]?.photo_path ?? null);
  await audit(userId, "sheet.validate", "sheet", sheetId);
  return loadSheetDetail(userId, sheetId);
}

/** Enregistre en lot les lignes corrigées (remplace les lignes de la feuille). */
export async function replaceRows(
  userId: string,
  sheetId: string,
  body: { columns?: unknown; rows?: unknown },
) {
  const access = await requireSheetAccess(userId, sheetId, true);
  if (access.status !== "needs_review" && access.status !== "validated") {
    throw new ApiError(409, "conflict", "Cette feuille ne peut pas être modifiée dans son état actuel.");
  }
  if (!Array.isArray(body.rows)) throw new ApiError(400, "invalid_input", "Le champ « rows » doit être une liste.");

  const sheets = await query<{ columns: string[] }>("select columns from sheets where id = $1", [sheetId]);
  let columns = sheets[0]?.columns ?? ["Nom"];
  if (body.columns !== undefined) {
    if (!Array.isArray(body.columns)) throw new ApiError(400, "invalid_input", "Le champ « columns » doit être une liste.");
    const cleaned = body.columns.map((c) => (typeof c === "string" ? c.trim().slice(0, 80) : "")).filter(Boolean).slice(0, 30);
    if (cleaned.length === 0) throw new ApiError(400, "invalid_input", "Il faut au moins une colonne.");
    columns = cleaned;
  }

  const prepared: { id: string | null; position: number; cells: string[] }[] = [];
  for (let i = 0; i < body.rows.length; i += 1) {
    const raw = body.rows[i] as Record<string, unknown> | null;
    if (!raw || typeof raw !== "object" || !Array.isArray(raw.cells)) {
      throw new ApiError(400, "invalid_input", "Chaque ligne doit contenir une liste « cells ».");
    }
    const cells = columns.map((_, c) => {
      const v = raw.cells instanceof Array ? raw.cells[c] : "";
      return typeof v === "string" ? v.normalize("NFC").replace(/\s+/g, " ").trim().slice(0, 500) : "";
    });
    if (cells.every((c) => c === "")) continue;
    prepared.push({ id: typeof raw.id === "string" ? raw.id : null, position: i, cells });
  }
  if (prepared.length > 500) throw new ApiError(400, "invalid_input", "Trop de lignes (500 maximum).");

  const existing = await query<{ id: string; cells: string[]; confidence: number | null; doubt: boolean }>(
    "select id, cells, confidence, doubt from sheet_rows where sheet_id = $1",
    [sheetId],
  );
  const previous = new Map(existing.map((r) => [r.id, r]));

  const inserts: RowInsert[] = prepared.map((row) => {
    const prev = row.id ? previous.get(row.id) : undefined;
    if (prev) {
      // Ligne existante : on garde son identifiant, sa confiance et son doute si le texte n'a pas changé.
      const unchanged =
        prev.cells.length === row.cells.length && prev.cells.every((cell, i) => cell === row.cells[i]);
      return {
        id: prev.id,
        position: row.position,
        cells: row.cells,
        confidence: unchanged ? prev.confidence : null,
        doubt: unchanged ? prev.doubt : false,
      };
    }
    return { position: row.position, cells: row.cells, confidence: null, doubt: false };
  });
  await batch([
    { text: "delete from sheet_rows where sheet_id = $1", params: [sheetId] },
    ...insertRowsStatements(sheetId, inserts, userId),
    {
      text: "update sheets set columns = $2, updated_at = now() where id = $1",
      params: [sheetId, JSON.stringify(columns)],
    },
  ]);
  return loadSheetDetail(userId, sheetId);
}

/** Demande à l'IA de modifier la feuille (titre, colonnes, lignes) selon une consigne libre. */
export async function askSheetAI(userId: string, sheetId: string, instructionInput: unknown) {
  const access = await requireSheetAccess(userId, sheetId, true);
  if (access.status !== "needs_review" && access.status !== "validated") {
    throw new ApiError(409, "conflict", "Cette feuille ne peut pas être modifiée dans son état actuel.");
  }
  const instruction = typeof instructionInput === "string" ? instructionInput.trim().slice(0, 1000) : "";
  if (!instruction) throw new ApiError(400, "invalid_input", "Décrivez la modification souhaitée.");

  const sheets = await query<{ title: string; columns: string[] }>(
    "select title, columns from sheets where id = $1",
    [sheetId],
  );
  if (!sheets[0]) throw new ApiError(404, "not_found", "Feuille introuvable.");
  const currentRows = await fetchRows(sheetId);
  const edit = await editSheetWithAI({
    title: sheets[0].title,
    columns: sheets[0].columns ?? ["Nom"],
    rows: currentRows.map((row) => row.cells),
    instruction,
  });
  const title = edit.title || sheets[0].title;

  const editStatements: DbStatement[] = [{ text: "delete from sheet_rows where sheet_id = $1", params: [sheetId] }];
  editStatements.push(
    ...insertRowsStatements(
      sheetId,
      edit.rows.map((cells, i) => ({ position: i, cells, confidence: null, doubt: false })),
      userId,
    ),
  );
  editStatements.push({
    text: "update sheets set title = $2, columns = $3, kind = $4, updated_at = now() where id = $1",
    params: [sheetId, title, JSON.stringify(edit.columns), edit.kind],
  });
  await batch(editStatements);
  await audit(userId, "sheet.ai_edit", "sheet", sheetId, { rows: edit.rows.length });
  return { sheet: await loadSheetDetail(userId, sheetId), summary: edit.summary };
}

export async function updateRow(userId: string, rowId: string, cellsInput: unknown) {
  const rows = await query<{ sheet_id: string }>("select sheet_id from sheet_rows where id = $1", [rowId]);
  if (!rows[0]) throw new ApiError(404, "not_found", "Ligne introuvable.");
  const sheetId = rows[0].sheet_id;
  const access = await requireSheetAccess(userId, sheetId, true);
  if (access.status !== "needs_review" && access.status !== "validated") {
    throw new ApiError(409, "conflict", "Cette feuille ne peut pas être modifiée dans son état actuel.");
  }
  if (!Array.isArray(cellsInput)) throw new ApiError(400, "invalid_input", "Le champ « cells » doit être une liste.");
  const sheet = await query<{ columns: string[] }>("select columns from sheets where id = $1", [sheetId]);
  const columns = sheet[0]?.columns ?? ["Nom"];
  const cells = columns.map((_, c) => {
    const v = cellsInput[c];
    return typeof v === "string" ? v.normalize("NFC").replace(/\s+/g, " ").trim().slice(0, 500) : "";
  });
  const updated = await query<RowDb>(
    `update sheet_rows set cells = $2, doubt = false, updated_by = $3, updated_at = now()
      where id = $1 returning id, position, cells, confidence, doubt`,
    [rowId, JSON.stringify(cells), userId],
  );
  await query("update sheets set updated_at = now() where id = $1", [sheetId]);
  return serializeRow(updated[0]);
}

export async function deleteRow(userId: string, rowId: string) {
  const rows = await query<{ sheet_id: string }>("select sheet_id from sheet_rows where id = $1", [rowId]);
  if (!rows[0]) throw new ApiError(404, "not_found", "Ligne introuvable.");
  const sheetId = rows[0].sheet_id;
  const access = await requireSheetAccess(userId, sheetId, true);
  if (access.status !== "needs_review" && access.status !== "validated") {
    throw new ApiError(409, "conflict", "Cette feuille ne peut pas être modifiée dans son état actuel.");
  }
  await query("delete from sheet_rows where id = $1", [rowId]);
  await query("update sheets set updated_at = now() where id = $1", [sheetId]);
  return { deleted: true };
}

export { getUsage, deletePhoto, extForMime, photoPath };
