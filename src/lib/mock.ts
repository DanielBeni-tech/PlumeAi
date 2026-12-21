import type { OutputMode, Role, SheetStatus } from "./types";

/** Données d'exemple du frontend, en attendant le branchement du back-end. */

export const mockUser = {
  name: "NGUÉMÉ ANDRÉ",
  email: "andre.ngueme@example.cm",
};

export function initials(name: string): string {
  return name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export const mockQuota = {
  used: 12,
  limit: 50,
  resetLabel: "1er janvier 2027",
};

export type MockSpace = {
  id: string;
  name: string;
  description: string;
  outputMode: OutputMode;
  role: Role;
  sheetsCount: number;
  lastActivityLabel: string;
};

export const mockSpaces: MockSpace[] = [
  {
    id: "reunion-quartier",
    name: "Réunion de quartier",
    description: "Présences et cotisations du quartier",
    outputMode: "table",
    role: "owner",
    sheetsCount: 6,
    lastActivityLabel: "21 décembre 2026",
  },
  {
    id: "chorale-saint-michel",
    name: "Chorale Saint-Michel",
    description: "Listes de présence aux répétitions",
    outputMode: "pages",
    role: "contributor",
    sheetsCount: 3,
    lastActivityLabel: "18 décembre 2026",
  },
  {
    id: "inscriptions-ecole",
    name: "Inscriptions école",
    description: "",
    outputMode: "table",
    role: "owner",
    sheetsCount: 0,
    lastActivityLabel: "12 décembre 2026",
  },
];

function titleFromId(id: string): string {
  const text = decodeURIComponent(id).replace(/-/g, " ").trim();
  return text ? text[0].toUpperCase() + text.slice(1) : "Nouvel espace";
}

export function getMockSpace(id: string, nameHint?: string): MockSpace {
  const found = mockSpaces.find((space) => space.id === id);
  if (found) return found;
  return {
    id,
    name: nameHint?.trim() || titleFromId(id),
    description: "",
    outputMode: "table",
    role: "owner",
    sheetsCount: 0,
    lastActivityLabel: "À l’instant",
  };
}

export type MockSheet = {
  id: string;
  spaceId: string;
  title: string;
  status: SheetStatus;
  authorName: string;
  dateLabel: string;
  lineCount: number;
  doubtCount: number;
};

export const mockSheets: MockSheet[] = [
  {
    id: "s1",
    spaceId: "reunion-quartier",
    title: "Liste des présents — 12 janvier",
    status: "needs_review",
    authorName: "NGUÉMÉ ANDRÉ",
    dateLabel: "12 janvier 2026",
    lineCount: 8,
    doubtCount: 2,
  },
  {
    id: "s2",
    spaceId: "reunion-quartier",
    title: "Cotisations du trimestre",
    status: "validated",
    authorName: "NGUÉMÉ ANDRÉ",
    dateLabel: "10 janvier 2026",
    lineCount: 14,
    doubtCount: 0,
  },
  {
    id: "s3",
    spaceId: "reunion-quartier",
    title: "Présences — réunion du 5 janvier",
    status: "validated",
    authorName: "TABE MARTHE",
    dateLabel: "5 janvier 2026",
    lineCount: 11,
    doubtCount: 0,
  },
  {
    id: "s4",
    spaceId: "reunion-quartier",
    title: "Inscriptions tardives",
    status: "processing",
    authorName: "NGUÉMÉ ANDRÉ",
    dateLabel: "21 décembre 2026",
    lineCount: 0,
    doubtCount: 0,
  },
  {
    id: "s5",
    spaceId: "reunion-quartier",
    title: "Photo de la page 3",
    status: "failed",
    authorName: "TABE MARTHE",
    dateLabel: "20 décembre 2026",
    lineCount: 0,
    doubtCount: 0,
  },
  {
    id: "c1",
    spaceId: "chorale-saint-michel",
    title: "Présences — répétition du 14 décembre",
    status: "validated",
    authorName: "TABE MARTHE",
    dateLabel: "14 décembre 2026",
    lineCount: 9,
    doubtCount: 0,
  },
  {
    id: "c2",
    spaceId: "chorale-saint-michel",
    title: "Présences — répétition du 7 décembre",
    status: "validated",
    authorName: "TABE MARTHE",
    dateLabel: "7 décembre 2026",
    lineCount: 10,
    doubtCount: 0,
  },
  {
    id: "c3",
    spaceId: "chorale-saint-michel",
    title: "Nouveaux membres",
    status: "needs_review",
    authorName: "NGUÉMÉ ANDRÉ",
    dateLabel: "2 décembre 2026",
    lineCount: 4,
    doubtCount: 1,
  },
];

export function mockSheetsOfSpace(spaceId: string): MockSheet[] {
  return mockSheets.filter((sheet) => sheet.spaceId === spaceId);
}

export type MockMember = {
  id: string;
  name: string;
  email: string;
  role: Role;
  joinedLabel: string;
};

export const mockMembersBySpace: Record<string, MockMember[]> = {
  "reunion-quartier": [
    { id: "u1", name: "NGUÉMÉ ANDRÉ", email: "andre.ngueme@example.cm", role: "owner", joinedLabel: "3 novembre 2026" },
    { id: "u2", name: "TABE MARTHE", email: "marthe.tabe@example.cm", role: "contributor", joinedLabel: "5 novembre 2026" },
    { id: "u3", name: "FOTSO JEAN", email: "jean.fotso@example.cm", role: "contributor", joinedLabel: "20 novembre 2026" },
  ],
  "chorale-saint-michel": [
    { id: "u2", name: "TABE MARTHE", email: "marthe.tabe@example.cm", role: "owner", joinedLabel: "1er septembre 2026" },
    { id: "u1", name: "NGUÉMÉ ANDRÉ", email: "andre.ngueme@example.cm", role: "contributor", joinedLabel: "10 septembre 2026" },
  ],
  "inscriptions-ecole": [
    { id: "u1", name: "NGUÉMÉ ANDRÉ", email: "andre.ngueme@example.cm", role: "owner", joinedLabel: "12 décembre 2026" },
  ],
};

export function mockMembersOfSpace(spaceId: string): MockMember[] {
  return mockMembersBySpace[spaceId] ?? mockMembersBySpace["reunion-quartier"];
}

export type MockPendingInvitation = {
  id: string;
  email: string;
  dateLabel: string;
};

export const mockPendingInvitationsBySpace: Record<string, MockPendingInvitation[]> = {
  "reunion-quartier": [{ id: "p1", email: "claire.nana@example.cm", dateLabel: "19 décembre 2026" }],
  "chorale-saint-michel": [],
  "inscriptions-ecole": [],
};

export function mockPendingInvitationsOfSpace(spaceId: string): MockPendingInvitation[] {
  return mockPendingInvitationsBySpace[spaceId] ?? [];
}

export type MockReceivedInvitation = {
  id: string;
  spaceName: string;
  invitedByName: string;
  email: string;
  dateLabel: string;
};

export const mockReceivedInvitations: MockReceivedInvitation[] = [
  {
    id: "r1",
    spaceName: "Tontine des mamans",
    invitedByName: "ABEGA SOPHIE",
    email: mockUser.email,
    dateLabel: "18 décembre 2026",
  },
  {
    id: "r2",
    spaceName: "Club de lecture du samedi",
    invitedByName: "NANA CLAIRE",
    email: mockUser.email,
    dateLabel: "15 décembre 2026",
  },
];

export type MockSearchGroup = { space: MockSpace; role: Role; sheets: MockSheet[] };

export function searchMock(query: string): MockSearchGroup[] {
  const q = query.trim().toLowerCase();
  const groups: MockSearchGroup[] = [];
  for (const space of [...mockSpaces, ...extraSearchSpaces]) {
    const spaceMatches = q.length > 0 && space.name.toLowerCase().includes(q);
    const sheets =
      q.length === 0
        ? mockSheetsOfSpace(space.id)
        : mockSheetsOfSpace(space.id).filter(
            (sheet) =>
              spaceMatches ||
              sheet.title.toLowerCase().includes(q) ||
              sheet.authorName.toLowerCase().includes(q),
          );
    if (q.length === 0 || spaceMatches || sheets.length > 0) {
      groups.push({ space, role: space.role, sheets });
    }
  }
  return groups;
}

const extraSearchSpaces: MockSpace[] = [];
