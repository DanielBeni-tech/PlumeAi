import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth-forms";
import { AuthShell } from "@/components/auth-shell";

export const metadata: Metadata = { title: "Mot de passe oublié" };

type Props = { searchParams: Promise<{ token?: string }> };

export default async function MotDePasseOubliePage({ searchParams }: Props) {
  const { token = "" } = await searchParams;
  return (
    <AuthShell title="Mot de passe oublié">
      <ForgotPasswordForm initialToken={token} />
    </AuthShell>
  );
}
