import type { Metadata } from "next";
import { CaptureFlow } from "@/components/capture-flow";
import { getMockSpace } from "@/lib/mock";

type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ nom?: string }>;
};

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { id } = await params;
  const sp = await searchParams;
  return { title: `Ajouter une feuille · ${getMockSpace(id, sp.nom).name}` };
}

export default async function AddSheetPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const space = getMockSpace(id, sp.nom);
  return <CaptureFlow spaceId={id} spaceName={space.name} />;
}
