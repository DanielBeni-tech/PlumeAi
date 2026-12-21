"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Icon } from "@/components/icons";
import {
  btnGhost,
  btnPrimary,
  btnQuiet,
  btnSmall,
  Card,
  EmptyState,
  StatusChip,
} from "@/components/ui";
import { buildExportFiles, downloadFile, type ExportFile } from "@/lib/export-build";
import { EXPORT_FORMAT_LABEL, OUTPUT_MODE_LABEL, pluralize } from "@/lib/format";
import {
  getSpaceSheetsServerSnapshot,
  getSpaceSheetsSnapshot,
  subscribeSheets,
} from "@/lib/sheet-store";
import type { ExportFormat, FileMode, OutputMode } from "@/lib/types";

type SpaceInfo = { id: string; name: string; outputMode: OutputMode };
type Job = { ids: string[]; format: ExportFormat; fileMode: FileMode };

const FORMATS_BY_MODE: Record<OutputMode, ExportFormat[]> = {
  table: ["xlsx", "csv"],
  pages: ["docx", "pdf"],
};

const FORMAT_HINT: Record<ExportFormat, string> = {
  xlsx: "Un classeur avec une ligne par personne.",
  csv: "Un fichier texte séparé par des points-virgules, lisible dans Excel.",
  docx: "Un document avec une section par feuille.",
  pdf: "Un document prêt à imprimer.",
};

export function ExportFlow({ space }: { space: SpaceInfo }) {
  const searchParams = useSearchParams();
  const preselect = searchParams.get("feuilles");
  const items = useSyncExternalStore(
    subscribeSheets,
    () => getSpaceSheetsSnapshot(space.id),
    () => getSpaceSheetsServerSnapshot(space.id),
  );
  const exportable = items.filter((sheet) => sheet.status === "validated" || sheet.status === "needs_review");
  const skippedCount = items.length - exportable.length;

  const [picked, setPicked] = useState<Set<string> | null>(null);
  const [nonValidatedOk, setNonValidatedOk] = useState(false);
  const [format, setFormat] = useState<ExportFormat>(FORMATS_BY_MODE[space.outputMode][0]);
  const [fileMode, setFileMode] = useState<FileMode>("single");
  const [step, setStep] = useState<"choose" | "preparing" | "done">("choose");
  const [progress, setProgress] = useState(0);
  const [job, setJob] = useState<Job | null>(null);
  const [files, setFiles] = useState<ExportFile[]>([]);
  const [notice, setNotice] = useState("");

  /* Sélection par défaut : la feuille demandée par le lien, sinon toutes les feuilles validées. */
  const defaultSelection = new Set<string>();
  if (preselect) {
    const wanted = new Set(preselect.split(",").filter(Boolean));
    for (const sheet of exportable) if (wanted.has(sheet.id)) defaultSelection.add(sheet.id);
  }
  if (defaultSelection.size === 0) {
    for (const sheet of exportable) if (sheet.status === "validated") defaultSelection.add(sheet.id);
  }
  const selected = picked ?? defaultSelection;
  const selectedSheetList = exportable.filter((sheet) => selected.has(sheet.id));
  const selectedIds = selectedSheetList.map((sheet) => sheet.id);
  const selectedNonValidated = selectedSheetList.filter((sheet) => sheet.status !== "validated");
  const blocked = selectedNonValidated.length > 0 && !nonValidatedOk;

  useEffect(() => {
    if (step !== "preparing" || !job) return;
    const timers = [
      window.setTimeout(() => setProgress(35), 250),
      window.setTimeout(() => setProgress(70), 800),
      window.setTimeout(() => setProgress(100), 1250),
      window.setTimeout(() => {
        setFiles(buildExportFiles(space.name, job.ids, job.format, job.fileMode));
        setStep("done");
      }, 1600),
    ];
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [step, job, space.name]);

  function toggle(id: string) {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setPicked(next);
    setNonValidatedOk(false);
  }

  function selectAll(on: boolean) {
    setPicked(on ? new Set(exportable.map((sheet) => sheet.id)) : new Set<string>());
    setNonValidatedOk(false);
  }

  function excludeNonValidated() {
    const drop = new Set(selectedNonValidated.map((sheet) => sheet.id));
    setPicked(new Set(selectedIds.filter((id) => !drop.has(id))));
    setNonValidatedOk(false);
  }

  function startExport() {
    if (selectedIds.length === 0 || blocked) return;
    setNotice("");
    setFiles([]);
    setProgress(0);
    setJob({
      ids: selectedIds,
      format,
      fileMode: selectedIds.length > 1 ? fileMode : "single",
    });
    setStep("preparing");
  }

  function resetExport() {
    setJob(null);
    setFiles([]);
    setProgress(0);
    setStep("choose");
  }

  function handleDownload(file: ExportFile) {
    downloadFile(file);
    setNotice(`Téléchargement de ${file.fileName} lancé (démonstration).`);
  }

  /* ---------- E2 : Préparation ---------- */

  if (step === "preparing" && job) {
    return (
      <Card className="mx-auto max-w-xl text-center">
        <h2 className="text-lg font-bold">Préparation de l’export…</h2>
        <p className="mx-auto mt-1 max-w-sm text-ink-2">
          {pluralize(job.ids.length, "feuille")} · {EXPORT_FORMAT_LABEL[job.format]} ·{" "}
          {job.fileMode === "multiple" ? "un fichier par feuille" : "un seul fichier"}
        </p>
        <div className="mt-5">
          <progress
            className="plume-progress"
            max={100}
            value={progress}
            aria-label="Progression de la préparation de l’export"
          />
        </div>
        <p role="status" className="mt-2 text-sm font-semibold text-ink-2">
          {progress} %
        </p>
      </Card>
    );
  }

  /* ---------- E3 : Téléchargement ---------- */

  if (step === "done") {
    return (
      <Card>
        <div className="flex items-start gap-3">
          <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-green-soft text-green-hover">
            <Icon name="check" className="size-6" />
          </span>
          <div>
            <h2 className="text-lg font-bold">Votre export est prêt</h2>
            <p className="mt-1 text-ink-2">
              {files.length > 1
                ? `${files.length} fichiers de démonstration : le contenu de vos feuilles est inclus.`
                : "Fichier de démonstration : le contenu de vos feuilles est inclus."}{" "}
              La mise en forme réelle (classeur Excel, document Word ou PDF) viendra avec le back-end.
            </p>
          </div>
        </div>

        <ul className="mt-5 grid list-none gap-2 p-0">
          {files.map((file) => (
            <li
              key={file.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-paper px-3.5 py-3"
            >
              <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-green-soft text-green-hover">
                <Icon name="download" className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold break-all">{file.fileName}</p>
                <p className="text-sm text-ink-2">{file.sizeLabel}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDownload(file)}
                className={`${btnPrimary} ${btnSmall}`}
                aria-label={`Télécharger ${file.fileName}`}
              >
                <Icon name="download" className="size-4" />
                Télécharger
              </button>
            </li>
          ))}
        </ul>

        <p role="status" aria-live="polite" className="mt-3 min-h-5 text-sm font-semibold text-green-hover">
          {notice}
        </p>

        <div className="mt-4 flex items-start gap-2 rounded-xl border border-blue bg-blue-soft px-3.5 py-3 text-sm text-blue">
          <Icon name="clock" className="mt-0.5 size-4 shrink-0" />
          <p>
            Le lien de téléchargement est temporaire : il expire dans 24 heures. Au-delà, relancez
            l’export.
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button type="button" onClick={resetExport} className={btnGhost}>
            Exporter autre chose
          </button>
          <Link href={`/espaces/${space.id}`} className={btnQuiet}>
            Retour à l’espace
          </Link>
        </div>
      </Card>
    );
  }

  /* ---------- E1 : Choix de l'export ---------- */

  if (exportable.length === 0) {
    return (
      <EmptyState
        icon="download"
        title={items.length === 0 ? "Aucune feuille à exporter" : "Aucune feuille prête à exporter"}
        text={
          items.length === 0
            ? "Ajoutez une première feuille, corrigez-la puis validez-la. Elle pourra ensuite être exportée."
            : "Les feuilles en traitement, en échec ou sans lignes ne peuvent pas être exportées. Validez une feuille pour l’exporter."
        }
      >
        <Link href={`/espaces/${space.id}/ajouter`} className={btnPrimary}>
          <Icon name="camera" className="size-5" />
          Ajouter une feuille
        </Link>
        <Link href={`/espaces/${space.id}`} className={btnGhost}>
          Retour à l’espace
        </Link>
      </EmptyState>
    );
  }

  return (
    <div className="grid gap-5">
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-base font-bold">Feuilles à exporter</h2>
            <p className="mt-1 text-sm text-ink-2">
              {selectedIds.length === 0
                ? "Aucune feuille sélectionnée."
                : `${selectedIds.length} feuille${selectedIds.length > 1 ? "s" : ""} sélectionnée${selectedIds.length > 1 ? "s" : ""} sur ${exportable.length}.`}
            </p>
          </div>
          <div className="flex flex-wrap gap-1">
            <button type="button" onClick={() => selectAll(true)} className={`${btnQuiet} ${btnSmall}`}>
              Tout sélectionner
            </button>
            <button type="button" onClick={() => selectAll(false)} className={`${btnQuiet} ${btnSmall}`}>
              Tout désélectionner
            </button>
          </div>
        </div>

        <ul className="mt-3 grid list-none gap-2 p-0">
          {exportable.map((sheet) => {
            const on = selected.has(sheet.id);
            return (
              <li key={sheet.id}>
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 ${
                    on ? "border-green bg-green-soft" : "border-line-strong bg-surface hover:bg-paper"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() => toggle(sheet.id)}
                    className="mt-1 size-5 shrink-0 accent-[#1B7F5A]"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{sheet.title}</span>
                    <span className="mt-0.5 block text-sm text-ink-2">
                      {sheet.authorName} · {sheet.dateLabel}
                      {sheet.lineCount > 0 ? ` · ${pluralize(sheet.lineCount, "ligne")}` : ""}
                    </span>
                  </span>
                  <StatusChip status={sheet.status} />
                </label>
              </li>
            );
          })}
        </ul>

        {skippedCount > 0 && (
          <p className="mt-3 text-sm text-ink-2">
            {pluralize(skippedCount, "autre feuille", "autres feuilles")} (en traitement, en échec ou
            sans lignes) ne peu{skippedCount > 1 ? "vent" : "t"} pas être exportée
            {skippedCount > 1 ? "s" : ""}.
          </p>
        )}
      </Card>

      {selectedNonValidated.length > 0 && (
        <div
          role="alert"
          className={`rounded-2xl border p-4 ${
            nonValidatedOk ? "border-line-strong bg-surface" : "border-amber bg-amber-soft"
          }`}
        >
          <p
            className={`flex items-start gap-2 font-semibold ${
              nonValidatedOk ? "text-ink" : "text-amber-ink"
            }`}
          >
            <Icon name="alert" className="mt-0.5 size-5 shrink-0" />
            {pluralize(
              selectedNonValidated.length,
              "feuille n’est pas encore validée",
              "feuilles ne sont pas encore validées",
            )}
          </p>
          <p className="mt-1 text-sm text-ink-2">
            Les lignes à vérifier seront exportées telles quelles. Vous pouvez inclure ces feuilles
            ou les exclure de l’export.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {nonValidatedOk ? (
              <button type="button" onClick={excludeNonValidated} className={`${btnGhost} ${btnSmall}`}>
                Exclure ces feuilles
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setNonValidatedOk(true)}
                  className={`${btnPrimary} ${btnSmall}`}
                >
                  Les inclure quand même
                </button>
                <button type="button" onClick={excludeNonValidated} className={`${btnGhost} ${btnSmall}`}>
                  Exclure ces feuilles
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <Card>
        <fieldset>
          <legend className="text-base font-bold">Format</legend>
          <p className="mt-1 text-sm text-ink-2">
            Format conseillé pour cet espace : {OUTPUT_MODE_LABEL[space.outputMode]}.
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {FORMATS_BY_MODE[space.outputMode].map((option) => (
              <label
                key={option}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 ${
                  format === option
                    ? "border-green bg-green-soft"
                    : "border-line-strong bg-surface hover:bg-paper"
                }`}
              >
                <input
                  type="radio"
                  name="export-format"
                  value={option}
                  checked={format === option}
                  onChange={() => setFormat(option)}
                  className="mt-1 size-4 accent-[#1B7F5A]"
                />
                <span>
                  <span className="block font-semibold">{EXPORT_FORMAT_LABEL[option]}</span>
                  <span className="mt-0.5 block text-sm text-ink-2">{FORMAT_HINT[option]}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      </Card>

      <Card>
        <fieldset>
          <legend className="text-base font-bold">Fichiers</legend>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 ${
                fileMode === "single"
                  ? "border-green bg-green-soft"
                  : "border-line-strong bg-surface hover:bg-paper"
              }`}
            >
              <input
                type="radio"
                name="export-file-mode"
                value="single"
                checked={fileMode === "single"}
                onChange={() => setFileMode("single")}
                className="mt-1 size-4 accent-[#1B7F5A]"
              />
              <span>
                <span className="block font-semibold">Un seul fichier</span>
                <span className="mt-0.5 block text-sm text-ink-2">
                  Toutes les feuilles dans un même fichier.
                </span>
              </span>
            </label>
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 ${
                fileMode === "multiple"
                  ? "border-green bg-green-soft"
                  : "border-line-strong bg-surface hover:bg-paper"
              }`}
            >
              <input
                type="radio"
                name="export-file-mode"
                value="multiple"
                checked={fileMode === "multiple"}
                onChange={() => setFileMode("multiple")}
                className="mt-1 size-4 accent-[#1B7F5A]"
              />
              <span>
                <span className="block font-semibold">Un fichier par feuille</span>
                <span className="mt-0.5 block text-sm text-ink-2">
                  Un fichier séparé pour chaque feuille.
                </span>
              </span>
            </label>
          </div>
          {selectedIds.length < 2 && (
            <p className="mt-2 text-sm text-ink-2">
              Avec une seule feuille, l’export produit un seul fichier.
            </p>
          )}
        </fieldset>
      </Card>

      <div className="sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface/95 px-4 py-3 shadow-card backdrop-blur-md md:bottom-4">
        <p className="text-sm text-ink-2">
          <span className="block font-semibold text-ink">
            {selectedIds.length === 0
              ? "Aucune feuille sélectionnée"
              : `${pluralize(selectedIds.length, "feuille")} · ${EXPORT_FORMAT_LABEL[format]}`}
          </span>
          {selectedIds.length > 0 &&
            (fileMode === "multiple" && selectedIds.length > 1
              ? "Un fichier par feuille"
              : "Un seul fichier")}
        </p>
        <button
          type="button"
          onClick={startExport}
          disabled={selectedIds.length === 0 || blocked}
          className={btnPrimary}
        >
          <Icon name="download" className="size-5" />
          Préparer l’export
        </button>
      </div>
    </div>
  );
}
