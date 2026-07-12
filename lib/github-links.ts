import type { GeneratedLinks, ParsedInput, RepositoryConfig } from "@/types/github";

export const IMAGE_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp", "gif", "svg", "avif"]);

export function cleanPath(path: string): string {
  return decodeSafely(path.trim().replace(/^\/+/, ""));
}

function decodeSafely(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export function encodePath(path: string): string {
  return cleanPath(path)
    .split("/")
    .filter(Boolean)
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

export function parseInput(input: string): ParsedInput | null {
  const value = input.trim();
  if (!/^https?:\/\//i.test(value)) return null;

  try {
    const url = new URL(value);
    const parts = url.pathname.split("/").filter(Boolean).map(decodeSafely);

    if (url.hostname === "github.com" && parts.length >= 5 && parts[2] === "blob") {
      return { type: "github", owner: parts[0], repository: parts[1], branch: parts[3], path: parts.slice(4).join("/") };
    }

    if (url.hostname === "raw.githubusercontent.com" && parts.length >= 4) {
      return { type: "raw", owner: parts[0], repository: parts[1], branch: parts[2], path: parts.slice(3).join("/") };
    }

    if (url.hostname === "cdn.jsdelivr.net" && parts[0] === "gh" && parts.length >= 4) {
      const at = parts[2].lastIndexOf("@");
      if (at > 0) {
        return { type: "jsdelivr", owner: parts[1], repository: parts[2].slice(0, at), branch: parts[2].slice(at + 1), path: parts.slice(3).join("/") };
      }
    }
  } catch {
    return null;
  }
  return null;
}

export function generateLinks(config: RepositoryConfig, path: string): GeneratedLinks | null {
  const owner = config.owner.trim();
  const repository = config.repository.trim();
  const branch = config.branch.trim();
  const encodedPath = encodePath(path);
  if (!owner || !repository || !branch || !encodedPath) return null;

  return {
    raw: `https://raw.githubusercontent.com/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}/${encodeURIComponent(branch)}/${encodedPath}`,
    cdn: `https://cdn.jsdelivr.net/gh/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}@${encodeURIComponent(branch)}/${encodedPath}`,
  };
}

export function getFileInfo(path: string): { name: string; extension: string } {
  const name = cleanPath(path).split("/").filter(Boolean).at(-1) ?? "";
  const dot = name.lastIndexOf(".");
  return { name: name || "Archivo", extension: dot > 0 ? name.slice(dot + 1).toLowerCase() : "Sin extensión" };
}
