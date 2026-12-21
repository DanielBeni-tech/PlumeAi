"use client";

import { formatBytes } from "./format";
import { loadSheetView } from "./sheet-store";
import type { ExportFormat, FileMode } from "./types";

/** Génération d'exemple des fichiers d'export, côté navigateur (le back-end fera les vrais fichiers). */

export type ExportFile = {
  id: string;
  fileName: string;
  mime: string;
  sizeLabel: string;
  blob: Blob;
};

type LoadedSheet = { id: string; title: string; rows: string[] };

const MIME: Record<ExportFormat, string> = {
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  csv: "text/csv;charset=utf-8",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  pdf: "application/pdf",
};

function slugify(value: string): string {
  return (
    value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "export"
  );
}

/** Neutralise les débuts de formule (=, +, -, @) : protection contre l'injection de formules. */
function safeCell(value: string): string {
  const clean = value.replace(/\s+/g, " ").trim();
  return /^[=+\-@]/.test(clean) ? `'${clean}` : clean;
}

function csvField(value: string): string {
  return /[";\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

function loadSheets(sheetIds: string[]): LoadedSheet[] {
  const sheets: LoadedSheet[] = [];
  for (const id of sheetIds) {
    const view = loadSheetView(id);
    if (view) {
      sheets.push({ id: view.id, title: view.title, rows: view.rows.map((row) => row.text) });
    }
  }
  return sheets;
}

function csvContent(withSheet: boolean, sheets: LoadedSheet[]): string {
  const header = withSheet ? ["Feuille", "N°", "Nom"] : ["N°", "Nom"];
  const lines = sheets.flatMap((sheet) =>
    sheet.rows.map((text, i) =>
      (withSheet ? [sheet.title, String(i + 1), text] : [String(i + 1), text])
        .map((cell) => csvField(safeCell(cell)))
        .join(";"),
    ),
  );
  return `\uFEFF${header.join(";")}\r\n${lines.join("\r\n")}\r\n`;
}

function xlsxDemoContent(spaceName: string, withSheet: boolean, sheets: LoadedSheet[]): string {
  const header = withSheet ? ["Feuille", "N°", "Nom"] : ["N°", "Nom"];
  const lines = sheets.flatMap((sheet) =>
    sheet.rows.map((text, i) =>
      (withSheet ? [sheet.title, String(i + 1), text] : [String(i + 1), text])
        .map((cell) => safeCell(cell).replace(/\t/g, " "))
        .join("\t"),
    ),
  );
  return [
    "Plume AI — export Excel de démonstration",
    `Espace : ${spaceName}`,
    "Le classeur .xlsx réel sera généré par le back-end. Voici le contenu des feuilles :",
    "",
    header.join("\t"),
    ...lines,
    "",
  ].join("\r\n");
}

function pagesContent(spaceName: string, kind: "Word" | "PDF", sheets: LoadedSheet[]): string {
  const sections = sheets.map((sheet) =>
    [sheet.title, ...sheet.rows.map((text, i) => `${i + 1}. ${safeCell(text)}`)].join("\r\n"),
  );
  return [
    `Plume AI — export ${kind} de démonstration`,
    `Espace : ${spaceName}`,
    "Le document mis en forme sera généré par le back-end. Voici le contenu des feuilles :",
    "",
    sections.join("\r\n\r\n"),
    "",
  ].join("\r\n");
}

export function buildExportFiles(
  spaceName: string,
  sheetIds: string[],
  format: ExportFormat,
  fileMode: FileMode,
): ExportFile[] {
  const sheets = loadSheets(sheetIds);
  if (sheets.length === 0) return [];
  const stamp = new Date().toISOString().slice(0, 10);
  const split = fileMode === "multiple" && sheets.length > 1;
  const groups = split ? sheets.map((sheet) => [sheet]) : [sheets];
  const usedNames = new Set<string>();

  return groups.map((group, index) => {
    const base = split ? slugify(group[0].title) : slugify(spaceName);
    let fileName = `${base}-${stamp}.${format}`;
    if (usedNames.has(fileName)) fileName = `${base}-${stamp}-${index + 1}.${format}`;
    usedNames.add(fileName);

    let content: string;
    if (format === "csv") content = csvContent(!split && sheets.length > 1, group);
    else if (format === "xlsx") content = xlsxDemoContent(spaceName, !split && sheets.length > 1, group);
    else content = pagesContent(spaceName, format === "docx" ? "Word" : "PDF", group);

    const blob = new Blob([content], { type: MIME[format] });
    return {
      id: `${index}-${fileName}`,
      fileName,
      mime: MIME[format],
      sizeLabel: formatBytes(blob.size),
      blob,
    };
  });
}

/** Lien de téléchargement temporaire, comme le fera le back-end. */
export function downloadFile(file: ExportFile) {
  const url = URL.createObjectURL(file.blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.fileName;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
