"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type ChangeEvent } from "react";
import { Icon } from "@/components/icons";
import { TaskTopbar } from "@/components/task-topbar";
import { btnGhost, btnPrimary, Card } from "@/components/ui";
import { apiFetch, errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";

export function CaptureFlow({ spaceId, spaceName }: { spaceId: string; spaceName: string }) {
  const router = useRouter();
  const cameraRef = useRef<HTMLInputElement>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<"capture" | "preview">("capture");
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  function onFile(e: ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0];
    e.target.value = "";
    if (!picked) return;
    setError("");
    if (picked.size > 8 * 1024 * 1024) {
      setError("La photo dépasse 8 Mo. Reprenez-la ou choisissez une image plus légère.");
      return;
    }
    const url = URL.createObjectURL(picked);
    if (preview) URL.revokeObjectURL(preview);
    setPreview(url);
    setFile(picked);
    setStep("preview");
  }

  function retake() {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setFile(null);
    setError("");
    setStep("capture");
  }

  async function usePhoto() {
    if (!preview || !file || busy) return;
    setBusy(true);
    setError("");
    try {
      // 1. Crée la feuille et obtient une URL de téléversement signée.
      const created = await apiFetch<{ sheetId: string; uploadUrl: string }>(
        `/api/spaces/${spaceId}/sheets`,
        {
          method: "POST",
          body: { title: `Feuille du ${formatDate(new Date().toISOString())}`, kind: "list" },
        },
      );
      // 2. Envoie la photo sur l'URL signée.
      await apiFetch<{ ok: boolean }>(created.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type || "image/jpeg" },
        body: file,
      });
      // 3. La page de la feuille lance la lecture IA et suit son état.
      router.push(`/feuilles/${created.sheetId}`);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <TaskTopbar
        backHref={`/espaces/${spaceId}`}
        backLabel="Retour à l’espace"
        eyebrow={`${spaceName} · Ajouter`}
        title="Ajouter une feuille"
      />

      <main className="mx-auto w-full max-w-2xl flex-1 px-[max(1rem,env(safe-area-inset-left))] pt-5 pb-[calc(2rem+env(safe-area-inset-bottom))] md:py-8">
        {step === "capture" && (
          <Card>
            <h1 className="text-xl font-bold">Ajoutez une feuille</h1>
            <p className="mt-1.5 text-ink-2">
              Prenez en photo une feuille manuscrite ou imprimée, ou importez un scan ou une capture
              d’écran : liste (une personne par ligne) ou tableau simple (avec ses colonnes). Une
              photo imparfaite convient aussi : l’IA lit tout ce qu’elle peut discerner.
            </p>

            <div className="mt-4 grid place-items-center rounded-2xl border-2 border-dashed border-line-strong bg-paper px-4 py-10 text-center">
              <Icon name="image" className="size-10 text-line-strong" />
              <p className="mt-2 font-semibold text-ink">Une feuille par image</p>
              <p className="mt-1 text-sm text-ink-2">JPEG, PNG ou WebP · 8 Mo maximum</p>
            </div>

            <div className="mt-5 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => cameraRef.current?.click()}
                className={`${btnPrimary} w-full sm:w-auto`}
              >
                <Icon name="camera" className="size-5" />
                Prendre une photo
              </button>
              <button
                type="button"
                onClick={() => importRef.current?.click()}
                className={`${btnGhost} w-full sm:w-auto`}
              >
                <Icon name="image" className="size-5" />
                Importer une image
              </button>
            </div>

            {error && (
              <p role="alert" className="mt-3 text-sm font-semibold text-red">
                {error}
              </p>
            )}

            <input
              ref={cameraRef}
              type="file"
              accept="image/*"
              capture="environment"
              tabIndex={-1}
              aria-label="Prendre une photo avec la caméra"
              className="sr-only"
              onChange={onFile}
            />
            <input
              ref={importRef}
              type="file"
              accept="image/*"
              tabIndex={-1}
              aria-label="Importer une image"
              className="sr-only"
              onChange={onFile}
            />
          </Card>
        )}

        {step === "preview" && preview && (
          <div className="grid gap-4">
            <div className="overflow-hidden rounded-2xl border border-line bg-[linear-gradient(145deg,#C9A87C_0%,#B08E62_55%,#9C7A50_100%)] p-4 shadow-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview}
                alt="Aperçu de la feuille"
                className="mx-auto max-h-[58dvh] w-auto rounded-sm shadow-[0_10px_24px_rgba(27,36,48,.28)]"
              />
            </div>

            <Card>
              <h1 className="text-lg font-bold">Aperçu de l’image</h1>
              <p className="mt-2 text-ink-2">
                Vérifiez que c’est la bonne feuille, puis lancez la lecture. Vous pourrez corriger
                les lignes après.
              </p>

              {error && (
                <p role="alert" className="mt-3 text-sm font-semibold text-red">
                  {error}
                </p>
              )}

              <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                <button type="button" onClick={retake} disabled={busy} className={`${btnGhost} w-full sm:w-auto`}>
                  <Icon name="camera" className="size-5" />
                  Reprendre
                </button>
                <button
                  type="button"
                  onClick={usePhoto}
                  disabled={busy}
                  className={`${btnPrimary} w-full sm:w-auto`}
                >
                  <Icon name="check" className="size-5" />
                  {busy ? "Envoi…" : "Utiliser cette photo"}
                </button>
              </div>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
