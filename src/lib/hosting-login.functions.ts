import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { externalGoogleStartUrl, googleStartAccepted } from "./hosting-login";

/**
 * Asks the sign-in broker whether it will return visitors to this site after Google.
 * Lets the page show a clear message instead of sending clients to a dead-end error page.
 */
export const checkGoogleReturnAllowed = createServerFn({ method: "GET" })
  .inputValidator((data) => z.object({ origin: z.string().url().max(200) }).parse(data))
  .handler(async ({ data }) => {
    let next = externalGoogleStartUrl(data.origin, "check");
    if (!next) return { allowed: false };
    try {
      for (let hop = 0; hop < 3; hop += 1) {
        const response = await fetch(next, { redirect: "manual" });
        const location = response.headers.get("location");
        if (googleStartAccepted(response.status, location)) return { allowed: true };
        if (response.status < 300 || response.status >= 400 || !location) return { allowed: false };
        const target = new URL(location, next);
        if (!target.hostname.endsWith(".lovable.app")) return { allowed: false };
        next = target.toString();
      }
      return { allowed: false };
    } catch {
      // The check itself failed; let the browser try the real sign-in.
      return { allowed: true };
    }
  });
