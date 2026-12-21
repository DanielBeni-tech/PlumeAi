"use client";

import { formatDate } from "./format";
import { getMockSpace, mockSheets, mockSheetsOfSpace, mockUser, type MockSheet } from "./mock";
import type { Role, SheetStatus } from "./types";

/** Petit stockage local d'exemple : le parcours feuille fonctionne sans back-end. */

export type SheetRowData = { id: string; text: string; doubt: boolean };

export type SheetView = {
  id: string;
  spaceId: string;
  spaceName: string;
  role: Role;
  title: string;
  status: SheetStatus;
  authorName: string;
  dateLabel: string;
  validatedLabel: string | null;
  rows: SheetRowData[];
  photoUrl: string | null;
  canEdit: boolean;
};

type StoredSheet = {
  id: string;
  spaceId: string;
  title: string;
  status: SheetStatus;
  authorName: string;
  createdAt: string;
  validatedAt: string | null;
  rows: SheetRowData[];
};

const KEY = "plume.mock.sheets.v1";
const DELETED_KEY = "plume.mock.deleted.v1";
const photos = new Map<string, string>();

/* Abonnement pour les listes (useSyncExternalStore) : chaque écriture prévient les écrans ouverts. */
const listeners = new Set<() => void>();
let version = 0;
const clientCache = new Map<string, { version: number; items: MockSheet[] }>();
const serverCache = new Map<string, MockSheet[]>();

function bump() {
  version += 1;
  for (const listener of listeners) listener();
}

export function subscribeSheets(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

const POOL = [
  "NGUÉMÉ ANDRÉ",
  "MBARGA-ONANA PAUL",
  "FOTSO JEAN",
  "NANA CLAIRE",
  "ESSOMBA MARIE",
  "TCHOUAMOU YANNICK",
  "ABEGA SOPHIE",
  "KAMGA OLIVIER",
  "TABE MARTHE",
  "OWONA LUC",
  "MVONDO ESTELLE",
  "BIYA ROGER",
  "ATANGANA PIERRE",
  "NOAH SIMON",
];

function rowsFor(count: number, doubtCount: number): SheetRowData[] {
  return Array.from({ length: Math.max(0, count) }, (_, i) => ({
    id: `r${i + 1}`,
    text: POOL[i % POOL.length],
    doubt: i < doubtCount,
  }));
}

/** Lignes renvoyées par la lecture simulée d'une nouvelle photo. */
export function simulationRows(): SheetRowData[] {
  return [
    { id: "r1", text: "NGUÉMÉ ANDRÉ", doubt: false },
    { id: "r2", text: "MBARGA-ONANA PAUL", doubt: true },
    { id: "r3", text: "FOTSO JEAN", doubt: false },
    { id: "r4", text: "NANA CLAIRE", doubt: false },
    { id: "r5", text: "ESSOMBA MARIE", doubt: true },
    { id: "r6", text: "TCHOUAMOU YANNICK", doubt: false },
    { id: "r7", text: "ABEGA SOPHIE", doubt: false },
    { id: "r8", text: "KAMGA OLIVIER", doubt: false },
  ];
}

function readAll(): StoredSheet[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(parsed) ? (parsed as StoredSheet[]) : [];
  } catch {
    return [];
  }
}

function writeAll(sheets: StoredSheet[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(sheets));
  } catch {
    /* stockage indisponible : le parcours reste utilisable en mémoire */
  }
}

export function getStoredSheet(id: string): StoredSheet | null {
  return readAll().find((sheet) => sheet.id === id) ?? null;
}

export function saveStoredSheet(sheet: StoredSheet) {
  const all = readAll();
  const index = all.findIndex((item) => item.id === sheet.id);
  if (index >= 0) all[index] = sheet;
  else all.unshift(sheet);
  writeAll(all);
  bump();
}

export function removeStoredSheet(id: string) {
  writeAll(readAll().filter((sheet) => sheet.id !== id));
  photos.delete(id);
  bump();
}

export function setSheetPhoto(id: string, url: string | null) {
  if (url) photos.set(id, url);
  else photos.delete(id);
}

export function getSheetPhoto(id: string): string | null {
  return photos.get(id) ?? null;
}

function canEditFor(spaceId: string, authorName: string): boolean {
  const role = getMockSpace(spaceId).role;
  return role === "owner" || authorName === mockUser.name;
}

export function storedToView(sheet: StoredSheet): SheetView {
  const space = getMockSpace(sheet.spaceId);
  return {
    id: sheet.id,
    spaceId: sheet.spaceId,
    spaceName: space.name,
    role: space.role,
    title: sheet.title,
    status: sheet.status,
    authorName: sheet.authorName,
    dateLabel: formatDate(sheet.createdAt),
    validatedLabel: sheet.validatedAt ? formatDate(sheet.validatedAt) : null,
    rows: sheet.rows,
    photoUrl: getSheetPhoto(sheet.id),
    canEdit: canEditFor(sheet.spaceId, sheet.authorName),
  };
}

export function mockToView(sheet: MockSheet): SheetView {
  const space = getMockSpace(sheet.spaceId);
  const rows =
    sheet.status === "validated"
      ? rowsFor(sheet.lineCount, 0)
      : sheet.status === "needs_review"
        ? rowsFor(sheet.lineCount, sheet.doubtCount)
        : [];
  return {
    id: sheet.id,
    spaceId: sheet.spaceId,
    spaceName: space.name,
    role: space.role,
    title: sheet.title,
    status: sheet.status,
    authorName: sheet.authorName,
    dateLabel: sheet.dateLabel,
    validatedLabel: sheet.status === "validated" ? sheet.dateLabel : null,
    rows,
    photoUrl: null,
    canEdit: canEditFor(sheet.spaceId, sheet.authorName),
  };
}

function readDeleted(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(DELETED_KEY) ?? "[]");
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

/** Identifiants supprimés localement (y compris les feuilles d'exemple, pour qu'elles ne reviennent pas). */
function rememberDeleted(id: string) {
  try {
    window.localStorage.setItem(DELETED_KEY, JSON.stringify([...new Set([...readDeleted(), id])]));
  } catch {
    /* stockage indisponible */
  }
}

export function loadSheetView(id: string): SheetView | null {
  if (readDeleted().includes(id)) return null;
  const stored = getStoredSheet(id);
  if (stored) return storedToView(stored);
  const mock = mockSheets.find((sheet) => sheet.id === id);
  return mock ? mockToView(mock) : null;
}

/** Enregistre l'état courant d'une feuille dans le stockage local. */
export function persistView(view: SheetView) {
  const existing = getStoredSheet(view.id);
  saveStoredSheet({
    id: view.id,
    spaceId: view.spaceId,
    title: view.title,
    status: view.status,
    authorName: view.authorName,
    createdAt: existing?.createdAt ?? new Date().toISOString(),
    validatedAt: view.status === "validated" ? (existing?.validatedAt ?? new Date().toISOString()) : null,
    rows: view.rows,
  });
}

export function createSheetFromCapture(spaceId: string, photoUrl: string): string {
  const id = `f-${Date.now().toString(36)}`;
  const now = new Date().toISOString();
  saveStoredSheet({
    id,
    spaceId,
    title: `Feuille du ${formatDate(now)}`,
    status: "processing",
    authorName: mockUser.name,
    createdAt: now,
    validatedAt: null,
    rows: [],
  });
  setSheetPhoto(id, photoUrl);
  return id;
}

export function removeSheet(id: string) {
  rememberDeleted(id);
  removeStoredSheet(id);
}

/** Feuilles d'un espace pour la liste S1 : feuilles créées localement + feuilles d'exemple. */
export function sheetItemsForSpace(spaceId: string): MockSheet[] {
  const stored = readAll()
    .filter((sheet) => sheet.spaceId === spaceId)
    .map((sheet) => ({
      id: sheet.id,
      spaceId: sheet.spaceId,
      title: sheet.title,
      status: sheet.status,
      authorName: sheet.authorName,
      dateLabel: formatDate(sheet.createdAt),
      lineCount: sheet.rows.length,
      doubtCount: sheet.rows.filter((row) => row.doubt).length,
    }));
  const storedIds = new Set(stored.map((sheet) => sheet.id));
  const deletedIds = new Set(readDeleted());
  const mock = mockSheets.filter(
    (sheet) => sheet.spaceId === spaceId && !storedIds.has(sheet.id) && !deletedIds.has(sheet.id),
  );
  return [...stored, ...mock];
}

/** Instantané stable pour useSyncExternalStore côté navigateur. */
export function getSpaceSheetsSnapshot(spaceId: string): MockSheet[] {
  const hit = clientCache.get(spaceId);
  if (hit && hit.version === version) return hit.items;
  const items = sheetItemsForSpace(spaceId);
  clientCache.set(spaceId, { version, items });
  return items;
}

/** Instantané stable pour le rendu serveur et l'hydratation. */
export function getSpaceSheetsServerSnapshot(spaceId: string): MockSheet[] {
  let items = serverCache.get(spaceId);
  if (!items) {
    items = mockSheetsOfSpace(spaceId);
    serverCache.set(spaceId, items);
  }
  return items;
}
