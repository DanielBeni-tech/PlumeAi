"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/icons";

const items: { href: string; label: string; icon: IconName }[] = [
  { href: "/accueil", label: "Espaces", icon: "home" },
  { href: "/ajouter", label: "Ajouter", icon: "camera" },
  { href: "/historique", label: "Historique", icon: "history" },
  { href: "/profil", label: "Profil", icon: "user" },
];

function isActive(pathname: string, href: string): boolean {
  if (href === "/accueil") {
    return pathname === "/accueil" || pathname.startsWith("/espaces");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppNav({ variant }: { variant: "sidebar" | "bottom" }) {
  const pathname = usePathname();

  if (variant === "bottom") {
    return (
      <div className="flex items-stretch justify-around px-1 pt-1 pb-[env(safe-area-inset-bottom)]">
        {items.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-xs font-semibold no-underline ${
                active ? "text-green-hover" : "text-ink-2 hover:text-ink"
              }`}
            >
              <Icon name={item.icon} className="size-5" />
              {item.label}
            </Link>
          );
        })}
      </div>
    );
  }

  return (
    <nav aria-label="Navigation principale" className="flex flex-col gap-1">
      {items.map((item) => {
        const active = isActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex min-h-12 items-center gap-3 rounded-xl px-3 font-semibold no-underline transition-colors ${
              active ? "bg-green-soft text-green-hover" : "text-ink-2 hover:bg-paper hover:text-ink"
            }`}
          >
            <Icon name={item.icon} className="size-5" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
