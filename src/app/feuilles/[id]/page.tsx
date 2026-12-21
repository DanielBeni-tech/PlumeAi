import type { Metadata } from "next";
import { SheetViewClient } from "@/components/sheet-view";

export const metadata: Metadata = { title: "Feuille" };

type Props = { params: Promise<{ id: string }> };

export default async function SheetPage({ params }: Props) {
  const { id } = await params;
  return <SheetViewClient id={id} />;
}
