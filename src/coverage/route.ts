// Parsing the Language-Coverage page's URL into its view state. The canonical path is
//   <base>coverage/<topic>/<lang?>/<uiLang?>
// where <lang> is the content language whose gaps sort to the top and <uiLang> the
// interface language for the page's own chrome (both optional). The `coverage/` prefix
// keeps these routes out of the main app's space and lets the Pages 404 fallback (public/
// 404.html) recognise them: it packs the as-landed path into a `?/<path>` query on
// coverage.html, which the page's inline restore script rewrites back to the clean path —
// so a URL reaches resolveRoute either already-clean or via that query.
//
// Pure and DOM-free on purpose: the same functions drive both the page and the shims,
// and the tests run in the node environment.

/** The path segment that fronts every coverage route (and the built entry filename). */
const PREFIX = "coverage";

/** The Wikidata-sourced topics that have a coverage dataset (data/coverage/<topic>.json),
 *  read from that folder when the build starts (vite.config.ts). */
export const COVERAGE_TOPICS: readonly string[] = __COVERAGE_PAGES__;
export type CoverageTopic = string;

const TOPICS = new Set<string>(COVERAGE_TOPICS);

/** The case count page's segment in place of a topic (#40 step 7b): no topic may take it
 *  (vite.config.ts refuses one). */
export const CASES_PAGE = "cases";

export interface Route {
  /** A known coverage topic, or null when the path names none (render the index). */
  topic: CoverageTopic | null;
  /** The content language to pre-sort by; null when the path omits it. */
  lang: string | null;
  /** The interface language for the page chrome; null when the path omits it. */
  uiLang: string | null;
  /** The case count page (`coverage/cases/<lang?>/<uiLang?>`), present only there. */
  cases?: true;
}

/** Which coverage page a manifest topic feeds, or null when it has none. Only a topic
 *  whose names come from Wikidata (its `dataOrigin`) can have one, and then the page is
 *  named after the list: the file stem, or for a synthesized merge topic, which has no
 *  file, its id ("geography-human-countries"), whichever ends in the list's name. The
 *  per-continent leaves (`africa/countries.json`) and the merge above them all feed
 *  the one "countries" page. A stem that is itself a page name wins first, so a
 *  hyphenated one ("western-constellations") keeps its own page. */
export function coverageTopicOf(topic: {
  id: string;
  path: string;
  dataOrigin?: string | string[];
}): CoverageTopic | null {
  if (![topic.dataOrigin ?? []].flat().includes("Wikidata")) return null;
  const stem = (topic.path.split("/").pop() ?? "").replace(/\.json$/, "") || topic.id;
  const name = TOPICS.has(stem) ? stem : (stem.split("-").pop() ?? "");
  return TOPICS.has(name) ? (name as CoverageTopic) : null;
}

/** Segments (already base-stripped, empties removed) => the route. */
export function segmentsToRoute(segs: string[]): Route {
  const [topic, lang = null, uiLang = null] = segs;
  if (topic === CASES_PAGE) return { topic: null, lang, uiLang, cases: true };
  return { topic: topic && TOPICS.has(topic) ? (topic as CoverageTopic) : null, lang, uiLang };
}

/** Strip the deploy base and the `coverage.html` filename from a pathname, returning the
 *  remaining path segments (the `coverage/` route prefix is dropped in resolveRoute). */
export function stripBase(pathname: string, base: string): string[] {
  let p = pathname;
  if (base && p.startsWith(base)) p = p.slice(base.length);
  return p
    .split("/")
    .filter((s) => s && s !== "coverage.html");
}

/** Drop the leading `coverage/` route prefix, whichever source the segments came from. */
export function dropPrefix(segs: string[]): string[] {
  return segs[0] === PREFIX ? segs.slice(1) : segs;
}

/** The 404 fallback packs the original path into `?/a/b/c` (the rafgraph SPA-on-Pages
 *  pattern). Returns the decoded segments, or null when no such query is present. */
export function restoreFromQuery(search: string): string[] | null {
  if (!search.startsWith("?/")) return null;
  return search
    .slice(2)
    .split("&")[0]
    .split("/")
    .filter(Boolean)
    .map(decodeURIComponent);
}

/** Resolve the active route from the location parts and the deploy base. A `?/…` restore
 *  query wins over the pathname, since it carries the path the reader actually landed on. */
export function resolveRoute(pathname: string, search: string, base: string): Route {
  return segmentsToRoute(dropPrefix(restoreFromQuery(search) ?? stripBase(pathname, base)));
}
