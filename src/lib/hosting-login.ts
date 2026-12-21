/**
 * The external host (Hostinger) does not serve Lovable's sign-in broker path, so the
 * browser starts Google sign-in at the broker directly and returns to the same site.
 * Tokens are only ever delivered to the origin the visitor started from.
 */
const EXTERNAL_HOSTS = ["serviceflix.com.br", "www.serviceflix.com.br"];
const BROKER_START = "https://serviceflix.lovable.app/~oauth/initiate";
const GOOGLE_HOST = "accounts.google.com";

export function isExternalHost(hostname: string): boolean {
  return EXTERNAL_HOSTS.includes(hostname.toLowerCase());
}

/** Start address for Google sign-in that returns to `origin`; undefined on Lovable hosts. */
export function externalGoogleStartUrl(origin: string, state: string): string | undefined {
  let parsed: URL;
  try {
    parsed = new URL(origin);
  } catch {
    return undefined;
  }
  if (parsed.protocol !== "https:" || !isExternalHost(parsed.hostname)) return undefined;
  const params = new URLSearchParams({ provider: "google", redirect_uri: parsed.origin, state });
  return `${BROKER_START}?${params.toString()}`;
}

/** True when a broker answer forwards the visitor to Google, i.e. the return address is allowed. */
export function googleStartAccepted(status: number, location: string | null): boolean {
  if (status < 300 || status >= 400 || !location) return false;
  try {
    return new URL(location).hostname === GOOGLE_HOST;
  } catch {
    return false;
  }
}

export function newLoginState(): string {
  return [...crypto.getRandomValues(new Uint8Array(16))]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}
