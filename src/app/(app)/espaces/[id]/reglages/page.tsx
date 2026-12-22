import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { DeleteSpaceButton, SpaceSettingsForm } from "@/components/app-forms";
import { SpaceTabs } from "@/components/space-tabs";
import { btnGhost, Card, PageHeader } from "@/components/ui";
import { requirePageUser } from "@/server/page-auth";
import { getSpaceDetail } from "@/server/views";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const user = await requirePageUser();
  const space = await getSpaceDetail(user.id, id);
  return { title: `Réglages · ${space?.name ?? "Espace"}` };
}

export default async function SettingsPage({ params }: Props) {
  const { id } = await params;
  const user = await requirePageUser();
  const space = await getSpaceDetail(user.id, id);
  if (!space) notFound();
  const isOwner = space.role === "owner";

  return (
    <>
      <PageHeader
        title={space.name}
        subtitle="Nom, description et mode de sortie préféré de l’espace."
      />
      <div className="max-w-3xl">
        <SpaceTabs spaceId={id} active="reglages" isOwner={isOwner} />

        {!isOwner ? (
          <Card className="text-center">
            <span className="mx-auto mb-3 inline-flex size-12 items-center justify-center rounded-full bg-paper text-ink-2">
              <Icon name="lock" className="size-6" />
            </span>
            <h2 className="text-lg font-bold">Réglages réservés au propriétaire</h2>
            <p className="mx-auto mt-1 max-w-md text-ink-2">
              Seul le propriétaire de l’espace peut le renommer, changer son mode de sortie ou le
              supprimer.
            </p>
            <div className="mt-5">
              <Link href={`/espaces/${id}`} className={btnGhost}>
                Retour aux feuilles
              </Link>
            </div>
          </Card>
        ) : (
          <div className="grid gap-5">
            <Card>
              <SpaceSettingsForm
                space={{
                  id: space.id,
                  name: space.name,
                  description: space.description,
                  outputMode: space.outputMode,
                }}
              />
            </Card>

            <Card className="border-red/40">
              <h2 className="text-base font-bold text-red">Zone sensible</h2>
              <p className="mt-1 max-w-xl text-sm text-ink-2">
                La suppression de l’espace efface définitivement ses feuilles, les photos restantes et
                les exports. Cette action ne peut pas être annulée.
              </p>
              <div className="mt-4">
                <DeleteSpaceButton spaceId={space.id} spaceName={space.name} />
              </div>
            </Card>
          </div>
        )}
      </div>
    </>
  );
}
