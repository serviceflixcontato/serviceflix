import { describe, expect, it } from "vitest";

import { hostedGoogleLoginUrl } from "./hosting-login";

describe("Google login on Hostinger", () => {
  it("uses the Serviceflix login on the published Lovable site for the external domain", () => {
    expect(hostedGoogleLoginUrl("serviceflix.com.br")).toBe("https://serviceflix.lovable.app/auth");
    expect(hostedGoogleLoginUrl("www.serviceflix.com.br")).toBe("https://serviceflix.lovable.app/auth");
  });

  it("keeps the existing broker in Lovable and preview without redirect loops", () => {
    expect(hostedGoogleLoginUrl("serviceflix.lovable.app")).toBeUndefined();
    expect(hostedGoogleLoginUrl("id-preview--example.lovable.app")).toBeUndefined();
    expect(hostedGoogleLoginUrl("localhost")).toBeUndefined();
  });

  it("does not redirect unrelated domains or a hostname containing the domain name", () => {
    expect(hostedGoogleLoginUrl("serviceflix.com.br.example.com")).toBeUndefined();
  });
});