import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { AppNav } from "@/components/app-nav";
import { OfflineBanner } from "@/components/offline-banner";
import { Avatar } from "@/components/ui";
import { initials } from "@/lib/format";

export function AppShell({ children, userName }: { children: ReactNode; userName: string }) {
  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <aside className="sticky top-0 hidden h-dvh w-60 shrink-0 flex-col border-r border-line bg-surface/70 px-4 py-5 md:flex">
        <Link href="/accueil" className="mb-6 inline-flex px-2" aria-label="Plume AI — Accueil">
          <Image
            src="/brand/plume-logo-horizontal.svg"
            alt="Plume AI"
            width={144}
            height={40}
            unoptimized
            className="h-9 w-auto"
          />
        </Link>
        <AppNav variant="sidebar" />
        <p className="mt-auto px-3 text-xs leading-relaxed text-ink-2">
          Le papier, pas la machine. Vos photos sont supprimées après validation.
        </p>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-paper/90 px-[max(1rem,env(safe-area-inset-left))] pt-[max(0.6rem,env(safe-area-inset-top))] pb-2.5 backdrop-blur-md md:hidden">
          <Link href="/accueil" className="inline-flex" aria-label="Plume AI — Accueil">
            <Image
              src="/brand/plume-logo-horizontal.svg"
              alt="Plume AI"
              width={128}
              height={36}
              unoptimized
              className="h-8 w-auto"
            />
          </Link>
          <Link
            href="/profil"
            aria-label="Ouvrir mon profil"
            className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-full no-underline"
          >
            <Avatar label={initials(userName)} className="size-9" />
          </Link>
        </header>

        <OfflineBanner />

        <main className="mx-auto w-full max-w-5xl flex-1 px-[max(1rem,env(safe-area-inset-left))] pt-5 pb-[calc(5rem+1.5rem+env(safe-area-inset-bottom))] md:px-8 md:py-8">
          {children}
        </main>
      </div>

      <nav
        aria-label="Navigation principale"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 backdrop-blur-md md:hidden"
      >
        <AppNav variant="bottom" />
      </nav>
    </div>
  );
}
