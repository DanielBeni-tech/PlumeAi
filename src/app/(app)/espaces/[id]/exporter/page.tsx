import type { Metadata } from "next";
import { Suspense } from "react";
import { ExportFlow } from "@/components/export-flow";
import { Chip, PageHeader } from "@/components/ui";
import { OUTPUT_MODE_LABEL } from "@/lib/format";
import { getMockSpace } from "@/lib/mock";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ nom?: string; mode?: string }>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { id } = await params;
  const sp = await searchParams;
  return { title: `Exporter · ${getMockSpace(id, sp.nom).name}` };
}

export default async function ExporterPage({ params, searchParams }: Props) {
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
        <ExportFlow space={{ id: space.id, name: space.name, outputMode: space.outputMode }} />
      </Suspense>
    </>
  );
}
