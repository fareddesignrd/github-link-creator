import { apiError, githubError, githubFetch, validateGitHubValue } from "@/lib/github-api";
import type { RepositoryItem } from "@/types/github";

type GitHubContent = { name: string; path: string; type: "file" | "dir" | "symlink" | "submodule"; size: number };

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const owner = validateGitHubValue(url.searchParams.get("owner"), "owner");
    const repository = validateGitHubValue(url.searchParams.get("repository"), "repository");
    const branch = validateGitHubValue(url.searchParams.get("branch"), "branch");
    const rawPath = url.searchParams.get("path")?.trim() ?? "";
    const path = rawPath ? validateGitHubValue(rawPath, "path") : "";
    const force = url.searchParams.get("refresh") === "1";
    const encodedPath = path.split("/").map(encodeURIComponent).join("/");
    const response = await githubFetch(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}/contents/${encodedPath}?ref=${encodeURIComponent(branch)}`, { force });
    if (!response.ok) { const issue = githubError(response); return Response.json({ error: issue.message }, { status: issue.status }); }
    const data = await response.json() as GitHubContent[] | GitHubContent;
    if (!Array.isArray(data)) return Response.json({ error: "La ruta seleccionada no es una carpeta." }, { status: 422 });
    const items: RepositoryItem[] = data.filter((item) => item.type === "file" || item.type === "dir").map(({ name, path, type, size }) => ({ name, path, type: type as "file" | "dir", size }));
    return Response.json({ items });
  } catch (error) { return apiError(error); }
}
