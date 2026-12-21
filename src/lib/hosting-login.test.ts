import { describe, expect, it } from "vitest";

import { externalGoogleStartUrl, googleStartAccepted, isExternalHost } from "./hosting-login";

describe("Google login on the Serviceflix domain", () => {
  it("returns the client to serviceflix.com.br, never to the Lovable address", () => {
    for (const origin of ["https://serviceflix.com.br", "https://www.serviceflix.com.br"]) {
      const start = new URL(externalGoogleStartUrl(origin, "abc") ?? "");
      expect(start.searchParams.get("redirect_uri")).toBe(origin);
      expect(start.searchParams.get("provider")).toBe("google");
      expect(start.searchParams.get("state")).toBe("abc");
    }
  });

  it("keeps the built-in flow on Lovable, preview and local addresses", () => {
    expect(externalGoogleStartUrl("https://serviceflix.lovable.app", "abc")).toBeUndefined();
    expect(externalGoogleStartUrl("https://id-preview--example.lovable.app", "abc")).toBeUndefined();
    expect(externalGoogleStartUrl("http://localhost:8080", "abc")).toBeUndefined();
  });

  it("refuses look-alike or insecure addresses", () => {
    expect(externalGoogleStartUrl("https://serviceflix.com.br.example.com", "abc")).toBeUndefined();
    expect(externalGoogleStartUrl("http://serviceflix.com.br", "abc")).toBeUndefined();
    expect(isExternalHost("evil-serviceflix.com.br")).toBe(false);
  });

  it("treats only a forward to Google as an accepted return address", () => {
    expect(googleStartAccepted(302, "https://accounts.google.com/o/oauth2/v2/auth?x=1")).toBe(true);
    expect(googleStartAccepted(400, null)).toBe(false);
    expect(googleStartAccepted(302, "https://accounts.google.com.evil.example/")).toBe(false);
  });
});
