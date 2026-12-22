import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { btnGhost, btnPrimary, btnSmall, Chip, EmptyState, PageHeader } from "@/components/ui";
import { OUTPUT_MODE_LABEL, formatDate } from "@/lib/format";
import { requirePageUser } from "@/server/page-auth";
import { getUsage } from "@/server/quota";
import { listMyInvitations, listSpaceSummaries } from "@/server/views";

export const metadata: Metadata = { title: "Mes espaces" };

export default async function AccueilPage() {
  const user = await requirePageUser();
  const [spaces, invitations, usage] = await Promise.all([
    listSpaceSummaries(user.id),
    listMyInvitations(user.id),
    getUsage(user.id),
  ]);
  const pendingInvites = invitations.length;
  const remaining = usage.remaining;

  return (
    <>
      <PageHeader
        title="Mes espaces"
        subtitle="Vos carnets de travail : une réunion, un événement, une liste. Chaque espace contient ses feuilles et ses membres."
        actions={
          <>
            <Link
              href="/profil/quota"
              className="inline-flex min-h-12 items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 text-sm font-semibold text-ink-2 no-underline hover:bg-paper"
            >
              <Icon name="clock" className="size-4" />
              {usage.used} / {usage.limit} feuilles ce mois-ci
            </Link>
            <Link href="/espaces/nouveau" className={btnPrimary}>
              <Icon name="plus" className="size-5" />
              Nouvel espace
            </Link>
          </>
        }
      />

      {pendingInvites > 0 && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue bg-blue-soft px-4 py-3">
          <p className="flex items-center gap-2 font-semibold text-blue">
            <Icon name="mail" className="size-5 shrink-0" />
            {pendingInvites} invitation{pendingInvites > 1 ? "s" : ""} en attente
          </p>
          <Link href="/invitations" className={`${btnGhost} ${btnSmall}`}>
            Voir mes invitations
          </Link>
        </div>
      )}

      {spaces.length === 0 ? (
        <EmptyState
          icon="home"
          title="Créez votre premier espace"
          text="Un espace regroupe les feuilles d’une même réunion ou d’un même projet. Vous pourrez ensuite y inviter d’autres personnes."
        >
          <Link href="/espaces/nouveau" className={btnPrimary}>
            <Icon name="plus" className="size-5" />
            Nouvel espace
          </Link>
        </EmptyState>
      ) : (
        <>
          <h2 className="mb-3 text-sm font-semibold tracking-wide text-ink-2 uppercase">
            {spaces.length} espace{spaces.length > 1 ? "s" : ""} · {remaining} feuille{remaining > 1 ? "s" : ""} restante{remaining > 1 ? "s" : ""} ce mois-ci
          </h2>
          <ul className="grid list-none gap-3 p-0 sm:grid-cols-2">
            {spaces.map((space) => (
              <li key={space.id}>
                <Link
                  href={`/espaces/${space.id}`}
                  className="flex h-full flex-col rounded-2xl border border-line bg-surface p-5 no-underline shadow-card transition-colors hover:border-line-strong"
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-bold text-ink">{space.name}</h3>
                    <Chip tone={space.role === "owner" ? "green" : "neutral"}>
                      {space.role === "owner" ? "Propriétaire" : "Contributeur"}
                    </Chip>
                  </div>
                  <p className="mt-1.5 text-sm text-ink-2">
                    {space.description || "Aucune description"}
                  </p>
                  <div className="mt-4 flex items-end justify-between gap-3">
                    <p className="text-sm text-ink-2">
                      {space.sheetCount} feuille{space.sheetCount > 1 ? "s" : ""} · Dernière activité le{" "}
                      {formatDate(space.lastActivityAt ?? space.createdAt)}
                      <span className="mt-0.5 block text-xs">
                        Sortie : {OUTPUT_MODE_LABEL[space.outputMode]}
                      </span>
                    </p>
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-green-soft text-green-hover">
                      <Icon name="chevronRight" className="size-5" />
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
