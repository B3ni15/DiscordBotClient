import type { NextRequest } from "next/server";

/**
 * The origin the browser actually used, e.g. https://www.example.com.
 *
 * Behind server.mjs, `request.nextUrl.origin` is built from the address Next
 * was told to listen on (https://0.0.0.0:3000), not from the public host, so
 * anything built from it — OAuth redirect URIs, redirects back to the app —
 * points nowhere. The Host / X-Forwarded-* headers a reverse proxy or a
 * Cloudflare tunnel passes along still carry the real one.
 */
export function requestOrigin(request: NextRequest): string {
  const host =
    firstValue(request.headers.get("x-forwarded-host")) ?? firstValue(request.headers.get("host"));
  if (!host) return request.nextUrl.origin;
  const proto =
    firstValue(request.headers.get("x-forwarded-proto")) ??
    request.nextUrl.protocol.replace(/:$/, "");
  return `${proto}://${host}`;
}

/**
 * The deployment's canonical origin: PUBLIC_ORIGIN when it is set (useful when
 * several hostnames serve the app but only one is registered with Discord),
 * otherwise whatever origin this request came in on.
 */
export function publicOrigin(request: NextRequest): string {
  const configured = process.env.PUBLIC_ORIGIN?.trim().replace(/\/+$/, "");
  return configured || requestOrigin(request);
}

function firstValue(header: string | null): string | undefined {
  const value = header?.split(",")[0]?.trim();
  return value || undefined;
}
