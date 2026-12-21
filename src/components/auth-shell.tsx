import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

/** Cadre commun des écrans de compte A1–A4 (sans la coquille de l'application). */
export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col px-4 pt-[max(2rem,env(safe-area-inset-top))] pb-10">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col">
        <Link
          href="/bienvenue"
          className="mx-auto mb-6 inline-flex min-h-12 items-center"
          aria-label="Plume AI — Bienvenue"
        >
          <Image
            src="/brand/plume-logo-horizontal.svg"
            alt="Plume AI"
            width={172}
            height={48}
            unoptimized
            priority
            className="h-11 w-auto"
          />
        </Link>
        <main className="rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-7">
          <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-1.5 text-ink-2">{subtitle}</p>}
          <div className="mt-5">{children}</div>
        </main>
        <p className="mt-6 text-center text-sm text-ink-2">Le papier, pas la machine.</p>
      </div>
    </div>
  );
}
