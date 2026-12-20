/** Hostinger does not serve Lovable's managed OAuth broker. Never forward tokens. */
export function hostedGoogleLoginUrl(hostname: string): string | undefined {
  if (!["serviceflix.com.br", "www.serviceflix.com.br"].includes(hostname.toLowerCase())) {
    return undefined;
  }
  return "https://serviceflix.lovable.app/auth";
}