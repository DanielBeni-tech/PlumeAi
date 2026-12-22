import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { SheetList } from "@/components/sheet-list";
import { SpaceTabs } from "@/components/space-tabs";
import { btnGhost, btnPrimary, btnSmall, Chip, PageHeader } from "@/components/ui";
import { OUTPUT_MODE_LABEL } from "@/lib/format";
import { requirePageUser } from "@/server/page-auth";
import { getSpaceDetail, listSheetsForSpace } from "@/server/views";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const user = await requirePageUser();
  const space = await getSpaceDetail(user.id, id);
  return { title: space?.name ?? "Espace" };
}

export default async function SpacePage({ params }: Props) {
  const { id } = await params;
  const user = await requirePageUser();
  const [space, sheets] = await Promise.all([getSpaceDetail(user.id, id), listSheetsForSpace(user.id, id)]);
  if (!space || !sheets) notFound();
  const isOwner = space.role === "owner";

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
            <Link href={`/espaces/${id}/ajouter`} className={btnPrimary}>
              <Icon name="camera" className="size-5" />
              Ajouter une feuille
            </Link>
          </>
        }
      />

      <SpaceTabs spaceId={id} active="feuilles" isOwner={isOwner} />

      <SheetList spaceId={id} items={sheets} />
    </>
  );
}
