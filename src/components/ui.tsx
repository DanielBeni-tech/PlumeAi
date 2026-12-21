import type { ReactNode } from "react";
import { Icon, type IconName } from "@/components/icons";
import { SHEET_STATUS_LABEL } from "@/lib/format";
import type { SheetStatus } from "@/lib/types";

export const btnBase =
  "inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-full border px-4 py-2 font-semibold no-underline transition-colors disabled:cursor-not-allowed disabled:opacity-60";
export const btnPrimary = `${btnBase} border-transparent bg-green px-5 text-white hover:bg-green-hover`;
export const btnGhost = `${btnBase} border-line-strong bg-surface text-ink hover:bg-paper`;
export const btnQuiet = `${btnBase} border-transparent px-2.5 text-green-hover hover:bg-green-soft`;
export const btnDanger = `${btnBase} border-transparent bg-red px-5 text-white hover:bg-[#961c13]`;
export const btnSmall = "min-h-11 px-3 text-[0.9375rem] pointer-coarse:min-h-12";

type Tone = "amber" | "green" | "blue" | "red" | "neutral";

const toneClass: Record<Tone, string> = {
  amber: "bg-amber-soft text-amber-ink",
  green: "bg-green-soft text-green-hover",
  blue: "bg-blue-soft text-blue",
  red: "bg-red-soft text-red",
  neutral: "bg-paper text-ink-2 border border-line",
};

export function Chip({
  tone = "neutral",
  icon,
  children,
  className = "",
}: {
  tone?: Tone;
  icon?: IconName;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-semibold ${toneClass[tone]} ${className}`}
    >
      {icon && <Icon name={icon} className="size-4" />}
      {children}
    </span>
  );
}

const statusTone: Record<SheetStatus, Tone> = {
  uploaded: "blue",
  processing: "blue",
  needs_review: "amber",
  validated: "green",
  failed: "red",
};

const statusIcon: Record<SheetStatus, IconName> = {
  uploaded: "clock",
  processing: "clock",
  needs_review: "alert",
  validated: "check",
  failed: "alert",
};

export function StatusChip({ status }: { status: SheetStatus }) {
  return (
    <Chip tone={statusTone[status]} icon={statusIcon[status]}>
      {SHEET_STATUS_LABEL[status]}
    </Chip>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && <div className="mt-1.5 max-w-2xl text-ink-2">{subtitle}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  text,
  children,
}: {
  icon: IconName;
  title: string;
  text: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line-strong bg-surface px-6 py-12 text-center">
      <span className="mb-3 inline-flex size-12 items-center justify-center rounded-full bg-green-soft text-green-hover">
        <Icon name={icon} className="size-6" />
      </span>
      <h2 className="text-lg font-bold">{title}</h2>
      <p className="mt-1 max-w-md text-ink-2">{text}</p>
      {children && <div className="mt-5 flex flex-wrap justify-center gap-2">{children}</div>}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6 ${className}`}>
      {children}
    </div>
  );
}

export function Avatar({ label, className = "" }: { label: string; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-green-soft text-sm font-bold text-green-hover ${className}`}
    >
      {label}
    </span>
  );
}
