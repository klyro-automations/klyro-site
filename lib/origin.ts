// The site's own addresses. A preview or a local copy also counts, because there the page and the chat share an address.
const OUR_SITES = ["https://klyroautomations.com", "https://www.klyroautomations.com", "https://klyro-site-five.vercel.app"];

/**
 * Did this message come from a page of ours? Browsers always say which page a message came from, and other websites
 * can't change that. A script can, so this stops other sites using the chat; the limits in rate-limit.ts stop scripts.
 */
export function fromOurSite(headers: Headers): boolean {
  const origin = headers.get("origin") ?? "";
  if (OUR_SITES.includes(origin)) return true;
  const host = headers.get("host");
  return !!host && (origin === `https://${host}` || origin === `http://${host}`);
}
