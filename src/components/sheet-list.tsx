"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Icon } from "@/components/icons";
import { btnPrimary, EmptyState, StatusChip } from "@/components/ui";
import { pluralize } from "@/lib/format";
import {
  getSpaceSheetsServerSnapshot,
  getSpaceSheetsSnapshot,
  subscribeSheets,
} from "@/lib/sheet-store";

export function SheetList({ spaceId }: { spaceId: string }) {
  const items = useSyncExternalStore(
    subscribeSheets,
    () => getSpaceSheetsSnapshot(spaceId),
    () => getSpaceSheetsServerSnapshot(spaceId),
  );

  if (items.length === 0) {
    return (
      <EmptyState
        icon="image"
        title="Aucune feuille pour l’instant"
        text="Ajoutez une première feuille : prenez une photo de la liste manuscrite, l’IA lit les lignes, vous les corrigez, puis vous validez."
      >
        <Link href={`/espaces/${spaceId}/ajouter`} className={btnPrimary}>
          <Icon name="camera" className="size-5" />
          Ajouter une première feuille
        </Link>
      </EmptyState>
    );
  }

  return (
    <ul className="grid list-none gap-3 p-0">
      {items.map((sheet) => (
        <li key={sheet.id}>
          <Link
            href={`/feuilles/${sheet.id}`}
            className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4 no-underline shadow-card transition-colors hover:border-line-strong sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <h3 className="font-bold text-ink">{sheet.title}</h3>
              <p className="mt-1 text-sm text-ink-2">
                Ajoutée par {sheet.authorName} · {sheet.dateLabel}
                {sheet.lineCount > 0 ? ` · ${pluralize(sheet.lineCount, "ligne")}` : ""}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              {sheet.status === "needs_review" && sheet.doubtCount > 0 && (
                <span className="text-sm font-semibold text-amber-ink">
                  {pluralize(sheet.doubtCount, "ligne")} à vérifier
                </span>
              )}
              <StatusChip status={sheet.status} />
              <Icon name="chevronRight" className="size-5 text-ink-2" />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
