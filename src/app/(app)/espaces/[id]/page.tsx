import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { SheetList } from "@/components/sheet-list";
import { SpaceTabs } from "@/components/space-tabs";
import { btnGhost, btnPrimary, btnSmall, Chip, PageHeader } from "@/components/ui";
import { OUTPUT_MODE_LABEL } from "@/lib/format";
import { getMockSpace } from "@/lib/mock";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ nom?: string; mode?: string }>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { id } = await params;
  const sp = await searchParams;
  return { title: getMockSpace(id, sp.nom).name };
}

export default async function SpacePage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const base = getMockSpace(id, sp.nom);
  const space = sp.nom
    ? {
        ...base,
        name: sp.nom,
        outputMode: sp.mode === "pages" ? ("pages" as const) : base.outputMode,
      }
    : base;
  const isOwner = space.role === "owner";
  const addHref = `/espaces/${id}/ajouter${sp.nom ? `?nom=${encodeURIComponent(sp.nom)}` : ""}`;

  return (
    <>
      <PageHeader
        title={space.name}
        subtitle={
          <span className="flex flex-wrap items-center gap-2">
            <span>{space.description || "Aucune description"}</span>
            <Chip tone={isOwner ? "green" : "neutral"}>
              {isOwner ? "Propriétaire" : "Contributeur"}
            </Chip>
            <Chip tone="neutral">{OUTPUT_MODE_LABEL[space.outputMode]}</Chip>
          </span>
        }
        actions={
          <>
            <Link href={`/espaces/${id}/exporter`} className={`${btnGhost} ${btnSmall}`}>
              <Icon name="download" className="size-5" />
              Exporter
            </Link>
            <Link href={addHref} className={btnPrimary}>
              <Icon name="camera" className="size-5" />
              Ajouter une feuille
            </Link>
          </>
        }
      />

      <SpaceTabs spaceId={id} active="feuilles" isOwner={isOwner} />

      <SheetList spaceId={id} />
    </>
  );
}
