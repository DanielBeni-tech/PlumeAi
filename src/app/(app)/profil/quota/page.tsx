import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { QuotaBar } from "@/components/mock-forms";
import { btnQuiet, btnSmall, Card, PageHeader } from "@/components/ui";
import { mockQuota } from "@/lib/mock";

export const metadata: Metadata = { title: "Quota" };

export default function QuotaPage() {
  const remaining = Math.max(0, mockQuota.limit - mockQuota.used);
  const reached = remaining === 0;

  return (
    <>
      <PageHeader
        title="Quota"
        subtitle="Chaque feuille lue avec succès utilise une feuille de votre quota mensuel. Une lecture échouée n’utilise rien."
      />
      <div className="max-w-2xl">
        {reached && (
          <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-amber bg-amber-soft px-4 py-3 text-amber-ink">
            <Icon name="alert" className="mt-0.5 size-5 shrink-0" />
            <p className="font-semibold">
              Vous avez utilisé toutes vos feuilles gratuites ce mois-ci. Vos feuilles déjà traitées
              restent consultables et exportables.
            </p>
          </div>
        )}

        <Card>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-ink-2">Feuilles utilisées ce mois-ci</p>
              <p className="mt-1 text-4xl font-bold tracking-tight">
                {mockQuota.used}
                <span className="text-xl font-semibold text-ink-2"> / {mockQuota.limit}</span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-semibold text-ink-2">Feuilles restantes</p>
              <p className="mt-1 text-4xl font-bold tracking-tight text-green-hover">{remaining}</p>
            </div>
          </div>
          <div className="mt-5">
            <QuotaBar used={mockQuota.used} limit={mockQuota.limit} />
          </div>
          <p className="mt-3 text-sm text-ink-2">
            Le compteur se remet à zéro le {mockQuota.resetLabel}.
          </p>
        </Card>

        <Card className="mt-5">
          <h2 className="text-base font-bold">Les offres payantes arrivent plus tard</h2>
          <p className="mt-1 text-ink-2">
            Le quota gratuit permet de découvrir Plume AI. Des packs de feuilles et un abonnement
            payés en Mobile Money (MTN MoMo, Orange Money) sont prévus après la première version.
          </p>
        </Card>

        <p className="mt-4">
          <Link href="/profil" className={`${btnQuiet} ${btnSmall}`}>
            <Icon name="back" className="size-4" />
            Retour au profil
          </Link>
        </p>
      </div>
    </>
  );
}
