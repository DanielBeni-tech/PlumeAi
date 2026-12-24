"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { Icon } from "@/components/icons";
import { TaskTopbar } from "@/components/task-topbar";
import { btnGhost, btnPrimary, btnQuiet, btnSmall, Chip } from "@/components/ui";
import { apiFetch, errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import type { SheetDetail, SheetStatus } from "@/lib/types";

export type SheetDetailView = SheetDetail;

type RowDraft = { id: string; cells: string[]; doubt: boolean };

type SaveState = "idle" | "dirty" | "saving" | "saved" | "error";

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

function toDraft(row: { id: string; cells: string[]; doubt: boolean }): RowDraft {
  return { id: row.id, cells: row.cells.length > 0 ? [...row.cells] : [""], doubt: row.doubt };
}

function displayCells(cells: string[]): string {
  const text = cells
    .map((cell) => cell.trim())
    .filter(Boolean)
    .join(" · ");
  return text;
}

function PhotoPaper({ view, rows, zoom }: { view: SheetDetail; rows: RowDraft[]; zoom?: number }) {
  const style = zoom === undefined ? undefined : ({ "--zoom": zoom } as CSSProperties);
  return (
    <div
      className={zoom === undefined ? "photo-paper" : "photo-paper zoom-paper"}
      style={style}
      aria-hidden="true"
    >
      <div className="photo-paper__title">{view.title}</div>
      <div className="photo-paper__sub">
        {view.authorName} · {formatDate(view.createdAt)}
      </div>
      <ol>
        {rows.map((row) => (
          <li key={row.id}>{displayCells(row.cells)}</li>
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
  view: SheetDetail;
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
  columns,
  canEdit,
  onChange,
  saveState,
}: {
  rows: RowDraft[];
  columns: string[];
  canEdit: boolean;
  onChange: (rows: RowDraft[]) => void;
  saveState: SaveState;
}) {
  const refs = useRef(new Map<string, HTMLInputElement>());
  const counter = useRef(0);
  const cols = columns.length > 0 ? columns : ["Nom"];

  function update(id: string, col: number, value: string) {
    onChange(
      rows.map((row) =>
        row.id === id
          ? { ...row, cells: cols.map((_, c) => (c === col ? value : (row.cells[c] ?? ""))), doubt: false }
          : row,
      ),
    );
  }
  function remove(id: string) {
    onChange(rows.filter((row) => row.id !== id));
  }
  function add() {
    counter.current += 1;
    const id = `new-${Date.now().toString(36)}-${counter.current}`;
    // La ligne vide n'est enregistrée qu'une fois remplie (le serveur ignore les lignes vides).
    onChange([...rows, { id, cells: cols.map(() => ""), doubt: false }]);
    requestAnimationFrame(() => refs.current.get(`${id}-0`)?.focus());
  }

  const multi = cols.length > 1;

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
            const flagged = row.doubt && displayCells(row.cells) !== "";
            const flagId = `line-flag-${n}`;
            return (
              <li
                key={row.id}
                className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-1 rounded-xl border p-1.5 ${
                  flagged ? "border-amber bg-amber-soft" : "border-line bg-surface"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="flex min-h-12 w-6 items-center justify-center text-sm font-semibold text-ink-2 tabular-nums"
                >
                  {n}
                </span>
                <div className="grid min-w-0 gap-1">
                  {cols.map((colName, c) => {
                    const inputId = `line-${n}-${c}`;
                    return (
                      <div key={c} className={multi ? "min-w-0" : "contents"}>
                        <label className="sr-only" htmlFor={inputId}>
                          {multi ? `${colName} — ligne ${n}` : flagged ? `Ligne ${n}, à vérifier` : `Ligne ${n}`}
                        </label>
                        <input
                          ref={(el) => {
                            const key = `${row.id}-${c}`;
                            if (el) refs.current.set(key, el);
                            else refs.current.delete(key);
                          }}
                          id={inputId}
                          type="text"
                          value={row.cells[c] ?? ""}
                          readOnly={!canEdit}
                          disabled={!canEdit}
                          autoComplete="off"
                          spellCheck={false}
                          aria-describedby={flagged && c === 0 ? flagId : undefined}
                          onChange={(e) => update(row.id, c, e.target.value)}
                          placeholder={multi ? colName : undefined}
                          className={`min-h-12 w-full rounded-[10px] border bg-surface px-2 text-base font-semibold tracking-wide disabled:bg-paper disabled:text-ink-2 min-[30rem]:px-2.5 ${
                            flagged && c === 0 ? "border-amber" : "border-line-strong"
                          }`}
                        />
                      </div>
                    );
                  })}
                  <span
                    id={flagId}
                    className="flex items-center gap-1 px-0.5 text-[0.8125rem] font-semibold text-amber-ink empty:hidden"
                    aria-live="polite"
                  >
                    {flagged && (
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
          <span role="status" className="inline-flex items-center gap-1.5 text-sm text-ink-2">
            {saveState === "saving" ? (
              <>
                <Icon name="clock" className="size-4 text-blue" />
                Enregistrement…
              </>
            ) : saveState === "error" ? (
              <>
                <Icon name="alert" className="size-4 text-red" />
                <span className="font-semibold text-red">Échec de l’enregistrement</span>
              </>
            ) : saveState === "dirty" ? (
              <>
                <Icon name="clock" className="size-4" />
                Modifications en cours…
              </>
            ) : (
              <>
                <Icon name="check" className="size-4 text-green" />
                Enregistré automatiquement
              </>
            )}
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

function AskAiPanel({
  value,
  onChange,
  onSubmit,
  asking,
  notice,
}: {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  asking: boolean;
  notice: string;
}) {
  return (
    <section
      className="rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5"
      aria-labelledby="ask-ai-title"
    >
      <h2 id="ask-ai-title" className="flex items-center gap-2 text-base font-bold">
        <Icon name="sparkles" className="size-5 text-blue" />
        Demander à l’IA
      </h2>
      <p className="mt-1 text-sm text-ink-2">
        Décrivez une modification pour toute la feuille : ajouter ou supprimer des lignes ou des
        colonnes, trier, corriger l’orthographe, changer le titre…
      </p>
      <form
        className="mt-3 grid gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <label htmlFor="ask-ai-input" className="sr-only">
          Votre demande à l’IA
        </label>
        <textarea
          id="ask-ai-input"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={1000}
          rows={2}
          disabled={asking}
          placeholder="Ex. : Trie les lignes par nom et ajoute une colonne « Présent »."
          className="min-h-20 w-full resize-y rounded-xl border border-line-strong bg-surface px-3 py-2 text-base disabled:bg-paper"
        />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm text-ink-2">N’utilise pas votre quota de feuilles.</span>
          <button
            type="submit"
            disabled={asking || value.trim() === ""}
            className={btnPrimary}
          >
            <Icon name="sparkles" className="size-5" />
            {asking ? "L’IA modifie la feuille…" : "Demander à l’IA"}
          </button>
        </div>
      </form>
      {notice && (
        <p
          role="status"
          className="mt-3 flex items-start gap-1.5 rounded-xl bg-green-soft px-3 py-2 text-sm font-semibold text-green-hover"
        >
          <Icon name="check" className="mt-0.5 size-4 shrink-0" />
          {notice}
        </p>
      )}
    </section>
  );
}

export function SheetViewClient({ initial }: { initial: SheetDetailView }) {
  const router = useRouter();
  const [sheet, setSheet] = useState<SheetDetailView>(initial);
  const [rows, setRows] = useState<RowDraft[]>(() => initial.rows.map(toDraft));
  const [title, setTitle] = useState(initial.title);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [editing, setEditing] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [askPrompt, setAskPrompt] = useState("");
  const [asking, setAsking] = useState(false);
  const [askNotice, setAskNotice] = useState("");
  const photoDialogRef = useRef<HTMLDialogElement>(null);
  const confirmDialogRef = useRef<HTMLDialogElement>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);

  const sheetRef = useRef(sheet);
  const rowsRef = useRef(rows);
  const titleRef = useRef(title);
  const versionRef = useRef(0);
  const savedVersionRef = useRef(0);
  const titleDirtyRef = useRef(false);
  const rowsDirtyRef = useRef(false);
  const savingRef = useRef(false);
  const timerRef = useRef<number | null>(null);
  const extractStartedRef = useRef(false);

  const applyServerSheet = useCallback((next: SheetDetailView) => {
    sheetRef.current = next;
    setSheet(next);
    if (versionRef.current === savedVersionRef.current) {
      titleRef.current = next.title;
      setTitle(next.title);
      const drafts = next.rows.map(toDraft);
      rowsRef.current = drafts;
      setRows(drafts);
      setSaveState("idle");
    }
  }, []);

  /* ---------- Lecture IA : lancement et suivi de l'état ---------- */

  useEffect(() => {
    if (sheet.status !== "uploaded" || extractStartedRef.current) return;
    extractStartedRef.current = true;
    let cancelled = false;
    (async () => {
      try {
        const res = await apiFetch<{ sheet: SheetDetailView }>(`/api/sheets/${initial.id}/extract`, {
          method: "POST",
        });
        if (!cancelled) applyServerSheet(res.sheet);
      } catch (err) {
        if (cancelled) return;
        setError(errorMessage(err));
        // Relire l'état réel (échec de lecture, quota atteint, etc.).
        try {
          const fresh = await apiFetch<{ sheet: SheetDetailView }>(`/api/sheets/${initial.id}`);
          if (!cancelled) applyServerSheet(fresh.sheet);
        } catch {
          /* garde l'écran courant */
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [sheet.status, initial.id, applyServerSheet]);

  useEffect(() => {
    if (sheet.status !== "uploaded" && sheet.status !== "processing") return;
    const timer = window.setInterval(async () => {
      try {
        const res = await apiFetch<{ sheet: SheetDetailView }>(`/api/sheets/${initial.id}`);
        const cur = sheetRef.current;
        if (
          res.sheet.status !== cur.status ||
          res.sheet.updatedAt !== cur.updatedAt ||
          (res.sheet.photoUrl !== null) !== (cur.photoUrl !== null)
        ) {
          applyServerSheet(res.sheet);
        }
      } catch {
        /* on réessaie au prochain tour */
      }
    }, 2000);
    return () => window.clearInterval(timer);
  }, [sheet.status, sheet.updatedAt, sheet.photoUrl, initial.id, applyServerSheet]);

  /* ---------- Enregistrement automatique (titre + lignes) ---------- */

  const persist = useCallback(async (): Promise<boolean> => {
    const cur = sheetRef.current;
    if (!cur.canEdit || savingRef.current) return false;
    if (versionRef.current === savedVersionRef.current) return true;
    if (cur.status !== "needs_review" && cur.status !== "validated") return true;

    savingRef.current = true;
    setSaveState("saving");
    const snapshot = versionRef.current;
    let latest: SheetDetailView | null = null;
    try {
      if (titleDirtyRef.current) {
        const nextTitle = titleRef.current.trim();
        if (nextTitle) {
          const res = await apiFetch<{ sheet: SheetDetailView }>(`/api/sheets/${initial.id}`, {
            method: "PATCH",
            body: { title: nextTitle },
          });
          latest = res.sheet;
          titleDirtyRef.current = false;
        }
      }
      if (rowsDirtyRef.current) {
        const payloadRows = rowsRef.current
          .filter((row) => row.id.startsWith("new-") === false || row.cells.some((cell) => cell.trim() !== ""))
          .map((row) => ({
            ...(row.id.startsWith("new-") ? {} : { id: row.id }),
            cells: row.cells,
          }));
        const res = await apiFetch<{ sheet: SheetDetailView }>(`/api/sheets/${initial.id}/rows`, {
          method: "PUT",
          body: { rows: payloadRows },
        });
        latest = res.sheet;
        rowsDirtyRef.current = false;
      }
      if (versionRef.current === snapshot) {
        savedVersionRef.current = snapshot;
        if (latest) {
          applyServerSheet(latest);
        } else {
          setSaveState("saved");
        }
      }
      setError("");
      return true;
    } catch (err) {
      setSaveState("error");
      setError(errorMessage(err));
      return false;
    } finally {
      savingRef.current = false;
    }
  }, [initial.id, applyServerSheet]);

  const schedulePersist = useCallback(() => {
    if (!rowsDirtyRef.current && !titleDirtyRef.current) return;
    setSaveState("dirty");
    setSavedNotice(false);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      void persist();
    }, 700);
  }, [persist]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  function changeRows(next: RowDraft[], markDirty = true) {
    rowsRef.current = next;
    setRows(next);
    if (!markDirty) return;
    versionRef.current += 1;
    rowsDirtyRef.current = true;
    schedulePersist();
  }

  function changeTitle(next: string) {
    titleRef.current = next;
    setTitle(next);
    versionRef.current += 1;
    titleDirtyRef.current = true;
    schedulePersist();
  }

  function addLocalRow(next: RowDraft[]) {
    // Nouvelle ligne vide : on ne marque pas la feuille comme modifiée tant qu'elle reste vide.
    const hadTemp = rowsRef.current.some((r) => r.id.startsWith("new-"));
    rowsRef.current = next;
    setRows(next);
    if (!hadTemp) return;
    // Rien à enregistrer pour une ligne vide.
  }

  async function askAI() {
    const instruction = askPrompt.trim();
    if (!instruction || asking) return;
    setAsking(true);
    setError("");
    setAskNotice("");
    if (timerRef.current) window.clearTimeout(timerRef.current);
    try {
      if (versionRef.current !== savedVersionRef.current) {
        const ok = await persist();
        if (!ok) return;
      }
      const res = await apiFetch<{ sheet: SheetDetailView; summary: string }>(
        `/api/sheets/${initial.id}/ask`,
        { method: "POST", body: { instruction } },
      );
      sheetRef.current = res.sheet;
      setSheet(res.sheet);
      titleRef.current = res.sheet.title;
      setTitle(res.sheet.title);
      const drafts = res.sheet.rows.map(toDraft);
      rowsRef.current = drafts;
      setRows(drafts);
      versionRef.current = 0;
      savedVersionRef.current = 0;
      titleDirtyRef.current = false;
      rowsDirtyRef.current = false;
      setSaveState("idle");
      setAskPrompt("");
      setAskNotice(
        res.summary ? `L’IA a modifié la feuille : ${res.summary}` : "L’IA a modifié la feuille.",
      );
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setAsking(false);
    }
  }

  async function validate() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      if (versionRef.current !== savedVersionRef.current) {
        const ok = await persist();
        if (!ok) return;
      }
      const res = await apiFetch<{ sheet: SheetDetailView }>(`/api/sheets/${initial.id}/validate`, {
        method: "POST",
      });
      applyServerSheet(res.sheet);
      confirmDialogRef.current?.close();
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
      confirmDialogRef.current?.close();
    } finally {
      setBusy(false);
    }
  }

  async function retry() {
    if (busy) return;
    setBusy(true);
    setError("");
    extractStartedRef.current = true;
    try {
      const res = await apiFetch<{ sheet: SheetDetailView }>(`/api/sheets/${initial.id}/retry`, {
        method: "POST",
      });
      applyServerSheet(res.sheet);
    } catch (err) {
      setError(errorMessage(err));
      try {
        const fresh = await apiFetch<{ sheet: SheetDetailView }>(`/api/sheets/${initial.id}`);
        applyServerSheet(fresh.sheet);
      } catch {
        /* garde l'écran courant */
      }
    } finally {
      setBusy(false);
    }
  }

  async function deleteSheet() {
    setBusy(true);
    try {
      await apiFetch(`/api/sheets/${initial.id}`, { method: "DELETE" });
      deleteDialogRef.current?.close();
      router.push(`/espaces/${sheetRef.current.spaceId}`);
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
      deleteDialogRef.current?.close();
      setBusy(false);
    }
  }

  async function saveEdits() {
    if (busy) return;
    setBusy(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    const ok = await persist();
    setBusy(false);
    if (ok) {
      setEditing(false);
      setSavedNotice(true);
      router.refresh();
    }
  }

  const backHref = `/espaces/${sheet.spaceId}`;
  const draftRows = rows;
  const doubtCount = draftRows.filter((row) => row.doubt && displayCells(row.cells) !== "").length;
  const allChecked = doubtCount === 0 && draftRows.length > 0;

  return (
    <div className="flex min-h-dvh flex-col">
      <TaskTopbar
        backHref={backHref}
        backLabel="Retour à l’espace"
        eyebrow={`${sheet.spaceName} · Feuilles`}
        title={PAGE_TITLE[sheet.status]}
      />

      <main
        className={`mx-auto w-full px-[max(1rem,env(safe-area-inset-left))] pt-4 md:px-6 md:py-8 ${
          sheet.status === "needs_review" ? "max-w-[72rem]" : "max-w-3xl"
        } ${
          sheet.status === "needs_review" && sheet.canEdit
            ? "pb-[calc(5.5rem+1.5rem+env(safe-area-inset-bottom))]"
            : "pb-[calc(2.5rem+env(safe-area-inset-bottom))]"
        }`}
      >
        {error && (
          <p
            role="alert"
            className="mb-4 rounded-2xl border border-red/40 bg-red-soft px-4 py-3 text-sm font-semibold text-red"
          >
            {error}
          </p>
        )}

        {/* C3 — Traitement */}
        {(sheet.status === "processing" || sheet.status === "uploaded") && (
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
            <p className="mt-3 text-sm text-ink-2">Photo de la feuille : {formatDate(sheet.createdAt)}</p>
            <div className="mt-5">
              <Link href={backHref} className={btnGhost}>
                Retour à l’espace
              </Link>
            </div>
          </section>
        )}

        {/* C6 — Échec de lecture */}
        {sheet.status === "failed" && (
          <section className="rounded-2xl border border-line bg-surface p-6 shadow-card sm:p-8">
            <Chip tone="red" icon="alert">
              Échec de lecture
            </Chip>
            <h1 className="mt-3 text-xl font-bold">Nous n’avons pas pu lire cette feuille.</h1>
            <p className="mt-2 text-ink-2">
              Votre quota n’a pas été utilisé. Réessayez la lecture, ou utilisez une autre image.
            </p>

            {sheet.photoUrl && (
              <div className={`mt-4 overflow-hidden rounded-2xl border border-line ${PHOTO_BG} p-4`}>
                <ActualPhoto view={sheet} compact />
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <button type="button" onClick={retry} disabled={busy} className={btnPrimary}>
                <Icon name="clock" className="size-5" />
                {busy ? "Nouvelle tentative…" : "Réessayer"}
              </button>
              <Link href={`/espaces/${sheet.spaceId}/ajouter`} className={btnGhost}>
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
        {sheet.status === "needs_review" && (
          <>
            <div className="mb-4">
              <div className="flex flex-wrap items-center gap-2">
                <span aria-live="polite">
                  {draftRows.length === 0 ? (
                    <Chip tone="amber" icon="alert">
                      Aucune ligne
                    </Chip>
                  ) : allChecked ? (
                    <Chip tone="green" icon="check">
                      Toutes les lignes sont vérifiées — {draftRows.length} au total
                    </Chip>
                  ) : (
                    <Chip tone="amber" icon="alert">
                      {doubtCount} {doubtCount > 1 ? "lignes à vérifier" : "ligne à vérifier"} sur{" "}
                      {draftRows.length}
                    </Chip>
                  )}
                </span>
                {!sheet.canEdit && (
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
                  value={title}
                  readOnly={!sheet.canEdit}
                  disabled={!sheet.canEdit}
                  autoComplete="off"
                  onChange={(e) => changeTitle(e.target.value)}
                  className="min-h-12 w-full rounded-xl border border-line-strong bg-surface px-3 py-2 text-xl font-bold tracking-tight disabled:border-line disabled:bg-paper disabled:text-ink-2"
                />
              </div>
              <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-ink-2">
                <span>Ajoutée par {sheet.authorName}</span>
                <span aria-hidden="true">·</span>
                <span>{formatDate(sheet.createdAt)}</span>
              </p>
            </div>

            {!sheet.canEdit && (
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
                    {sheet.photoUrl ? (
                      <ActualPhoto view={sheet} />
                    ) : (
                      <PhotoPaper view={sheet} rows={draftRows} />
                    )}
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
                      {sheet.canEdit && (
                        <p className="mt-1 text-sm text-ink-2">
                          Corrigez les lignes surlignées, puis validez.
                        </p>
                      )}
                    </div>
                  </div>
                  <EditableRows
                    rows={draftRows}
                    columns={sheet.columns}
                    canEdit={sheet.canEdit}
                    saveState={saveState}
                    onChange={(next) => {
                      const isAddOnly =
                        next.length === rowsRef.current.length + 1 &&
                        next.slice(0, rowsRef.current.length).every((row, i) => row === rowsRef.current[i]);
                      if (isAddOnly) addLocalRow(next);
                      else changeRows(next);
                    }}
                  />
                </section>
              </div>
            </div>

            {sheet.canEdit && (
              <div className="mt-4 max-w-[48rem]">
                <AskAiPanel
                  value={askPrompt}
                  onChange={setAskPrompt}
                  onSubmit={() => void askAI()}
                  asking={asking}
                  notice={askNotice}
                />
              </div>
            )}

            {sheet.canEdit && (
              <div className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-between gap-3 border-t border-line bg-surface/95 pt-3 pr-[max(1rem,env(safe-area-inset-right))] pb-[max(0.75rem,env(safe-area-inset-bottom))] pl-[max(1rem,env(safe-area-inset-left))] backdrop-blur-md">
                <p className="m-0 flex max-w-[34ch] items-center gap-1.5 text-sm text-ink-2 max-[479px]:hidden">
                  <Icon name="lock" className="size-4 shrink-0" />
                  <span>La photo sera supprimée après validation. Le texte reste modifiable.</span>
                </p>
                <button
                  type="button"
                  disabled={busy}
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
        {sheet.status === "validated" && (
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Chip tone="green" icon="check">
                Validée
              </Chip>
              <Chip tone="neutral" icon="lock">
                Photo supprimée
              </Chip>
              {!sheet.canEdit && <Chip tone="neutral">Lecture seule</Chip>}
            </div>

            {!editing ? (
              <>
                <h1 className="mt-3 text-2xl font-bold tracking-tight">{title}</h1>
                <p className="mt-1 text-sm text-ink-2">
                  Ajoutée par {sheet.authorName} · Validée le{" "}
                  {formatDate(sheet.validatedAt ?? sheet.updatedAt)}
                </p>

                <div className="mt-5 rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-5">
                  {draftRows.length === 0 ? (
                    <p className="text-ink-2">Aucune ligne dans cette feuille.</p>
                  ) : (
                    <ol className="grid list-none gap-1 p-0">
                      {draftRows.map((row, index) => (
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
                            {displayCells(row.cells) || (
                              <span className="font-normal text-ink-2">(vide)</span>
                            )}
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
                  {sheet.canEdit && (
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
                  <Link href={`/espaces/${sheet.spaceId}/exporter?feuilles=${sheet.id}`} className={btnGhost}>
                    <Icon name="download" className="size-5" />
                    Exporter cette feuille
                  </Link>
                  {sheet.canEdit && (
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
                    value={title}
                    autoComplete="off"
                    onChange={(e) => changeTitle(e.target.value)}
                    className="min-h-12 w-full max-w-[42rem] rounded-xl border border-line-strong bg-surface px-3 py-2 text-xl font-bold tracking-tight"
                  />
                </div>
                <div className="rounded-2xl border border-line bg-surface p-3 shadow-card">
                  <EditableRows
                    rows={draftRows}
                    columns={sheet.columns}
                    canEdit
                    saveState={saveState}
                    onChange={(next) => {
                      const isAddOnly =
                        next.length === rowsRef.current.length + 1 &&
                        next.slice(0, rowsRef.current.length).every((row, i) => row === rowsRef.current[i]);
                      if (isAddOnly) addLocalRow(next);
                      else changeRows(next);
                    }}
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" disabled={busy} onClick={saveEdits} className={btnPrimary}>
                    <Icon name="check" className="size-5" />
                    {busy ? "Enregistrement…" : "Enregistrer les modifications"}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setEditing(false);
                      savedVersionRef.current = versionRef.current;
                      titleDirtyRef.current = false;
                      rowsDirtyRef.current = false;
                      setSaveState("idle");
                    }}
                    className={btnGhost}
                  >
                    Fermer
                  </button>
                </div>
              </div>
            )}
            {sheet.canEdit && (
              <div className="mt-4 max-w-[48rem]">
                <AskAiPanel
                  value={askPrompt}
                  onChange={setAskPrompt}
                  onSubmit={() => void askAI()}
                  asking={asking}
                  notice={askNotice}
                />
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
          {sheet.photoUrl ? (
            <ActualPhoto view={sheet} zoom={zoom} />
          ) : (
            <PhotoPaper view={sheet} rows={draftRows} zoom={zoom} />
          )}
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
