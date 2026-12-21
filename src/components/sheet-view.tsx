"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Icon } from "@/components/icons";
import { TaskTopbar } from "@/components/task-topbar";
import {
  btnGhost,
  btnPrimary,
  btnQuiet,
  btnSmall,
  Card,
  Chip,
} from "@/components/ui";
import { formatDate } from "@/lib/format";
import {
  loadSheetView,
  persistView,
  removeSheet,
  setSheetPhoto,
  simulationRows,
  type SheetRowData,
  type SheetView,
} from "@/lib/sheet-store";
import type { SheetStatus } from "@/lib/types";

const PAGE_TITLE: Record<SheetStatus, string> = {
  uploaded: "Traitement de la feuille",
  processing: "Traitement de la feuille",
  needs_review: "Correction de la feuille",
  failed: "Lecture impossible",
  validated: "Feuille validée",
};

const DIALOG_CLASS =
  "m-auto max-h-[92dvh] overflow-hidden rounded-2xl border-0 bg-surface p-0 text-ink shadow-[0_24px_64px_rgba(27,36,48,.35)]";

const PHOTO_BG =
  "bg-[linear-gradient(145deg,#C9A87C_0%,#B08E62_55%,#9C7A50_100%)]";

function PhotoPaper({ view, zoom }: { view: SheetView; zoom?: number }) {
  const style = zoom === undefined ? undefined : ({ "--zoom": zoom } as CSSProperties);
  return (
    <div
      className={zoom === undefined ? "photo-paper" : "photo-paper zoom-paper"}
      style={style}
      aria-hidden="true"
    >
      <div className="photo-paper__title">{view.title}</div>
      <div className="photo-paper__sub">
        {view.authorName} · {view.dateLabel}
      </div>
      <ol>
        {view.rows.map((row) => (
          <li key={row.id}>{row.text}</li>
        ))}
      </ol>
    </div>
  );
}

function ActualPhoto({
  view,
  zoom,
  compact = false,
}: {
  view: SheetView;
  zoom?: number;
  compact?: boolean;
}) {
  const style = zoom === undefined ? undefined : ({ "--zoom": zoom } as CSSProperties);
  const className =
    zoom !== undefined
      ? "zoom-photo"
      : compact
        ? "max-h-[42dvh] w-auto max-w-full rounded-sm shadow-[0_10px_24px_rgba(27,36,48,.28)]"
        : "max-h-[58dvh] w-auto rounded-sm shadow-[0_10px_24px_rgba(27,36,48,.28)]";
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={view.photoUrl ?? ""} alt="Photo de la feuille" style={style} className={className} />
  );
}

function EditableRows({
  rows,
  canEdit,
  onChange,
}: {
  rows: SheetRowData[];
  canEdit: boolean;
  onChange: (rows: SheetRowData[]) => void;
}) {
  const refs = useRef(new Map<string, HTMLInputElement>());
  const counter = useRef(0);

  function update(id: string, text: string) {
    onChange(rows.map((row) => (row.id === id ? { ...row, text, doubt: false } : row)));
  }
  function remove(id: string) {
    onChange(rows.filter((row) => row.id !== id));
  }
  function add() {
    counter.current += 1;
    const id = `r-new-${counter.current}`;
    onChange([...rows, { id, text: "", doubt: false }]);
    requestAnimationFrame(() => refs.current.get(id)?.focus());
  }

  return (
    <>
      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line-strong bg-paper px-4 py-5 text-center text-ink-2">
          Aucune ligne pour l’instant.
        </p>
      ) : (
        <ol className="grid list-none gap-2 p-0">
          {rows.map((row, index) => {
            const n = index + 1;
            const inputId = `line-${n}`;
            const flagId = `line-flag-${n}`;
            return (
              <li
                key={row.id}
                className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-1 rounded-xl border p-1.5 min-[30rem]:grid-cols-[auto_auto_minmax(0,1fr)_auto] min-[30rem]:gap-1.5 ${
                  row.doubt ? "border-amber bg-amber-soft" : "border-line bg-surface"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="grid w-6 cursor-grab place-items-center text-line-strong"
                >
                  <Icon name="grip" className="size-4" />
                </span>
                <span
                  aria-hidden="true"
                  className="hidden w-6 text-center text-sm font-semibold text-ink-2 tabular-nums min-[30rem]:block"
                >
                  {n}
                </span>
                <div className="min-w-0">
                  <label className="sr-only" htmlFor={inputId}>
                    {row.doubt ? `Ligne ${n}, à vérifier` : `Ligne ${n}`}
                  </label>
                  <input
                    ref={(el) => {
                      if (el) refs.current.set(row.id, el);
                      else refs.current.delete(row.id);
                    }}
                    id={inputId}
                    type="text"
                    value={row.text}
                    readOnly={!canEdit}
                    disabled={!canEdit}
                    autoComplete="off"
                    spellCheck={false}
                    aria-describedby={row.doubt ? flagId : undefined}
                    onChange={(e) => update(row.id, e.target.value)}
                    className={`min-h-12 w-full rounded-[10px] border bg-surface px-2 text-base font-semibold tracking-wide disabled:bg-paper disabled:text-ink-2 min-[30rem]:px-2.5 ${
                      row.doubt ? "border-amber" : "border-line-strong"
                    }`}
                  />
                  <span
                    id={flagId}
                    className="mt-0.5 flex items-center gap-1 px-0.5 text-[0.8125rem] font-semibold text-amber-ink empty:hidden"
                    aria-live="polite"
                  >
                    {row.doubt && (
                      <>
                        <Icon name="alert" className="size-4" />À vérifier sur la photo
                      </>
                    )}
                  </span>
                </div>
                {canEdit ? (
                  <button
                    type="button"
                    onClick={() => remove(row.id)}
                    aria-label={`Supprimer la ligne ${n}`}
                    className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-full text-ink-2 hover:bg-red-soft hover:text-red"
                  >
                    <Icon name="trash" className="size-5" />
                  </button>
                ) : (
                  <span className="w-2" aria-hidden="true" />
                )}
              </li>
            );
          })}
        </ol>
      )}

      {canEdit && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 p-1">
          <span className="inline-flex items-center gap-1.5 text-sm text-ink-2">
            <Icon name="check" className="size-4 text-green" />
            Enregistré automatiquement
          </span>
          <button type="button" onClick={add} className={`${btnQuiet} ${btnSmall}`}>
            <Icon name="plus" className="size-5" />
            Ajouter une ligne
          </button>
        </div>
      )}
    </>
  );
}

export function SheetViewClient({ id }: { id: string }) {
  const router = useRouter();
  const [view, setView] = useState<SheetView | null>(null);
  const [missing, setMissing] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [editing, setEditing] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const photoDialogRef = useRef<HTMLDialogElement>(null);
  const confirmDialogRef = useRef<HTMLDialogElement>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      const found = loadSheetView(id);
      if (found) setView(found);
      else setMissing(true);
    }, 0);
    return () => clearTimeout(timer);
  }, [id]);

  // Traitement simulé : une feuille « en traitement » passe à « à corriger » après un court délai.
  useEffect(() => {
    if (!view || view.status !== "processing") return;
    const timer = setTimeout(() => {
      const rows = view.rows.length > 0 ? view.rows : simulationRows();
      const next: SheetView = { ...view, status: "needs_review", rows };
      persistView(next);
      setView(next);
    }, 1800);
    return () => clearTimeout(timer);
  }, [view]);

  function change(patch: Partial<SheetView>) {
    if (!view) return;
    const next = { ...view, ...patch };
    setView(next);
    persistView(next);
  }

  function validate() {
    if (!view) return;
    const next: SheetView = {
      ...view,
      status: "validated",
      validatedLabel: formatDate(new Date().toISOString()),
    };
    setSheetPhoto(view.id, null);
    persistView(next);
    setView(next);
    confirmDialogRef.current?.close();
    router.replace(`/feuilles/${view.id}`);
  }

  function retry() {
    if (!view) return;
    change({ status: "processing", rows: [] });
  }

  function deleteSheet() {
    if (!view) return;
    removeSheet(view.id);
    deleteDialogRef.current?.close();
    router.push(`/espaces/${view.spaceId}`);
  }

  if (missing) {
    return (
      <div className="flex min-h-dvh flex-col">
        <TaskTopbar backHref="/accueil" backLabel="Retour à l’accueil" eyebrow="Plume AI" title="Feuille introuvable" />
        <main className="mx-auto w-full max-w-xl flex-1 px-4 py-8">
          <Card className="text-center">
            <h1 className="text-lg font-bold">Cette feuille n’existe pas ou plus</h1>
            <p className="mt-1 text-ink-2">Elle a peut-être été supprimée. Retournez à vos espaces pour continuer.</p>
            <div className="mt-5">
              <Link href="/accueil" className={btnPrimary}>
                Retour à mes espaces
              </Link>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  if (!view) {
    return (
      <div className="flex min-h-dvh flex-col">
        <TaskTopbar backHref="/accueil" backLabel="Retour à l’accueil" eyebrow="Plume AI" title="Feuille" />
        <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6" aria-busy="true" aria-label="Chargement de la feuille">
          <div className="animate-pulse space-y-3">
            <div className="h-7 w-48 rounded-lg bg-line" />
            <div className="h-40 rounded-2xl border border-line bg-surface" />
            <div className="h-40 rounded-2xl border border-line bg-surface" />
          </div>
        </main>
      </div>
    );
  }

  const backHref = `/espaces/${view.spaceId}`;
  const doubtCount = view.rows.filter((row) => row.doubt).length;
  const allChecked = doubtCount === 0 && view.rows.length > 0;

  return (
    <div className="flex min-h-dvh flex-col">
      <TaskTopbar
        backHref={backHref}
        backLabel="Retour à l’espace"
        eyebrow={`${view.spaceName} · Feuilles`}
        title={PAGE_TITLE[view.status]}
      />

      <main
        className={`mx-auto w-full px-[max(1rem,env(safe-area-inset-left))] pt-4 md:px-6 md:py-8 ${
          view.status === "needs_review" ? "max-w-[72rem]" : "max-w-3xl"
        } ${
          view.status === "needs_review" && view.canEdit
            ? "pb-[calc(5.5rem+1.5rem+env(safe-area-inset-bottom))]"
            : "pb-[calc(2.5rem+env(safe-area-inset-bottom))]"
        }`}
      >
        {/* C3 — Traitement */}
        {(view.status === "processing" || view.status === "uploaded") && (
          <section className="mx-auto max-w-xl rounded-2xl border border-line bg-surface p-6 text-center shadow-card sm:p-8">
            <span className="mx-auto mb-4 inline-flex size-14 items-center justify-center rounded-full bg-blue-soft text-blue">
              <Icon name="clock" className="size-7 animate-pulse" />
            </span>
            <h1 className="text-xl font-bold">Lecture de la feuille en cours…</h1>
            <p className="mt-2 text-ink-2">
              L’IA lit les lignes de la photo. Cela prend quelques secondes. Vous pouvez quitter cet
              écran : le traitement continue et la feuille apparaîtra dans l’espace.
            </p>
            <div
              role="progressbar"
              aria-label="Traitement en cours"
              className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-blue-soft"
            >
              <div className="h-full w-1/2 animate-pulse rounded-full bg-blue" />
            </div>
            <p className="mt-3 text-sm text-ink-2">Photo de la feuille : {view.dateLabel}</p>
            <div className="mt-5">
              <Link href={backHref} className={btnGhost}>
                Retour à l’espace
              </Link>
            </div>
          </section>
        )}

        {/* C6 — Échec de lecture */}
        {view.status === "failed" && (
          <section className="rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-8">
            <Chip tone="red" icon="alert">
              Échec de lecture
            </Chip>
            <h1 className="mt-3 text-xl font-bold">Nous n’avons pas pu lire cette feuille.</h1>
            <p className="mt-2 text-ink-2">
              Votre quota n’a pas été utilisé. Reprenez la photo ou réessayez la lecture.
            </p>

            {view.photoUrl && (
              <div className={`mt-4 overflow-hidden rounded-2xl border border-line ${PHOTO_BG} p-4`}>
                <ActualPhoto view={view} compact />
              </div>
            )}

            <h2 className="mt-5 text-sm font-bold">Conseils pour une bonne lecture</h2>
            <ul className="mt-2 grid list-none gap-1.5 p-0 text-ink-2">
              {[
                "Écrivez en majuscules, une personne par ligne.",
                "Tenez le téléphone stable, bien au-dessus de la feuille.",
                "Évitez les ombres et les reflets.",
                "Cadrez toute la feuille, les quatre bords visibles.",
              ].map((tip) => (
                <li key={tip} className="flex items-start gap-2">
                  <Icon name="check" className="mt-1 size-4 shrink-0 text-green" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <button type="button" onClick={retry} className={btnPrimary}>
                <Icon name="clock" className="size-5" />
                Réessayer
              </button>
              <Link href={`/espaces/${view.spaceId}/ajouter`} className={btnGhost}>
                <Icon name="camera" className="size-5" />
                Reprendre la photo
              </Link>
              <button
                type="button"
                onClick={() => deleteDialogRef.current?.showModal()}
                className={`${btnQuiet} ${btnSmall}`}
              >
                <Icon name="trash" className="size-4" />
                Supprimer la feuille
              </button>
            </div>
          </section>
        )}

        {/* C4 — Correction */}
        {view.status === "needs_review" && (
          <>
            <div className="mb-4">
              <div className="flex flex-wrap items-center gap-2">
                <span aria-live="polite">
                  {view.rows.length === 0 ? (
                    <Chip tone="amber" icon="alert">
                      Aucune ligne
                    </Chip>
                  ) : allChecked ? (
                    <Chip tone="green" icon="check">
                      Toutes les lignes sont vérifiées — {view.rows.length} au total
                    </Chip>
                  ) : (
                    <Chip tone="amber" icon="alert">
                      {doubtCount} {doubtCount > 1 ? "lignes à vérifier" : "ligne à vérifier"} sur{" "}
                      {view.rows.length}
                    </Chip>
                  )}
                </span>
                {!view.canEdit && (
                  <Chip tone="neutral" icon="lock">
                    Lecture seule
                  </Chip>
                )}
              </div>

              <div className="mt-3 max-w-[42rem]">
                <label htmlFor="sheet-title" className="mb-1 block text-sm font-semibold text-ink-2">
                  Titre de la feuille
                </label>
                <input
                  id="sheet-title"
                  type="text"
                  value={view.title}
                  readOnly={!view.canEdit}
                  disabled={!view.canEdit}
                  autoComplete="off"
                  onChange={(e) => change({ title: e.target.value })}
                  className="min-h-12 w-full rounded-xl border border-line-strong bg-surface px-3 py-2 text-xl font-bold tracking-tight disabled:border-line disabled:bg-paper disabled:text-ink-2"
                />
              </div>
              <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink-2">
                <span>Ajoutée par {view.authorName}</span>
                <span aria-hidden="true">·</span>
                <span>{view.dateLabel}</span>
              </p>
            </div>

            {!view.canEdit && (
              <p className="mb-4 flex items-start gap-2 rounded-2xl border border-line bg-surface px-4 py-3 text-sm text-ink-2">
                <Icon name="lock" className="mt-0.5 size-4 shrink-0" />
                Seul l’auteur de la feuille ou le propriétaire de l’espace peut la corriger. Vous
                pouvez consulter les lignes.
              </p>
            )}

            <div className="editor-wrap">
              <div className="editor-grid grid items-start gap-4">
                <section className="photo-col" aria-label="Photo de la feuille">
                  <div
                    className={`photo-frame relative grid aspect-3/4 place-items-center overflow-hidden rounded-2xl border border-line p-4 shadow-card ${PHOTO_BG}`}
                  >
                    {view.photoUrl ? <ActualPhoto view={view} /> : <PhotoPaper view={view} />}
                    <div className="absolute top-3 right-3 flex gap-1">
                      <button
                        type="button"
                        onClick={() => photoDialogRef.current?.showModal()}
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-black/20 bg-surface/95 px-3 py-1.5 text-[0.9375rem] font-semibold text-ink shadow-[0_2px_8px_rgba(27,36,48,.2)] hover:bg-surface pointer-coarse:min-h-12"
                      >
                        <Icon name="zoom" className="size-5" />
                        Agrandir
                      </button>
                    </div>
                  </div>
                </section>

                <section
                  className="rounded-2xl border border-line bg-surface p-3 shadow-card"
                  aria-labelledby="lines-title"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1 pt-1 pb-3">
                    <div>
                      <h2 id="lines-title" className="text-base font-bold">
                        Lignes extraites
                      </h2>
                      {view.canEdit && (
                        <p className="mt-1 text-sm text-ink-2">
                          Corrigez les lignes surlignées, puis validez.
                        </p>
                      )}
                    </div>
                  </div>
                  <EditableRows
                    rows={view.rows}
                    canEdit={view.canEdit}
                    onChange={(rows) => change({ rows })}
                  />
                </section>
              </div>
            </div>

            {view.canEdit && (
              <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 border-t border-line bg-surface/95 pt-3 pr-[max(1rem,env(safe-area-inset-right))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] backdrop-blur-md">
                <p className="m-0 flex max-w-[34ch] items-center gap-1.5 text-sm text-ink-2 max-[479px]:hidden">
                  <Icon name="lock" className="size-4 shrink-0" />
                  <span>La photo sera supprimée après validation. Le texte reste modifiable.</span>
                </p>
                <button
                  type="button"
                  onClick={() => confirmDialogRef.current?.showModal()}
                  className={`${btnPrimary} max-[479px]:w-full`}
                >
                  <Icon name="check" className="size-5" />
                  Valider la feuille
                </button>
              </div>
            )}
          </>
        )}

        {/* C7 — Feuille validée */}
        {view.status === "validated" && (
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Chip tone="green" icon="check">
                Validée
              </Chip>
              <Chip tone="neutral" icon="lock">
                Photo supprimée
              </Chip>
              {!view.canEdit && <Chip tone="neutral">Lecture seule</Chip>}
            </div>

            {!editing ? (
              <>
                <h1 className="mt-3 text-2xl font-bold tracking-tight">{view.title}</h1>
                <p className="mt-1 text-sm text-ink-2">
                  Ajoutée par {view.authorName} · Validée le {view.validatedLabel ?? view.dateLabel}
                </p>

                <div className="mt-5 rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5">
                  {view.rows.length === 0 ? (
                    <p className="text-ink-2">Aucune ligne dans cette feuille.</p>
                  ) : (
                    <ol className="grid list-none gap-1 p-0">
                      {view.rows.map((row, index) => (
                        <li
                          key={row.id}
                          className="flex items-baseline gap-3 rounded-xl px-2 py-2.5"
                        >
                          <span
                            aria-hidden="true"
                            className="w-6 shrink-0 text-right text-sm font-semibold text-ink-2 tabular-nums"
                          >
                            {index + 1}
                          </span>
                          <span className="font-semibold tracking-wide text-ink">
                            {row.text || <span className="font-normal text-ink-2">(vide)</span>}
                          </span>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>

                {savedNotice && (
                  <p role="status" className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-green-hover">
                    <Icon name="check" className="size-4" />
                    Modifications enregistrées.
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  {view.canEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(true);
                        setSavedNotice(false);
                      }}
                      className={btnGhost}
                    >
                      <Icon name="pencil" className="size-5" />
                      Modifier
                    </button>
                  )}
                  <Link href={`/espaces/${view.spaceId}/exporter?feuilles=${view.id}`} className={btnGhost}>
                    <Icon name="download" className="size-5" />
                    Exporter cette feuille
                  </Link>
                  {view.canEdit && (
                    <button
                      type="button"
                      onClick={() => deleteDialogRef.current?.showModal()}
                      className={`${btnQuiet} ${btnSmall}`}
                    >
                      <Icon name="trash" className="size-4" />
                      Supprimer
                    </button>
                  )}
                </div>
              </>
            ) : (
              <div className="mt-4 grid gap-4">
                <div>
                  <label htmlFor="sheet-title" className="mb-1 block text-sm font-semibold text-ink-2">
                    Titre de la feuille
                  </label>
                  <input
                    id="sheet-title"
                    type="text"
                    value={view.title}
                    autoComplete="off"
                    onChange={(e) => change({ title: e.target.value })}
                    className="min-h-12 w-full max-w-[42rem] rounded-xl border border-line-strong bg-surface px-3 py-2 text-xl font-bold tracking-tight"
                  />
                </div>
                <div className="rounded-2xl border border-line bg-surface p-3 shadow-card">
                  <EditableRows
                    rows={view.rows}
                    canEdit
                    onChange={(rows) => change({ rows })}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditing(false);
                      setSavedNotice(true);
                    }}
                    className={btnPrimary}
                  >
                    <Icon name="check" className="size-5" />
                    Enregistrer les modifications
                  </button>
                  <button type="button" onClick={() => setEditing(false)} className={btnGhost}>
                    Annuler
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Dialogue d'agrandissement de la photo */}
      <dialog
        ref={photoDialogRef}
        aria-labelledby="zoom-title"
        className={`${DIALOG_CLASS} w-[min(92vw,44rem)]`}
        onClose={() => setZoom(1)}
      >
        <div className="flex items-center justify-between gap-2 border-b border-line px-5 py-4">
          <h1 id="zoom-title" className="text-[1.0625rem] font-bold">
            Photo de la feuille
          </h1>
          <form method="dialog">
            <button
              type="submit"
              autoFocus
              aria-label="Fermer l’agrandissement"
              className="inline-flex min-h-12 min-w-12 items-center justify-center rounded-full p-2 text-ink hover:bg-line"
            >
              <Icon name="close" className="size-5" />
            </button>
          </form>
        </div>
        <div
          tabIndex={0}
          role="region"
          aria-label="Photo agrandie, défilable"
          className={`grid h-[min(66dvh,34rem)] place-items-center overflow-auto overscroll-contain p-4 ${PHOTO_BG}`}
        >
          {view.photoUrl ? <ActualPhoto view={view} zoom={zoom} /> : <PhotoPaper view={view} zoom={zoom} />}
        </div>
        <div className="flex flex-wrap justify-center gap-2 border-t border-line px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.75, z - 0.25))}
            aria-label="Réduire le zoom"
            className={`${btnGhost} ${btnSmall}`}
          >
            <Icon name="zoom" className="size-5" />
            Réduire
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.5, z + 0.25))}
            aria-label="Agrandir le zoom"
            className={`${btnGhost} ${btnSmall}`}
          >
            <Icon name="plus" className="size-5" />
            Agrandir
          </button>
          <span
            className="inline-flex items-center rounded-full bg-blue-soft px-2.5 py-1 text-sm font-semibold text-blue"
            aria-live="polite"
          >
            {Math.round(zoom * 100)} %
          </span>
        </div>
      </dialog>

      {/* C5 — Confirmation de validation */}
      <dialog
        ref={confirmDialogRef}
        aria-labelledby="confirm-title"
        aria-describedby="confirm-desc"
        className={`${DIALOG_CLASS} w-[min(92vw,26rem)]`}
      >
        <div className="px-5 py-4">
          <h1 id="confirm-title" className="mb-2 text-[1.1875rem] font-bold">
            Valider cette feuille ?
          </h1>
          <p id="confirm-desc" className="mb-2 text-ink-2">
            La photo sera supprimée. Vous pourrez encore modifier le texte si vous en avez le droit.
          </p>
        </div>
        <div className="flex flex-wrap-reverse justify-end gap-2 px-5 pb-5">
          <button
            type="button"
            autoFocus
            onClick={() => confirmDialogRef.current?.close()}
            className={`${btnGhost} min-h-12 flex-auto`}
          >
            Continuer à corriger
          </button>
          <button type="button" onClick={validate} className={`${btnPrimary} min-h-12 flex-auto`}>
            Valider
          </button>
        </div>
      </dialog>

      {/* Confirmation de suppression */}
      <dialog
        ref={deleteDialogRef}
        aria-labelledby="delete-title"
        aria-describedby="delete-desc"
        className={`${DIALOG_CLASS} w-[min(92vw,26rem)]`}
      >
        <div className="px-5 py-4">
          <h1 id="delete-title" className="mb-2 text-[1.1875rem] font-bold">
            Supprimer cette feuille ?
          </h1>
          <p id="delete-desc" className="mb-2 text-ink-2">
            La feuille et ses lignes seront supprimées définitivement. Si elle n’était pas validée,
            sa photo sera aussi effacée.
          </p>
        </div>
        <div className="flex flex-wrap-reverse justify-end gap-2 px-5 pb-5">
          <button
            type="button"
            autoFocus
            onClick={() => deleteDialogRef.current?.close()}
            className={`${btnGhost} min-h-12 flex-auto`}
          >
            Annuler
          </button>
          <button type="button" onClick={deleteSheet} className={`${btnPrimary} min-h-12 flex-auto`}>
            Supprimer
          </button>
        </div>
      </dialog>
    </div>
  );
}
