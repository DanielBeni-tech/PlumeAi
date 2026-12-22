import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { btnPrimary, Chip, EmptyState, PageHeader } from "@/components/ui";
import { OUTPUT_MODE_LABEL } from "@/lib/format";
import { requirePageUser } from "@/server/page-auth";
import { listSpaceSummaries } from "@/server/views";

export const metadata: Metadata = { title: "Ajouter une feuille" };

export default async function AddSheetChooserPage() {
  const user = await requirePageUser();
  const spaces = await listSpaceSummaries(user.id);

  return (
    <>
      <PageHeader
        title="Ajouter une feuille"
        subtitle="Choisissez l’espace où ajouter la feuille. Vous prendrez la photo ou importerez l’image à l’écran suivant."
      />
      {spaces.length === 0 ? (
        <EmptyState
          icon="home"
          title="Créez d’abord un espace"
          text="Les feuilles se rangent dans un espace. Créez votre premier espace, puis ajoutez-y une photo."
        >
          <Link href="/espaces/nouveau" className={btnPrimary}>
            <Icon name="plus" className="size-5" />
            Nouvel espace
          </Link>
        </EmptyState>
      ) : (
        <ul className="grid list-none gap-3 p-0 sm:grid-cols-2">
          {spaces.map((space) => (
            <li key={space.id}>
              <Link
                href={`/espaces/${space.id}/ajouter`}
                className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-5 no-underline shadow-card transition-colors hover:border-line-strong"
              >
                <span className="min-w-0">
                  <span className="block font-bold text-ink">{space.name}</span>
                  <span className="mt-1 block text-sm text-ink-2">
                    {space.sheetCount} feuille{space.sheetCount > 1 ? "s" : ""} ·{" "}
                    {OUTPUT_MODE_LABEL[space.outputMode]}
                  </span>
                </span>
                <Chip tone="neutral">
                  <Icon name="camera" className="size-4" />
                  Ajouter
                </Chip>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
