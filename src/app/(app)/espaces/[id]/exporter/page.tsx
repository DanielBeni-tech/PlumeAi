import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ExportFlow, type ExportSheetItem } from "@/components/export-flow";
import { Chip, PageHeader } from "@/components/ui";
import { OUTPUT_MODE_LABEL } from "@/lib/format";
import { requirePageUser } from "@/server/page-auth";
import { getSpaceDetail, listSheetsForSpace } from "@/server/views";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const user = await requirePageUser();
  const space = await getSpaceDetail(user.id, id);
  return { title: `Exporter · ${space?.name ?? "Espace"}` };
}

export default async function ExporterPage({ params }: Props) {
  const { id } = await params;
  const user = await requirePageUser();
  const [space, sheets] = await Promise.all([getSpaceDetail(user.id, id), listSheetsForSpace(user.id, id)]);
  if (!space || !sheets) notFound();

  const items: ExportSheetItem[] = sheets.map((sheet) => ({
    id: sheet.id,
    title: sheet.title,
    status: sheet.status,
    authorName: sheet.authorName,
    createdAt: sheet.createdAt,
    lineCount: sheet.lineCount,
  }));

  return (
    <>
      <PageHeader
        title="Exporter"
        subtitle={
          <span className="flex flex-wrap items-center gap-2">
            <span>{space.name}</span>
            <Chip tone="neutral">{OUTPUT_MODE_LABEL[space.outputMode]}</Chip>
          </span>
        }
      />
      <Suspense
        fallback={
          <div className="grid gap-4" aria-hidden="true">
            <div className="h-36 animate-pulse rounded-2xl bg-line" />
            <div className="h-28 animate-pulse rounded-2xl bg-line" />
          </div>
        }
      >
        <ExportFlow
          space={{ id: space.id, name: space.name, outputMode: space.outputMode }}
          sheets={items}
        />
      </Suspense>
    </>
  );
}
