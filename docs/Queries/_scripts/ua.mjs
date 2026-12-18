// Wikimedia throttles anonymous scripts hard unless the User-Agent names a contact (Trummler, 2026-11-29: the Wikidata user page
// may be sent, to Wikimedia only). Wraps fetch so that only requests to Wikimedia hosts carry it; other sites keep the script's own.
const UA = "wordlists-analysis/1.0 (https://www.wikidata.org/wiki/User:Trummler12)";
const WM = /(^|\.)(wikidata|wikipedia|wikimedia|wiktionary|wikisource|wikiquote|wikivoyage)\.org$/;
if (!globalThis.__wmUA) {
  const f = globalThis.fetch; globalThis.__wmUA = true;
  globalThis.fetch = (u, o = {}) => {
    const host = new URL(typeof u === "string" || u instanceof URL ? u : u.url).hostname;
    if (!WM.test(host)) return f(u, o);
    const h = new Headers(o.headers || {}); h.set("User-Agent", UA); h.set("Api-User-Agent", UA);
    return f(u, { ...o, headers: h });
  };
}
