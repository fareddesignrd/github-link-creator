import { apiError, githubError, githubFetch, validateGitHubValue } from "@/lib/github-api";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const owner = validateGitHubValue(url.searchParams.get("owner"), "owner");
    const repository = validateGitHubValue(url.searchParams.get("repository"), "repository");
    const response = await githubFetch(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repository)}/branches?per_page=100`);
    if (!response.ok) { const issue = githubError(response); return Response.json({ error: issue.message }, { status: issue.status }); }
    const data = await response.json() as Array<{ name: string }>;
    return Response.json({ branches: data.map(({ name }) => name) });
  } catch (error) { return apiError(error); }
}
