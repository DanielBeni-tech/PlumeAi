import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { NewSpaceForm } from "@/components/mock-forms";
import { btnQuiet, btnSmall, Card, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Nouvel espace" };

export default function NewSpacePage() {
  return (
    <>
      <PageHeader
        title="Nouvel espace"
        subtitle="Un espace regroupe les feuilles d’une même réunion ou d’un même événement."
      />
      <div className="max-w-2xl">
        <Card>
          <NewSpaceForm />
        </Card>
        <p className="mt-4">
          <Link href="/accueil" className={`${btnQuiet} ${btnSmall}`}>
            <Icon name="back" className="size-4" />
            Retour aux espaces
          </Link>
        </p>
      </div>
    </>
  );
}
