export type OutputMode = "table" | "pages";
export type Role = "owner" | "contributor";
export type SheetStatus = "uploaded" | "processing" | "needs_review" | "validated" | "failed";
export type SheetKind = "list" | "table";
export type ExportFormat = "xlsx" | "csv" | "docx" | "pdf";
export type FileMode = "single" | "multiple";

export type User = {
  id: string;
  name: string;
  email: string;
  language: "fr" | "en";
  defaultOutputMode: OutputMode;
  createdAt: string;
};

export type Space = {
  id: string;
  name: string;
  description: string;
  outputMode: OutputMode;
  ownerId: string;
  createdAt: string;
};

export type SpaceSummary = Space & {
  role: Role;
  sheetCount: number;
  lastActivityAt: string | null;
};

export type Sheet = {
  id: string;
  spaceId: string;
  title: string;
  kind: SheetKind;
  status: SheetStatus;
  authorId: string;
  authorName: string;
  columns: string[];
  hasPhoto: boolean;
  failureReason: string | null;
  createdAt: string;
  updatedAt: string;
  validatedAt: string | null;
};

export type SheetRow = {
  id: string;
  position: number;
  cells: string[];
  confidence: number | null;
  doubt: boolean;
};

export type Member = {
  userId: string;
  name: string;
  email: string;
  role: Role;
  joinedAt: string;
};

export type InvitationStatus = "pending" | "accepted" | "declined" | "revoked" | "expired";

export type Invitation = {
  id: string;
  spaceId: string;
  spaceName?: string;
  email: string;
  invitedByName?: string;
  status: InvitationStatus;
  createdAt: string;
  expiresAt: string;
};

export type ExportRecord = {
  id: string;
  spaceId: string;
  userId: string;
  format: ExportFormat;
  fileMode: FileMode;
  sheetIds: string[];
  status: "pending" | "done" | "failed";
  fileName: string | null;
  mime: string | null;
  size: number | null;
  createdAt: string;
  expiresAt: string;
};

export type SheetDetail = {
  id: string;
  spaceId: string;
  spaceName: string;
  title: string;
  kind: SheetKind;
  status: SheetStatus;
  authorId: string;
  authorName: string;
  columns: string[];
  hasPhoto: boolean;
  photoUrl: string | null;
  failureReason: string | null;
  createdAt: string;
  updatedAt: string;
  validatedAt: string | null;
  rows: SheetRow[];
  role: Role;
  canEdit: boolean;
};

export type ActionState = {
  error?: string;
  success?: string;
  resetPath?: string;
} | null;
