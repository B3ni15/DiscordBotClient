import type { NextRequest } from "next/server";
import { authorizeUrl, oauthConfig } from "@/lib/server/discordOAuth";
import { isDatabaseConfigured } from "@/lib/server/db";
import { publicOrigin, requestOrigin } from "@/lib/server/publicOrigin";
import { newOAuthState, setOAuthState } from "@/lib/server/session";

/** Starts the Discord sign-in. */
export async function GET(request: NextRequest) {
  const origin = publicOrigin(request);

  // The state cookie is host-only, and Discord sends the browser back to the
  // canonical host, so the sign-in has to start there too.
  if (requestOrigin(request) !== origin) {
    return Response.redirect(`${origin}/api/auth/discord`, 302);
  }

  const config = oauthConfig(origin);

  if (!config || !isDatabaseConfigured()) {
    return Response.redirect(`${origin}/?auth=unavailable`, 302);
  }

  const state = newOAuthState();
  await setOAuthState(state);
  return Response.redirect(authorizeUrl(config, state), 302);
}
