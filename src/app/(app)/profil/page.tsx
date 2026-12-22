import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { LogoutButton, ProfileForm, QuotaBar } from "@/components/app-forms";
import { btnGhost, btnSmall, Card, PageHeader } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { requirePageUser } from "@/server/page-auth";
import { getUsage } from "@/server/quota";

export const metadata: Metadata = { title: "Profil" };

export default async function ProfilePage() {
  const user = await requirePageUser();
  const usage = await getUsage(user.id);

  return (
    <>
      <PageHeader
        title="Profil"
        subtitle="Vos informations, la langue de l’interface et votre quota de feuilles."
      />
      <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_19rem]">
        <Card>
          <ProfileForm
            initial={{
              name: user.name,
              email: user.email,
              language: user.language,
              outputMode: user.defaultOutputMode,
            }}
          />
        </Card>

        <div className="grid gap-5">
          <Card>
            <h2 className="flex items-center gap-2 text-base font-bold">
              <Icon name="clock" className="size-5 text-green-hover" />
              Quota du mois
            </h2>
            <p className="mt-3 text-2xl font-bold">
              {usage.used} <span className="text-base font-semibold text-ink-2">/ {usage.limit} feuilles</span>
            </p>
            <div className="mt-3">
              <QuotaBar used={usage.used} limit={usage.limit} />
            </div>
            <p className="mt-2 text-sm text-ink-2">
              Il vous reste {usage.remaining} feuille{usage.remaining > 1 ? "s" : ""} ce mois-ci. Remise
              à zéro le {formatDate(usage.resetsAt)}.
            </p>
            <Link href="/profil/quota" className={`${btnGhost} ${btnSmall} mt-4`}>
              Voir le détail du quota
            </Link>
          </Card>

          <Card>
            <h2 className="text-base font-bold">Compte</h2>
            <p className="mt-1 text-sm text-ink-2">
              La suppression du compte efface définitivement vos espaces et vos feuilles.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <LogoutButton />
              <Link
                href="/profil/supprimer"
                className={`${btnSmall} inline-flex min-h-11 items-center gap-1.5 rounded-full border border-red/40 px-3 font-semibold text-red no-underline hover:bg-red-soft`}
              >
                <Icon name="trash" className="size-4" />
                Supprimer mon compte
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
