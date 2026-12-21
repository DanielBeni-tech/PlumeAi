import type { Metadata } from "next";
import { SignUpForm } from "@/components/auth-forms";
import { AuthShell } from "@/components/auth-shell";

export const metadata: Metadata = { title: "Inscription" };

export default function InscriptionPage() {
  return (
    <AuthShell title="Créer un compte" subtitle="Quelques secondes suffisent pour commencer.">
      <SignUpForm />
    </AuthShell>
  );
}
