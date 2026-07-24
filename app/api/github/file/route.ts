import { apiError, githubError, githubFetch, validateGitHubValue } from "@/lib/github-api";
import { verifyPrivateAssetKey } from "@/lib/private-assets";

const MAX_FILE_SIZE = 20 * 1024 * 1024;
const MIME_TYPES: Record<string, string> = {
  avif: "image/avif",
  gif: "image/gif",
  jpeg: "image/jpeg",
  jpg: "image/jpeg",
  json: "application/json",
  pdf: "application/pdf",
  png: "image/png",
  svg: "image/svg+xml",
  txt: "text/plain",
  webp: "image/webp",
};

async function readLimited(response: Response): Promise<Uint8Array> {
  if (!response.body) return new Uint8Array();
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > MAX_FILE_SIZE) {
      await reader.cancel();
      throw new Error("FILE_TOO_LARGE");
    }
    chunks.push(value);
  }
  const output = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    output.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return output;
}

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const owner = validateGitHubValue(url.searchParams.get("owner"), "owner");
    const repository = validateGitHubValue(url.searchParams.get("repo"), "repository");
    const branch = validateGitHubValue(url.searchParams.get("branch"), "branch");
    const path = validateGitHubValue(url.searchParams.get("path"), "path");
    if (!verifyPrivateAssetKey({ owner, repo: repository, branch, path }, url.searchParams.get("key"))) return Response.json({ error: "No autorizado." }, { status: 401 });
    const encodedPath = path.split("/").map(encodeURIComponent).join("/");
    const response = await githubFetch(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}/contents/${encodedPath}?ref=${encodeURIComponent(branch)}`, {
      force: true,
      requireApp: true,
      accept: "application/vnd.github.raw+json",
    });
    if (!response.ok) {
      const issue = githubError(response);
      return Response.json({ error: issue.message }, { status: issue.status });
    }
    const declaredSize = Number(response.headers.get("content-length") ?? 0);
    if (declaredSize > MAX_FILE_SIZE) return Response.json({ error: "El archivo supera el límite de 20 MB." }, { status: 413 });
    let content: Uint8Array;
    try {
      content = await readLimited(response);
    } catch (error) {
      if (error instanceof Error && error.message === "FILE_TOO_LARGE") return Response.json({ error: "El archivo supera el límite de 20 MB." }, { status: 413 });
      throw error;
    }
    const fileName = path.split("/").at(-1)?.replace(/[\r\n]/g, "") || "archivo";
    const safeFileName = fileName.replace(/[^\x20-\x7E]|["\\]/g, "_");
    const extension = fileName.split(".").at(-1)?.toLowerCase() || "";
    const contentType = MIME_TYPES[extension] ?? response.headers.get("content-type")?.split(";")[0] ?? "application/octet-stream";
    const body = content.buffer.slice(content.byteOffset, content.byteOffset + content.byteLength) as ArrayBuffer;
    return new Response(body, {
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(content.byteLength),
        "Content-Disposition": `inline; filename="${safeFileName}"; filename*=UTF-8''${encodeURIComponent(fileName)}`,
        "Cache-Control": "private, max-age=300",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; sandbox",
        "Referrer-Policy": "no-referrer",
      },
    });
  } catch (error) {
    return apiError(error);
  }
}
