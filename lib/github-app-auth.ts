import "server-only";
import { createSign } from "node:crypto";

type CachedToken = { token: string; expiresAt: number };
let cachedToken: CachedToken | null = null;
let pendingToken: Promise<string> | null = null;

function requiredAppConfig(): { appId: string; installationId: string; privateKey: string } {
  const appId = process.env.GITHUB_APP_ID?.trim();
  const installationId = process.env.GITHUB_APP_INSTALLATION_ID?.trim();
  const rawKey = process.env.GITHUB_APP_PRIVATE_KEY?.trim();
  if (!appId || !installationId || !rawKey) throw new Error("GITHUB_APP_NOT_CONFIGURED");
  if (!/^\d+$/.test(appId) || !/^\d+$/.test(installationId)) throw new Error("GITHUB_APP_INVALID_CONFIG");

  let privateKey = rawKey;
  if ((privateKey.startsWith('"') && privateKey.endsWith('"')) || (privateKey.startsWith("'") && privateKey.endsWith("'"))) {
    privateKey = privateKey.slice(1, -1);
  }
  privateKey = privateKey.replace(/\\n/g, "\n");
  return { appId, installationId, privateKey };
}

function base64Url(value: string): string {
  return Buffer.from(value).toString("base64url");
}

function createAppJwt(appId: string, privateKey: string): string {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = base64Url(JSON.stringify({ iat: now - 30, exp: now + 540, iss: appId }));
  const unsigned = `${header}.${payload}`;
  try {
    const signer = createSign("RSA-SHA256");
    signer.update(unsigned);
    signer.end();
    return `${unsigned}.${signer.sign(privateKey, "base64url")}`;
  } catch {
    throw new Error("GITHUB_APP_INVALID_KEY");
  }
}

async function requestInstallationToken(): Promise<string> {
  const { appId, installationId, privateKey } = requiredAppConfig();
  const jwt = createAppJwt(appId, privateKey);
  const response = await fetch(`https://api.github.com/app/installations/${encodeURIComponent(installationId)}/access_tokens`, {
    method: "POST",
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${jwt}`,
      "X-GitHub-Api-Version": "2022-11-28",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    if (response.status === 401) throw new Error("GITHUB_APP_INVALID_JWT");
    if (response.status === 404) throw new Error("GITHUB_APP_INSTALLATION_NOT_FOUND");
    throw new Error("GITHUB_APP_TOKEN_FAILED");
  }
  let data: { token?: string; expires_at?: string };
  try {
    data = await response.json() as { token?: string; expires_at?: string };
  } catch {
    throw new Error("GITHUB_APP_TOKEN_FAILED");
  }
  if (!data.token || !data.expires_at) throw new Error("GITHUB_APP_TOKEN_FAILED");
  cachedToken = { token: data.token, expiresAt: new Date(data.expires_at).getTime() };
  return data.token;
}

export function isGitHubAppConfigured(): boolean {
  return Boolean(process.env.GITHUB_APP_ID && process.env.GITHUB_APP_INSTALLATION_ID && process.env.GITHUB_APP_PRIVATE_KEY);
}

export function hasGitHubAppEnvironment(): boolean {
  return Boolean(process.env.GITHUB_APP_ID || process.env.GITHUB_APP_INSTALLATION_ID || process.env.GITHUB_APP_PRIVATE_KEY);
}

export async function getInstallationAccessToken(): Promise<string> {
  if (cachedToken && cachedToken.expiresAt - Date.now() > 120_000) return cachedToken.token;
  if (pendingToken) return pendingToken;
  pendingToken = requestInstallationToken();
  try {
    return await pendingToken;
  } finally {
    pendingToken = null;
  }
}
