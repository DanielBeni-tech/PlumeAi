import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { ProfileForm, QuotaBar } from "@/components/mock-forms";
import { btnGhost, btnSmall, Card, PageHeader } from "@/components/ui";
import { mockQuota, mockUser } from "@/lib/mock";

export const metadata: Metadata = { title: "Profil" };

export default function ProfilePage() {
  const remaining = Math.max(0, mockQuota.limit - mockQuota.used);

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
              name: mockUser.name,
              email: mockUser.email,
              language: "fr",
              outputMode: "table",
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
              {mockQuota.used} <span className="text-base font-semibold text-ink-2">/ {mockQuota.limit} feuilles</span>
            </p>
            <div className="mt-3">
              <QuotaBar used={mockQuota.used} limit={mockQuota.limit} />
            </div>
            <p className="mt-2 text-sm text-ink-2">
              Il vous reste {remaining} feuille{remaining > 1 ? "s" : ""} ce mois-ci. Remise à zéro le{" "}
              {mockQuota.resetLabel}.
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
              <Link href="/bienvenue" className={`${btnGhost} ${btnSmall}`}>
                <Icon name="logout" className="size-4" />
                Se déconnecter
              </Link>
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
