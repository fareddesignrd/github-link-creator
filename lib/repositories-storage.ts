import type { ConnectedRepository } from "@/types/github";

const KEY = "github-link-creator:connected-repositories";

export function loadRepositories(): ConnectedRepository[] {
  try { const value = JSON.parse(localStorage.getItem(KEY) ?? "[]"); return Array.isArray(value) ? value : []; }
  catch { localStorage.removeItem(KEY); return []; }
}

export function saveRepositories(repositories: ConnectedRepository[]): void {
  localStorage.setItem(KEY, JSON.stringify(repositories));
}

export function parseRepositoryReference(value: string): { owner: string; repository: string } | null {
  let clean = value.trim();
  if (/^https?:\/\//i.test(clean)) {
    try { const url = new URL(clean); if (url.hostname !== "github.com") return null; clean = url.pathname; }
    catch { return null; }
  }
  const parts = clean.replace(/^\/+|\/+$/g, "").replace(/\.git$/i, "").split("/");
  if (parts.length !== 2 || parts.some((part) => !/^[A-Za-z0-9._-]+$/.test(part))) return null;
  return { owner: parts[0], repository: parts[1] };
}
