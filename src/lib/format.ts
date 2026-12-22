import type { InvitationStatus, OutputMode, SheetStatus } from "./types";

const dateFmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" });
const dateTimeFmt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return dateFmt.format(d);
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return dateTimeFmt.format(d);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} o`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

export const SHEET_STATUS_LABEL: Record<SheetStatus, string> = {
  uploaded: "En attente",
  processing: "En traitement",
  needs_review: "À corriger",
  validated: "Validée",
  failed: "Échec",
};

export const OUTPUT_MODE_LABEL: Record<OutputMode, string> = {
  table: "Tableau (Excel / CSV)",
  pages: "Pages libres (Word / PDF)",
};

export const INVITATION_STATUS_LABEL: Record<InvitationStatus, string> = {
  pending: "En attente",
  accepted: "Acceptée",
  declined: "Refusée",
  revoked: "Révoquée",
  expired: "Expirée",
};

export const EXPORT_FORMAT_LABEL: Record<string, string> = {
  xlsx: "Excel (.xlsx)",
  csv: "CSV (.csv)",
  docx: "Word (.docx)",
  pdf: "PDF (.pdf)",
};

export function pluralize(count: number, singular: string, plural?: string): string {
  return `${count} ${count > 1 ? (plural ?? singular + "s") : singular}`;
}

export function emailLooksValid(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function initials(name: string): string {
  return name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
