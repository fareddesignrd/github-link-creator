import "server-only";
import { getInstallationAccessToken, hasGitHubAppEnvironment, isGitHubAppConfigured } from "@/lib/github-app-auth";

const VALUE_PATTERN = /^[A-Za-z0-9._/-]+$/;

export function validateGitHubValue(value: string | null, kind: "owner" | "repository" | "branch" | "path"): string {
  const clean = (value ?? "").trim();
  if (!clean || clean.length > (kind === "path" ? 1000 : 255) || /[\r\n]/.test(clean)) throw new Error("INVALID_PARAMETERS");
  if (kind === "path") {
    if (clean.split("/").some((part) => part === "..") || clean.startsWith("/")) throw new Error("INVALID_PARAMETERS");
  } else if (!VALUE_PATTERN.test(clean) || (kind !== "branch" && clean.includes("/"))) throw new Error("INVALID_PARAMETERS");
  return clean;
}

type GitHubFetchOptions = {
  force?: boolean;
  requireApp?: boolean;
  accept?: string;
};

export async function githubFetch(path: string, options: GitHubFetchOptions | boolean = {}): Promise<Response> {
  const normalized = typeof options === "boolean" ? { force: options } : options;
  const headers: HeadersInit = {
    Accept: normalized.accept ?? "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (hasGitHubAppEnvironment()) {
    headers.Authorization = `Bearer ${await getInstallationAccessToken()}`;
  } else if (normalized.requireApp) {
    throw new Error("GITHUB_APP_NOT_CONFIGURED");
  } else if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return fetch(`https://api.github.com${path}`, {
    headers,
    signal: AbortSignal.timeout(10_000),
    ...(normalized.force ? { cache: "no-store" as const } : { next: { revalidate: 300 } }),
  });
}

export function githubError(response: Response): { status: number; message: string } {
  if (response.status === 404 && isGitHubAppConfigured()) return { status: 404, message: "La GitHub App no tiene acceso a este repositorio." };
  if (response.status === 404) return { status: 404, message: "Repositorio, archivo o carpeta no encontrado." };
  if (response.status === 403 && response.headers.get("x-ratelimit-remaining") === "0") return { status: 429, message: "Se alcanzó el límite temporal de solicitudes de GitHub. Inténtalo más tarde." };
  if (response.status === 401 || response.status === 403) return { status: 403, message: "El repositorio es privado o no se puede consultar." };
  return { status: 502, message: "No se pudo conectar con GitHub. Inténtalo nuevamente." };
}

export function apiError(error: unknown): Response {
  if (error instanceof Error && error.message === "INVALID_PARAMETERS") return Response.json({ error: "Los parámetros proporcionados no son válidos." }, { status: 400 });
  if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) return Response.json({ error: "GitHub tardó demasiado en responder. Inténtalo nuevamente." }, { status: 504 });
  if (error instanceof Error && error.message === "GITHUB_APP_NOT_CONFIGURED") return Response.json({ error: "La GitHub App no está configurada en el servidor." }, { status: 503 });
  if (error instanceof Error && error.message === "GITHUB_APP_INVALID_KEY") return Response.json({ error: "La clave privada de la GitHub App no es válida." }, { status: 503 });
  if (error instanceof Error && error.message === "GITHUB_APP_INSTALLATION_NOT_FOUND") return Response.json({ error: "No se encontró la instalación de la GitHub App." }, { status: 503 });
  if (error instanceof Error && (error.message === "GITHUB_APP_INVALID_JWT" || error.message === "GITHUB_APP_INVALID_CONFIG" || error.message === "GITHUB_APP_TOKEN_FAILED")) return Response.json({ error: "No se pudo autenticar la GitHub App." }, { status: 503 });
  return Response.json({ error: "No se pudo conectar con GitHub. Inténtalo nuevamente." }, { status: 502 });
}
