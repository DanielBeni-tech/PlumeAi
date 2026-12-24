import { Client, type QueryResultRow } from "pg";
import { D1_MIGRATIONS } from "./d1-schema";

/**
 * Accès base de données (server-only).
 * - En production sur Freebuff Sites / Cloudflare Workers : base D1 (binding `DB`).
 * - En local (Docker / next dev) sans binding D1 : PostgreSQL via DATABASE_URL.
 * Le SQL est écrit pour les deux moteurs : le driver D1 traduit les quelques
 * différences de dialecte (now(), placeholders, types JSON/dates/booléens).
 */

type D1Result = { results?: Record<string, unknown>[] };
type D1Prepared = {
  bind(...values: unknown[]): D1Prepared;
  all(): Promise<D1Result>;
  run(): Promise<unknown>;
};
type D1Database = {
  prepare(sql: string): D1Prepared;
  batch(statements: D1Prepared[]): Promise<unknown>;
};

const CLOUDFLARE_CONTEXT = Symbol.for("__cloudflare-context__");

function d1(): D1Database | null {
  const ctx = (globalThis as unknown as Record<symbol, { env?: { DB?: D1Database } } | undefined>)[
    CLOUDFLARE_CONTEXT
  ];
  return ctx?.env?.DB ?? null;
}

const SQLITE_NOW = "strftime('%Y-%m-%dT%H:%M:%fZ','now')";

const INTERVAL_RE = /now\(\)\s*([+-])\s*interval\s+'(\d+)\s+(day|days|hour|hours|minute|minutes)'/gi;

function toSqlite(sql: string): string {
  let out = sql;
  out = out.replace(
    INTERVAL_RE,
    (_match, sign: string, amount: string, unit: string) =>
      `strftime('%Y-%m-%dT%H:%M:%fZ','now','${sign === "-" ? "-" : "+"}${amount} ${unit}')`,
  );
  out = out.replace(/\bnow\(\)/gi, SQLITE_NOW);
  // SQLite a max(a, b, c) scalaire mais pas greatest(a, b, c).
  out = out.replace(/\bgreatest\(/gi, "max(");
  out = out.replace(/\bilike\b/gi, "like");
  out = out.replace(/::(?:text|int|integer|uuid|jsonb|boolean)\b/gi, "");
  out = out.replace(/\s+for\s+update\b/gi, "");
  out = out.replace(/\$(\d+)/g, "?$1");
  return out;
}

function d1Param(value: unknown): unknown {
  if (value === undefined) return null;
  if (value instanceof Date) return value.toISOString();
  if (typeof value === "boolean") return value ? 1 : 0;
  return value;
}

const JSON_COLUMNS = new Set(["columns", "cells", "sheet_ids", "metadata"]);
const BLOB_COLUMNS = new Set(["content"]);

function normalizeRow(row: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(row)) {
    const value = row[key];
    if (value === null || value === undefined) {
      out[key] = value ?? null;
      continue;
    }
    if (key === "doubt") {
      out[key] = Boolean(value);
      continue;
    }
    if (key.endsWith("_at") && typeof value === "string") {
      const date = new Date(value);
      out[key] = Number.isNaN(date.getTime()) ? value : date;
      continue;
    }
    if (JSON_COLUMNS.has(key) && typeof value === "string") {
      try {
        out[key] = JSON.parse(value);
      } catch {
        out[key] = value;
      }
      continue;
    }
    if (BLOB_COLUMNS.has(key)) {
      if (Array.isArray(value)) out[key] = Buffer.from(value as number[]);
      else if (value instanceof ArrayBuffer) out[key] = Buffer.from(new Uint8Array(value));
      else out[key] = value;
      continue;
    }
    out[key] = value;
  }
  return out;
}

function returnsRows(sql: string): boolean {
  const trimmed = sql.trim().toLowerCase();
  return (
    trimmed.startsWith("select") ||
    trimmed.startsWith("with") ||
    trimmed.startsWith("pragma") ||
    /\breturning\b/.test(trimmed)
  );
}

let schemaReady: Promise<void> | null = null;

async function initD1Schema(db: D1Database): Promise<void> {
  await db
    .prepare("create table if not exists schema_migrations (name text primary key, applied_at text not null)")
    .run();
  const existing = await db.prepare("select name from schema_migrations").all();
  const applied = new Set((existing.results ?? []).map((row) => String(row.name)));
  for (const migration of D1_MIGRATIONS) {
    if (applied.has(migration.name)) continue;
    const statements = migration.statements.map((sql) => db.prepare(sql));
    statements.push(
      db
        .prepare(
          "insert or ignore into schema_migrations (name, applied_at) values (?1, strftime('%Y-%m-%dT%H:%M:%fZ','now'))",
        )
        .bind(migration.name),
    );
    await db.batch(statements);
  }
}

function ensureD1Schema(db: D1Database): Promise<void> {
  if (!schemaReady) {
    schemaReady = initD1Schema(db).catch((error) => {
      schemaReady = null;
      throw error;
    });
  }
  return schemaReady;
}

/* ---------- PostgreSQL (local : Docker / next dev) ---------- */

function connect(): Client {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL manquant");
  }
  const client = new Client({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined,
  });
  // pg-cloudflare peut émettre « socket has been closed » à la fermeture : sans écouteur,
  // cela devient un rejet non géré dans le Worker.
  client.on("error", () => {});
  return client;
}

async function withClient<T>(fn: (client: Client) => Promise<T>): Promise<T> {
  const client = connect();
  await client.connect();
  try {
    return await fn(client);
  } finally {
    try {
      await client.end();
    } catch {
      /* connexion déjà fermée */
    }
  }
}

/* ---------- API commune ---------- */

export type DbStatement = { text: string; params?: unknown[] };

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const db = d1();
  if (db) {
    await ensureD1Schema(db);
    const sql = toSqlite(text);
    const statement = db.prepare(sql).bind(...params.map(d1Param));
    if (!returnsRows(sql)) {
      await statement.run();
      return [];
    }
    const result = await statement.all();
    return (result.results ?? []).map(normalizeRow) as unknown as T[];
  }
  const result = await withClient((client) => client.query<T>(text, params));
  return result.rows;
}

/** Exécute plusieurs écritures de façon atomique (transaction PostgreSQL, batch D1). */
export async function batch(statements: DbStatement[]): Promise<void> {
  if (statements.length === 0) return;
  const db = d1();
  if (db) {
    await ensureD1Schema(db);
    const prepared = statements.map((statement) =>
      db.prepare(toSqlite(statement.text)).bind(...(statement.params ?? []).map(d1Param)),
    );
    await db.batch(prepared);
    return;
  }
  await withClient(async (client) => {
    await client.query("begin");
    try {
      for (const statement of statements) {
        await client.query(statement.text, statement.params ?? []);
      }
      await client.query("commit");
    } catch (error) {
      try {
        await client.query("rollback");
      } catch {
        /* transaction déjà annulée */
      }
      throw error;
    }
  });
}
