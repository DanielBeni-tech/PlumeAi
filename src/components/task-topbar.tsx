import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/icons";

export function TaskTopbar({
  backHref,
  backLabel,
  eyebrow,
  title,
}: {
  backHref: string;
  backLabel: string;
  eyebrow: string;
  title: string;
}) {
  return (
    <header className="sticky top-0 z-10 flex items-center gap-2 border-b border-line bg-paper/90 px-[max(0.75rem,env(safe-area-inset-left))] pt-[max(0.5rem,env(safe-area-inset-top))] pb-2 backdrop-blur-md">
      <Link
        href={backHref}
        aria-label={backLabel}
        className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-full p-2 text-ink no-underline hover:bg-line"
      >
        <Icon name="back" className="size-5" />
      </Link>
      <div className="min-w-0 flex-1">
        <span className="block truncate text-[0.8125rem] leading-tight text-ink-2">{eyebrow}</span>
        <span className="block truncate font-bold leading-snug">{title}</span>
      </div>
      <Image
        src="/brand/plume-logo-horizontal.svg"
        alt="Plume AI"
        width={102}
        height={28}
        unoptimized
        className="hidden h-7 w-auto min-[600px]:block"
      />
    </header>
  );
}
