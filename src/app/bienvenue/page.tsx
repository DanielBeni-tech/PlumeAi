import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { Icon } from "@/components/icons";
import { btnGhost, btnPrimary } from "@/components/ui";

export const metadata: Metadata = { title: "Bienvenue" };

export default function BienvenuePage() {
  return (
    <AuthShell title="Bienvenue sur Plume AI">
      <p className="text-ink-2">
        Photographiez ou importez vos listes et tableaux, manuscrits ou imprimés. Plume AI les transforme en données propres,
        que vous corrigez puis exportez en Excel, CSV, Word ou PDF. Seul ou en équipe.
      </p>
      <div className="mt-6 grid gap-3">
        <Link href="/inscription" className={`${btnPrimary} w-full`}>
          <Icon name="plus" className="size-5" />
          Créer un compte
        </Link>
        <Link href="/connexion" className={`${btnGhost} w-full`}>
          <Icon name="user" className="size-5" />
          Se connecter
        </Link>
      </div>
    </AuthShell>
  );
}
