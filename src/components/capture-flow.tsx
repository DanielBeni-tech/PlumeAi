"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type ChangeEvent } from "react";
import { Icon } from "@/components/icons";
import { TaskTopbar } from "@/components/task-topbar";
import { btnGhost, btnPrimary, Card } from "@/components/ui";
import { apiFetch, errorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";

type Quality = { blur: boolean; dark: boolean; bright: boolean; cut: boolean };

async function analyse(url: string): Promise<Quality> {
  const img = new Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error("decode"));
    img.src = url;
  });
  const w = 96;
  const h = Math.max(1, Math.round((w * img.naturalHeight) / Math.max(1, img.naturalWidth)));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return { blur: false, dark: false, bright: false, cut: false };
  ctx.drawImage(img, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);
  const gray = new Float32Array(w * h);
  let sum = 0;
  for (let i = 0; i < w * h; i++) {
    const g = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
    gray[i] = g;
    sum += g;
  }
  const mean = sum / (w * h);

  let lapSum = 0;
  let lapSq = 0;
  let count = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const lap = 4 * gray[i] - gray[i - 1] - gray[i + 1] - gray[i - w] - gray[i + w];
      lapSum += lap;
      lapSq += lap * lap;
      count++;
    }
  }
  const variance = count ? lapSq / count - (lapSum / count) ** 2 : 0;

  const paperThreshold = Math.max(140, mean * 0.85);
  const isPaper = (i: number) => gray[i] > paperThreshold;
  const fraction = (indices: number[]) =>
    indices.filter(isPaper).length / Math.max(1, indices.length);
  const top: number[] = [];
  const bottom: number[] = [];
  const left: number[] = [];
  const right: number[] = [];
  for (let x = 0; x < w; x++) {
    top.push(x);
    bottom.push((h - 1) * w + x);
  }
  for (let y = 0; y < h; y++) {
    left.push(y * w);
    right.push(y * w + w - 1);
  }
  const cut = Math.max(fraction(top), fraction(bottom), fraction(left), fraction(right)) > 0.62;

  return { blur: variance < 55, dark: mean < 70, bright: mean > 238, cut };
}

export function CaptureFlow({ spaceId, spaceName }: { spaceId: string; spaceName: string }) {
  const router = useRouter();
  const cameraRef = useRef<HTMLInputElement>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<"capture" | "quality">("capture");
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState<Quality | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0];
    e.target.value = "";
    if (!picked) return;
    setError("");
    if (picked.size > 8 * 1024 * 1024) {
      setError("La photo dépasse 8 Mo. Reprenez-la ou choisissez une image plus légère.");
      return;
    }
    const url = URL.createObjectURL(picked);
    try {
      const result = await analyse(url);
      if (preview) URL.revokeObjectURL(preview);
      setPreview(url);
      setFile(picked);
      setQuality(result);
      setStep("quality");
    } catch {
      URL.revokeObjectURL(url);
      setError("Impossible de lire cette image. Utilisez une photo JPEG, PNG ou WebP.");
    }
  }

  function retake() {
    if (preview) URL.revokeObjectURL(preview);
    setPreview(null);
    setFile(null);
    setQuality(null);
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

  const issues: string[] = [];
  if (quality?.blur) issues.push("La photo est floue. Reprenez-la en tenant le téléphone stable.");
  if (quality?.dark) issues.push("La photo est trop sombre. Cherchez plus de lumière.");
  if (quality?.bright) issues.push("La photo est trop claire. Évitez le reflet direct.");
  if (quality?.cut) issues.push("La feuille semble coupée. Reculez un peu pour voir les quatre bords.");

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
            <h1 className="text-xl font-bold">Photographiez la feuille</h1>
            <p className="mt-1.5 text-ink-2">
              Écrivez en majuscules, une personne par ligne. Photographiez la feuille bien à plat et
              en pleine lumière.
            </p>

            <div className="mt-4 grid place-items-center rounded-2xl border-2 border-dashed border-line-strong bg-paper px-4 py-10 text-center">
              <Icon name="image" className="size-10 text-line-strong" />
              <p className="mt-2 font-semibold text-ink">Cadrez toute la feuille, sans ombre ni reflet</p>
              <p className="mt-1 text-sm text-ink-2">
                Une feuille par photo · JPEG, PNG ou WebP · 8 Mo maximum
              </p>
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

        {step === "quality" && preview && (
          <div className="grid gap-4">
            <div className="overflow-hidden rounded-2xl border border-line bg-[linear-gradient(145deg,#C9A87C_0%,#B08E62_55%,#9C7A50_100%)] p-4 shadow-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={preview}
                alt="Aperçu de la feuille photographiée"
                className="mx-auto max-h-[58dvh] w-auto rounded-sm shadow-[0_10px_24px_rgba(27,36,48,.28)]"
              />
            </div>

            <Card>
              <h1 className="text-lg font-bold">Contrôle de la photo</h1>
              {issues.length === 0 ? (
                <p className="mt-3 flex items-center gap-2 font-semibold text-green-hover">
                  <Icon name="check" className="size-5" />
                  Photo nette et bien éclairée. Bonne lecture en vue.
                </p>
              ) : (
                <>
                  <ul className="mt-3 grid list-none gap-2 p-0">
                    {issues.map((issue) => (
                      <li
                        key={issue}
                        className="flex items-start gap-2.5 rounded-xl border border-amber bg-amber-soft px-3 py-2.5 text-amber-ink"
                      >
                        <Icon name="alert" className="mt-0.5 size-5 shrink-0" />
                        <span className="font-semibold">{issue}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 text-sm text-ink-2">
                    Vous pouvez reprendre la photo pour une meilleure lecture, ou l’utiliser quand
                    même.
                  </p>
                </>
              )}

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
