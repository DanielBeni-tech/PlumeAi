"use client";

/** Erreur renvoyée par les routes API (statut HTTP + message lisible). */
export class ClientApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

/** Options d'appel : `body` accepte un objet JSON (sérialisé automatiquement) ou un corps binaire. */
export type ApiInit = Omit<RequestInit, "body"> & { body?: unknown };

function isRawBody(value: unknown): value is BodyInit {
  return (
    typeof value === "string" ||
    value instanceof FormData ||
    value instanceof Blob ||
    value instanceof ArrayBuffer ||
    value instanceof URLSearchParams ||
    value instanceof ReadableStream ||
    ArrayBuffer.isView(value)
  );
}

/** Appel JSON vers l'API interne. Lève ClientApiError avec le message du serveur en cas d'échec. */
export async function apiFetch<T>(path: string, init: ApiInit = {}): Promise<T> {
  const { body: rawBody, ...rest } = init;
  const headers = new Headers(rest.headers);
  let body: BodyInit | undefined;
  if (rawBody !== undefined) {
    if (isRawBody(rawBody)) {
      body = rawBody;
    } else {
      headers.set("Content-Type", "application/json");
      body = JSON.stringify(rawBody);
    }
  }
  let response: Response;
  try {
    response = await fetch(path, { ...rest, headers, body, credentials: "same-origin" });
  } catch {
    throw new ClientApiError(0, "network", "Connexion impossible. Vérifiez votre réseau puis réessayez.");
  }
  const text = await response.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }
  if (!response.ok) {
    const err = (data as { error?: { code?: string; message?: string } } | null)?.error;
    throw new ClientApiError(
      response.status,
      err?.code ?? "error",
      err?.message ?? "Une erreur est survenue. Réessayez plus tard.",
    );
  }
  return data as T;
}

/** Message lisible d'une erreur inconnue. */
export function errorMessage(error: unknown): string {
  if (error instanceof ClientApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return "Une erreur est survenue. Réessayez plus tard.";
}
