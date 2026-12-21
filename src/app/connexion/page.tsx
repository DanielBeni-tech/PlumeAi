import type { Metadata } from "next";
import { SignInForm } from "@/components/auth-forms";
import { AuthShell } from "@/components/auth-shell";

export const metadata: Metadata = { title: "Connexion" };

export default function ConnexionPage() {
  return (
    <AuthShell title="Se connecter" subtitle="Retrouvez vos espaces et vos feuilles.">
      <SignInForm />
    </AuthShell>
  );
}
