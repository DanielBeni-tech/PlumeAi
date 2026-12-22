import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { DeleteAccountForm } from "@/components/app-forms";
import { btnQuiet, btnSmall, Card, PageHeader } from "@/components/ui";
import { requirePageUser } from "@/server/page-auth";

export const metadata: Metadata = { title: "Supprimer mon compte" };

const consequences = [
  "Vos espaces dont vous êtes propriétaire sont supprimés, avec leurs feuilles et leurs exports.",
  "Vous êtes retiré des espaces des autres membres.",
  "Les photos déjà validées ont déjà été supprimées ; celles restantes le sont aussi.",
  "Cette action est définitive et ne peut pas être annulée.",
];

export default async function DeleteAccountPage() {
  const user = await requirePageUser();
  return (
    <>
      <PageHeader
        title="Supprimer mon compte"
        subtitle="Avant de confirmer, lisez ce qui sera effacé."
      />
      <div className="max-w-2xl">
        <Card>
          <h2 className="text-base font-bold">Ce que la suppression entraîne</h2>
          <ul className="mt-3 grid list-none gap-2 p-0">
            {consequences.map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <Icon name="alert" className="mt-0.5 size-5 shrink-0 text-amber" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </Card>

        <div className="mt-5">
          <DeleteAccountForm email={user.email} />
        </div>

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
