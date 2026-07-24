import { apiError, validateGitHubValue } from "@/lib/github-api";
import { buildPrivateAssetPath } from "@/lib/private-assets";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const params = {
      owner: validateGitHubValue(url.searchParams.get("owner"), "owner"),
      repo: validateGitHubValue(url.searchParams.get("repo"), "repository"),
      branch: validateGitHubValue(url.searchParams.get("branch"), "branch"),
      path: validateGitHubValue(url.searchParams.get("path"), "path"),
    };
    return Response.json(buildPrivateAssetPath(params), {
      headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
    });
  } catch (error) {
    return apiError(error);
  }
}
