import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import {
  btnPrimary,
  btnQuiet,
  btnSmall,
  Chip,
  EmptyState,
  PageHeader,
  StatusChip,
} from "@/components/ui";
import { pluralize } from "@/lib/format";
import { searchMock } from "@/lib/mock";

export const metadata: Metadata = { title: "Historique et recherche" };

type Props = { searchParams: Promise<{ q?: string }> };

export default async function HistoryPage({ searchParams }: Props) {
  const { q = "" } = await searchParams;
  const query = q.trim();
  const groups = searchMock(query);
  const totalSheets = groups.reduce((sum, group) => sum + group.sheets.length, 0);

  return (
    <>
      <PageHeader
        title="Historique et recherche"
        subtitle="Tous vos espaces et toutes vos feuilles, du plus récent au plus ancien. Cherchez par nom d’espace, titre de feuille ou nom extrait."
      />

      <form
        method="get"
        action="/historique"
        role="search"
        className="mb-6 flex flex-col gap-2 sm:flex-row"
      >
        <label htmlFor="search-q" className="sr-only">
          Rechercher dans mes espaces et mes feuilles
        </label>
        <div className="relative flex-1">
          <Icon
            name="search"
            className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-ink-2"
          />
          <input
            id="search-q"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Nom d’un espace, titre d’une feuille, nom extrait…"
            className="min-h-12 w-full rounded-full border border-line-strong bg-surface py-2 pr-4 pl-11"
          />
        </div>
        <button type="submit" className={btnPrimary}>
          Rechercher
        </button>
        {query && (
          <Link href="/historique" className={`${btnQuiet} ${btnSmall} min-h-12`}>
            Effacer
          </Link>
        )}
      </form>

      {groups.length === 0 ? (
        <EmptyState
          icon="search"
          title={`Aucun résultat pour « ${query} »`}
          text="Vérifiez l’orthographe ou essayez avec le nom d’un espace ou le titre d’une feuille."
        >
          <Link href="/historique" className={`${btnQuiet} ${btnSmall}`}>
            Voir tout l’historique
          </Link>
        </EmptyState>
      ) : (
        <>
          <p className="mb-3 text-sm font-semibold text-ink-2" aria-live="polite">
            {query
              ? `${pluralize(groups.length, "espace")} et ${pluralize(totalSheets, "feuille")} trouvés pour « ${query} »`
              : `${pluralize(groups.length, "espace")} · ${pluralize(totalSheets, "feuille")}`}
          </p>
          <div className="grid gap-5">
            {groups.map(({ space, role, sheets }) => (
              <section
                key={space.id}
                aria-labelledby={`space-${space.id}`}
                className="rounded-2xl border border-line bg-surface shadow-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3.5">
                  <h2 id={`space-${space.id}`} className="text-base font-bold">
                    <Link
                      href={`/espaces/${space.id}`}
                      className="inline-flex items-center gap-1.5 text-ink no-underline hover:text-green-hover"
                    >
                      {space.name}
                      <Icon name="chevronRight" className="size-4" />
                    </Link>
                  </h2>
                  <Chip tone={role === "owner" ? "green" : "neutral"}>
                    {role === "owner" ? "Propriétaire" : "Contributeur"}
                  </Chip>
                </div>
                {sheets.length === 0 ? (
                  <p className="px-5 py-4 text-sm text-ink-2">Aucune feuille dans cet espace.</p>
                ) : (
                  <ul className="grid list-none p-0">
                    {sheets.map((sheet, index) => {
                      const href = `/feuilles/${sheet.id}`;
                      return (
                        <li key={sheet.id} className={index > 0 ? "border-t border-line" : ""}>
                          <Link
                            href={href}
                            className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 no-underline hover:bg-paper"
                          >
                            <span className="min-w-0">
                              <span className="block font-semibold text-ink">{sheet.title}</span>
                              <span className="mt-0.5 block text-sm text-ink-2">
                                {sheet.dateLabel} · {sheet.authorName}
                                {sheet.lineCount > 0 ? ` · ${pluralize(sheet.lineCount, "ligne")}` : ""}
                              </span>
                            </span>
                            <StatusChip status={sheet.status} />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </>
      )}
    </>
  );
}
