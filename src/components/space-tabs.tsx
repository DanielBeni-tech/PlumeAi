import Link from "next/link";

const tabs = [
  { key: "feuilles", label: "Feuilles" },
  { key: "membres", label: "Membres" },
  { key: "reglages", label: "Réglages", ownerOnly: true },
] as const;

export function SpaceTabs({
  spaceId,
  active,
  isOwner,
}: {
  spaceId: string;
  active: "feuilles" | "membres" | "reglages";
  isOwner: boolean;
}) {
  return (
    <nav
      aria-label="Sections de l’espace"
      className="mb-6 flex gap-1 overflow-x-auto border-b border-line"
    >
      {tabs
        .filter((tab) => !("ownerOnly" in tab && tab.ownerOnly) || isOwner)
        .map((tab) => {
          const href = tab.key === "feuilles" ? `/espaces/${spaceId}` : `/espaces/${spaceId}/${tab.key}`;
          const isActive = tab.key === active;
          return (
            <Link
              key={tab.key}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={`inline-flex min-h-12 shrink-0 items-center border-b-2 px-3.5 font-semibold no-underline ${
                isActive
                  ? "border-green text-ink"
                  : "border-transparent text-ink-2 hover:text-ink"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
    </nav>
  );
}
