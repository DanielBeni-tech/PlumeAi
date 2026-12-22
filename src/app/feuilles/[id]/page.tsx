import type { Metadata } from "next";
import Link from "next/link";
import { TaskTopbar } from "@/components/task-topbar";
import { SheetViewClient, type SheetDetailView } from "@/components/sheet-view";
import { btnPrimary, Card } from "@/components/ui";
import { isUuid } from "@/server/http";
import { ApiError } from "@/server/http";
import { requirePageUser } from "@/server/page-auth";
import { loadSheetDetail } from "@/server/sheets";

export const metadata: Metadata = { title: "Feuille" };

type Props = { params: Promise<{ id: string }> };

export default async function SheetPage({ params }: Props) {
  const { id } = await params;
  const user = await requirePageUser();

  let sheet: SheetDetailView | null = null;
  if (isUuid(id)) {
    try {
      sheet = (await loadSheetDetail(user.id, id)) as SheetDetailView;
    } catch (error) {
      if (!(error instanceof ApiError && error.status === 404)) throw error;
    }
  }

  if (!sheet) {
    return (
      <div className="flex min-h-dvh flex-col">
        <TaskTopbar backHref="/accueil" backLabel="Retour à l’accueil" eyebrow="Plume AI" title="Feuille introuvable" />
        <main className="mx-auto w-full max-w-xl flex-1 px-4 py-8">
          <Card className="text-center">
            <h1 className="text-lg font-bold">Cette feuille n’existe pas ou plus</h1>
            <p className="mt-1 text-ink-2">
              Elle a peut-être été supprimée. Retournez à vos espaces pour continuer.
            </p>
            <div className="mt-5">
              <Link href="/accueil" className={btnPrimary}>
                Retour à mes espaces
              </Link>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  return <SheetViewClient initial={sheet} />;
}
