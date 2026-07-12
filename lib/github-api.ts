import "server-only";

const VALUE_PATTERN = /^[A-Za-z0-9._/-]+$/;

export function validateGitHubValue(value: string | null, kind: "owner" | "repository" | "branch" | "path"): string {
  const clean = (value ?? "").trim();
  if (!clean || clean.length > (kind === "path" ? 1000 : 255) || /[\r\n]/.test(clean)) throw new Error("INVALID_PARAMETERS");
  if (kind === "path") {
    if (clean.split("/").some((part) => part === "..") || clean.startsWith("/")) throw new Error("INVALID_PARAMETERS");
  } else if (!VALUE_PATTERN.test(clean) || (kind !== "branch" && clean.includes("/"))) throw new Error("INVALID_PARAMETERS");
  return clean;
}

export async function githubFetch(path: string, force = false): Promise<Response> {
  const headers: HeadersInit = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return fetch(`https://api.github.com${path}`, {
    headers,
    signal: AbortSignal.timeout(10_000),
    ...(force ? { cache: "no-store" as const } : { next: { revalidate: 300 } }),
  });
}

export function githubError(response: Response): { status: number; message: string } {
  if (response.status === 404) return { status: 404, message: "Repositorio, archivo o carpeta no encontrado." };
  if (response.status === 403 && response.headers.get("x-ratelimit-remaining") === "0") return { status: 429, message: "Se alcanzó el límite temporal de solicitudes de GitHub. Inténtalo más tarde." };
  if (response.status === 401 || response.status === 403) return { status: 403, message: "El repositorio es privado o no se puede consultar." };
  return { status: 502, message: "No se pudo conectar con GitHub. Inténtalo nuevamente." };
}

export function apiError(error: unknown): Response {
  if (error instanceof Error && error.message === "INVALID_PARAMETERS") return Response.json({ error: "Los parámetros proporcionados no son válidos." }, { status: 400 });
  if (error instanceof Error && (error.name === "TimeoutError" || error.name === "AbortError")) return Response.json({ error: "GitHub tardó demasiado en responder. Inténtalo nuevamente." }, { status: 504 });
  return Response.json({ error: "No se pudo conectar con GitHub. Inténtalo nuevamente." }, { status: 502 });
}
