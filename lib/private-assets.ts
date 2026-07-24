import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

type AssetParams = { owner: string; repo: string; branch: string; path: string };

function signature(params: AssetParams): string | null {
  const secret = process.env.PRIVATE_ASSET_ACCESS_KEY;
  if (!secret) return null;
  const canonical = `${params.owner}\n${params.repo}\n${params.branch}\n${params.path}`;
  return createHmac("sha256", secret).update(canonical).digest("base64url");
}

export function buildPrivateAssetPath(params: AssetParams): { path: string; protected: boolean } {
  const query = new URLSearchParams(params);
  const key = signature(params);
  if (key) query.set("key", key);
  return { path: `/api/github/file?${query}`, protected: Boolean(key) };
}

export function verifyPrivateAssetKey(params: AssetParams, provided: string | null): boolean {
  const expected = signature(params);
  if (!expected) return true;
  if (!provided) return false;
  const left = Buffer.from(provided);
  const right = Buffer.from(expected);
  return left.length === right.length && timingSafeEqual(left, right);
}
