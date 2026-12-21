import ExcelJS from "exceljs";
import { Document, HeadingLevel, Packer, Paragraph, Table, TableCell, TableRow, TextRun, WidthType } from "docx";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import JSZip from "jszip";
import type { ExportFormat, FileMode } from "@/lib/types";

export type ExportSheet = {
  id: string;
  title: string;
  kind: "list" | "table";
  columns: string[];
  rows: string[][];
};

export type BuiltExport = { fileName: string; mime: string; content: Uint8Array };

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
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "export"
  );
}

/** Neutralise les débuts de formule (=, +, -, @) : protection contre l'injection de formules. */
export function safeCell(value: string): string {
  const clean = value.replace(/\s+/g, " ").trim();
  return /^[=+\-@]/.test(clean) ? `'${clean}` : clean;
}

function csvField(value: string): string {
  return /[";\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

function csvFor(group: ExportSheet[], withSheetColumn: boolean): Uint8Array {
  const firstColumns = group[0]?.columns ?? ["Nom"];
  const header = withSheetColumn ? ["Feuille", "N°", ...firstColumns] : ["N°", ...firstColumns];
  const lines: string[] = [];
  for (const sheet of group) {
    sheet.rows.forEach((cells, i) => {
      const base = [String(i + 1), ...cells];
      const row = withSheetColumn ? [sheet.title, ...base] : base;
      lines.push(row.map((cell) => csvField(safeCell(cell ?? ""))).join(";"));
    });
  }
  const text = `\uFEFF${header.map(csvField).join(";")}\r\n${lines.join("\r\n")}${lines.length ? "\r\n" : ""}`;
  return new TextEncoder().encode(text);
}

async function xlsxFor(group: ExportSheet[], spaceName: string): Promise<Uint8Array> {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Plume AI";
  workbook.created = new Date();
  for (const sheet of group) {
    const short = sheet.title.replace(/[\\/?*[\]:]/g, " ").trim().slice(0, 31) || "Feuille";
    let name = short;
    let suffix = 2;
    while (workbook.worksheets.some((w) => w.name === name)) {
      name = `${short.slice(0, 28)} (${suffix++})`;
    }
    const ws = workbook.addWorksheet(name);
    ws.addRow([sheet.title]);
    ws.addRow([`Espace : ${spaceName}`]);
    ws.addRow([]);
    const headerRow = ws.addRow(["N°", ...sheet.columns]);
    headerRow.font = { bold: true };
    sheet.rows.forEach((cells, i) => {
      // Les cellules sont forcées en texte et neutralisées pour empêcher toute formule.
      ws.addRow([String(i + 1), ...sheet.columns.map((_, c) => safeCell(cells[c] ?? ""))]);
    });
    ws.columns.forEach((col, i) => {
      col.width = i === 0 ? 6 : 32;
      if (i > 0) col.numFmt = "@";
    });
  }
  const buffer = await workbook.xlsx.writeBuffer();
  return new Uint8Array(buffer as ArrayBuffer);
}

function pdfSafeText(value: string): string {
  // Les polices standard PDF couvrent WinAnsi : on retire les caractères hors de cette plage.
  return value.replace(/[^\x20-\x7E\xA0-\xFF\u2019\u2018\u201C\u201D\u2013\u2014\u2026\u20AC]/g, "?");
}

async function pdfFor(group: ExportSheet[], spaceName: string): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(spaceName);
  pdf.setCreator("Plume AI");
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const pageSize: [number, number] = [595.28, 841.89];
  const margin = 48;
  let page = pdf.addPage(pageSize);
  let y = pageSize[1] - margin;

  const ensure = (needed: number) => {
    if (y - needed < margin) {
      page = pdf.addPage(pageSize);
      y = pageSize[1] - margin;
    }
  };
  const wrap = (text: string, size: number, useBold: boolean, maxWidth: number): string[] => {
    const f = useBold ? bold : font;
    const words = pdfSafeText(text).split(/\s+/).filter(Boolean);
    const lines: string[] = [];
    let line = "";
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (f.widthOfTextAtSize(candidate, size) > maxWidth && line) {
        lines.push(line);
        line = word.slice(0, 120);
      } else line = candidate;
    }
    if (line) lines.push(line);
    return lines.length ? lines : [""];
  };
  const draw = (text: string, size: number, useBold: boolean, indent = 0, color = rgb(0.11, 0.14, 0.19)) => {
    for (const line of wrap(text, size, useBold, pageSize[0] - margin * 2 - indent)) {
      ensure(size + 4);
      page.drawText(line, { x: margin + indent, y: y - size, size, font: useBold ? bold : font, color });
      y -= size + 4;
    }
  };

  draw(spaceName, 18, true);
  y -= 6;
  for (const sheet of group) {
    ensure(40);
    y -= 10;
    draw(sheet.title, 13, true);
    y -= 2;
    sheet.rows.forEach((cells, i) => {
      const row = cells.map((c) => safeCell(c ?? "")).join("  ·  ");
      draw(`${i + 1}. ${row}`, 10.5, false, 6);
    });
    if (sheet.rows.length === 0) draw("(aucune ligne)", 10.5, false, 6);
  }
  if (group.length === 0) draw("(aucune feuille)", 10.5, false);
  return pdf.save();
}

async function docxFor(group: ExportSheet[], spaceName: string): Promise<Uint8Array> {
  const children: (Paragraph | Table)[] = [
    new Paragraph({ text: spaceName, heading: HeadingLevel.HEADING_1 }),
  ];
  for (const sheet of group) {
    children.push(new Paragraph({ text: sheet.title, heading: HeadingLevel.HEADING_2 }));
    if (sheet.kind === "table" && sheet.columns.length > 1) {
      children.push(
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              tableHeader: true,
              children: ["N°", ...sheet.columns].map(
                (c) => new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: c, bold: true })] })] }),
              ),
            }),
            ...sheet.rows.map(
              (cells, i) =>
                new TableRow({
                  children: [String(i + 1), ...sheet.columns.map((_, c) => safeCell(cells[c] ?? ""))].map(
                    (c) => new TableCell({ children: [new Paragraph(c)] }),
                  ),
                }),
            ),
          ],
        }),
      );
    } else {
      sheet.rows.forEach((cells, i) => {
        const text = cells.map((c) => safeCell(c ?? "")).join(" — ");
        children.push(new Paragraph(`${i + 1}. ${text}`));
      });
      if (sheet.rows.length === 0) children.push(new Paragraph("(aucune ligne)"));
    }
  }
  const doc = new Document({ creator: "Plume AI", title: spaceName, sections: [{ children }] });
  return new Uint8Array(await Packer.toBuffer(doc));
}

async function buildOne(
  group: ExportSheet[],
  spaceName: string,
  format: ExportFormat,
  withSheetColumn: boolean,
): Promise<Uint8Array> {
  if (format === "csv") return csvFor(group, withSheetColumn);
  if (format === "xlsx") return xlsxFor(group, spaceName);
  if (format === "docx") return docxFor(group, spaceName);
  return pdfFor(group, spaceName);
}

/**
 * Génère le fichier d'export :
 * - mode « single » : un seul fichier contenant toutes les feuilles ;
 * - mode « multiple » : une archive ZIP avec un fichier par feuille.
 */
export async function buildExport(input: {
  spaceName: string;
  sheets: ExportSheet[];
  format: ExportFormat;
  fileMode: FileMode;
  now?: Date;
}): Promise<BuiltExport> {
  const { spaceName, sheets, format, fileMode } = input;
  const stamp = (input.now ?? new Date()).toISOString().slice(0, 10);
  const split = fileMode === "multiple" && sheets.length > 1;

  if (!split) {
    const content = await buildOne(sheets, spaceName, format, sheets.length > 1);
    return { fileName: `${slugify(spaceName)}-${stamp}.${format}`, mime: MIME[format], content };
  }

  const zip = new JSZip();
  const used = new Set<string>();
  for (let i = 0; i < sheets.length; i += 1) {
    const sheet = sheets[i];
    const base = slugify(sheet.title);
    let name = `${base}-${stamp}.${format}`;
    if (used.has(name)) name = `${base}-${stamp}-${i + 1}.${format}`;
    used.add(name);
    zip.file(name, await buildOne([sheet], spaceName, format, false));
  }
  const content = new Uint8Array(await zip.generateAsync({ type: "uint8array" }));
  return { fileName: `${slugify(spaceName)}-${stamp}.zip`, mime: "application/zip", content };
}
