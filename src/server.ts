import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

const ASSET_ORIGIN = "https://serviceflix.lovable.app";

// External hosting only: a panel field holding a placeholder must not break sign-in,
// so the public connection values fall back to the ones compiled into this build.
let publicEnvChecked = false;
function ensurePublicConnectionEnv() {
  if (publicEnvChecked) return;
  publicEnvChecked = true;
  const fallbacks: Array<[string, RegExp, string | undefined]> = [
    ["SUPABASE_URL", /^https:\/\/\S+$/, import.meta.env["VITE_SUPABASE_URL"] as string | undefined],
    [
      "SUPABASE_PUBLISHABLE_KEY",
      /^(sb_publishable_|eyJ)\S+$/,
      import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined,
    ],
  ];
  try {
    for (const [name, valid, fallback] of fallbacks) {
      if (!valid.test(process.env[name] ?? "") && fallback) process.env[name] = fallback;
    }
  } catch {
    // Read-only environment: keep what the platform provides.
  }
}

// Lovable serves /__l5e/ itself; elsewhere an image missing from the build is sent
// to its original address instead of a 404.
function redirectMissingAsset(request: Request): Response | undefined {
  const url = new URL(request.url);
  if (!/^\/__l5e\/assets-v1\/[a-z0-9-]+\/[a-zA-Z0-9_.-]+$/.test(url.pathname)) return undefined;
  if (/(^|\.)lovable\.(app|dev)$/.test(url.hostname)) return undefined;
  return new Response(null, {
    status: 302,
    headers: { location: ASSET_ORIGIN + url.pathname, "cache-control": "public, max-age=3600" },
  });
}

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      ensurePublicConnectionEnv();
      const assetRedirect = redirectMissingAsset(request);
      if (assetRedirect) return assetRedirect;
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await normalizeCatastrophicSsrResponse(response);
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
