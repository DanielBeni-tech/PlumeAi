import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaptureFlow } from "@/components/capture-flow";
import { requirePageUser } from "@/server/page-auth";
import { getSpaceDetail } from "@/server/views";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const user = await requirePageUser();
  const space = await getSpaceDetail(user.id, id);
  return { title: `Ajouter une feuille · ${space?.name ?? "Espace"}` };
}

export default async function AddSheetPage({ params }: Props) {
  const { id } = await params;
  const user = await requirePageUser();
  const space = await getSpaceDetail(user.id, id);
  if (!space) notFound();
  return <CaptureFlow spaceId={space.id} spaceName={space.name} />;
}
