import { apiError, githubError, githubFetch, validateGitHubValue } from "@/lib/github-api";

type GitHubRepository = { id: number; private: boolean; name: string; default_branch: string; html_url: string; owner: { login: string } };

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const owner = validateGitHubValue(url.searchParams.get("owner"), "owner");
    const repository = validateGitHubValue(url.searchParams.get("repository"), "repository");
    const response = await githubFetch(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}`);
    if (!response.ok) { const issue = githubError(response); return Response.json({ error: issue.message }, { status: issue.status }); }
    const data = await response.json() as GitHubRepository;
    if (data.private) return Response.json({ error: "Los repositorios privados todavía no están soportados." }, { status: 403 });
    if (!data.default_branch) return Response.json({ error: "El repositorio no tiene una rama predeterminada." }, { status: 422 });
    return Response.json({ id: data.id, owner: data.owner.login, repository: data.name, defaultBranch: data.default_branch, htmlUrl: data.html_url });
  } catch (error) { return apiError(error); }
}
