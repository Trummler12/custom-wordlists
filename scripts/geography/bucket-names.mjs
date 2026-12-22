// Turns one entity's flagged Wikidata names (per language, each carrying pref = rdfs:label,
// official = P1448, short = P1813, title = that language's Wikipedia article) into our named
// forms, by the rules of #40 step 6b (Trummler, 2026-12-02/03):
//   pref     = the label; none where there is none (no stand-in: the default chain of the
//              names modes reads the next form, and the coverage page shows the gap)
//   official = P1448 without an end time; where the language has a current preferred value,
//              the preferred ones (the normal ones go to `others`); of several, the shortest
//              still longer than pref, else the longest. The rank counts per language: Wikidata
//              prefers the name in the country's own language, which must not push the English
//              one aside (Federal Republic of Germany).
//   old      = P1448 with an end time (the same rank rule among them), one value per end
//              time chosen as official is, latest first. An item whose every official name has
//              ended takes the latest ones as its official name instead.
//   short    = P1813 by the same rules, ended ones to `others`; of several, the longest still
//              shorter than pref, else the shortest. None where the label is itself one of
//              the values that make the form: it already is the short name (Bangkok, not BKK;
//              the US label stands outranked beside USA, so USA). Where the language has
//              no P1813 at all,
//              the article title when it is shorter than pref: Wikipedia titles the common
//              name where Wikidata's label is often the formal one ("Republik Abchasien" =>
//              "Abchasien"; Trummler, 2026-10-09, from #38's formal-label finding).
//   others   = what the rules leave over, and the titles that are no form of their own; a
//              disambiguated title ("Victoria (Seychelles)", "Victoria, Seychelles") is no
//              name and drops out.
// A value equal to the label is dropped, one differing only in case is never a form; a
// statement starting in the future is skipped until it holds. Unflagged skos:altLabel aliases are the discardable flood: the dump keeps them for
// offline review, but the bucketer never promotes one (their origin can't be told). See
// dump-country-data.mjs (source) and build-country-data.mjs / build-languages.mjs (consumers).

import { LANG_SRC, NAME_LANGS, truthy } from "../lib/wikidata.mjs";

/** The term list a content tag reads: the first Wikidata tag down its LANG_SRC chain that
 *  carries a label, else an official or short name. Not merely the first with any term:
 *  Norwegian reads `no`, then `nb`, and once an editor removed the `no` label as redundant,
 *  `no` held only the article title (Mozambique, 2026-12) or an official name (Liechtenstein)
 *  while the Bokmål label sat unread under `nb`. */
export function pickLang(names, tag) {
  const chain = LANG_SRC[tag].map((s) => names?.[s]).filter((l) => l?.length);
  return (
    chain.find((l) => l.some((e) => e.pref)) ??
    chain.find((l) => l.some((e) => truthy(e.official) || truthy(e.short))) ??
    chain[0]
  );
}

/** A name with cased letters, none of them lowercase, and no uncased-script letters — an ISO
 *  or technical code (NG, EC, U.S., É-U), not a drawable name. Wikidata mis-files these under
 *  P1813; a genuine abbreviation (USA, UK) is whitelisted by the caller. CJK, Hebrew and
 *  Arabic (uncased) never match, so their names are safe. */
export const isCode = (s) => /\p{Lu}/u.test(s) && !/\p{Ll}/u.test(s) && !/\p{Lo}/u.test(s);

const TODAY = new Date().toISOString().slice(0, 10);
const segmenter = new Intl.Segmenter();
/** Length in visible characters (grapheme clusters), as a player counts it. */
const len = (s) => [...segmenter.segment(s)].length;
const byLen = (a, b) => len(a) - len(b) || a.localeCompare(b);

/** A term's statements for one form, those not yet in force left out. */
const statementsOf = (t, form) =>
  (t[form] === true ? [{}] : Array.isArray(t[form]) ? t[form] : []).filter((s) => !(s.start > TODAY));
const ended = (s) => !!s.end && s.end <= TODAY;
const lastEnd = (sts) => sts.filter(ended).map((s) => s.end).sort().at(-1);

/** Where none of an item's official names (in any language) is current, the latest end
 *  time: the dissolved item's last name. */
export function dissolvedAt(names) {
  const sts = Object.values(names ?? {}).flat().flatMap((t) => statementsOf(t, "official"));
  return sts.some((s) => !ended(s)) ? undefined : lastEnd(sts);
}

/** Of several values, the one a form takes: `longer` the shortest still longer than pref
 *  (else the longest), `shorter` the longest still shorter (else the shortest); ties
 *  alphabetical. */
function choose(names, how, pref) {
  const sorted = [...names].sort(byLen);
  if (how === "longer") return sorted.find((n) => pref !== undefined && len(n) > len(pref)) ?? sorted.at(-1);
  const shorter = sorted.filter((n) => pref === undefined || len(n) < len(pref));
  if (!shorter.length) return sorted[0];
  const top = len(shorter.at(-1));
  return shorter.find((n) => len(n) === top);
}

/** One language's Wikidata term list => a plain string (a lone name) or `{ pref?, official?,
 *  short?, old?, others? }`, by the rules in the header. `dissolved` is the item's
 *  `dissolvedAt`; code-like names (bar those in `keep`) are dropped. */
export function bucketLangWiki(entries, keep, dissolved) {
  const terms = (entries ?? []).filter((t) => !(isCode(t.name) && !keep?.has(t.name)));
  const pref = terms.find((t) => t.pref)?.name;
  const used = new Set(pref !== undefined ? [pref] : []);
  const rest = [];
  // A value differing from the label only in case is no name of its own (Persian / persian):
  // never a form, at most one of the others.
  const caseOfPref = (n) => pref !== undefined && n !== pref && n.toLowerCase() === pref.toLowerCase();
  const pick = (names, how) => {
    for (const n of names) if (caseOfPref(n)) rest.push(n);
    const free = [...new Set(names)].filter((n) => !used.has(n) && !caseOfPref(n));
    if (!free.length) return undefined;
    const n = choose(free, how, pref);
    for (const m of free) if (m !== n) rest.push(m);
    used.add(n);
    return n;
  };
  /** A form's terms split by the rank rule: those that make the form, the others. */
  const byRank = (form, when) => {
    const hits = terms.filter((t) => statementsOf(t, form).some(when));
    const preferred = (t) => statementsOf(t, form).some((s) => when(s) && s.preferred);
    const make = hits.some(preferred) ? hits.filter(preferred) : hits;
    for (const t of hits) if (!make.includes(t)) rest.push(t.name);
    return make;
  };
  const current = (s) => !ended(s);

  // official, from the current values, or from the last ones of a dissolved item
  const officialFrom = dissolved
    ? terms.filter((t) => statementsOf(t, "official").some((s) => s.end === dissolved))
    : byRank("official", current);
  const official = pick(officialFrom.map((t) => t.name), "longer");

  // old: one value per end time, latest first
  const old = [];
  const endedOfficial = byRank("official", ended).filter((t) => !officialFrom.includes(t));
  const byEnd = new Map();
  for (const t of endedOfficial) {
    const end = lastEnd(statementsOf(t, "official"));
    byEnd.set(end, [...(byEnd.get(end) ?? []), t.name]);
  }
  for (const end of [...byEnd.keys()].sort().reverse()) {
    const n = pick(byEnd.get(end), "longer");
    if (n !== undefined) old.push(n);
  }

  // short: P1813, else a shorter article title where the language has no P1813 at all
  const hasShort = terms.some((t) => statementsOf(t, "short").length);
  const shortFrom = byRank("short", current).map((t) => t.name);
  const prefIsShort = shortFrom.includes(pref);
  if (prefIsShort) rest.push(...shortFrom);
  for (const t of byRank("short", ended)) rest.push(t.name);
  const disambiguated = (n) => /[(（]/.test(n) || (pref !== undefined && n.startsWith(`${pref},`));
  const titles = terms.filter((t) => t.title && !disambiguated(t.name)).map((t) => t.name);
  const short = prefIsShort
    ? undefined
    : hasShort
    ? pick(shortFrom, "shorter")
    : pick(titles.filter((n) => pref !== undefined && len(n) < len(pref)), "shorter");
  rest.push(...titles);

  if (pref === undefined && official === undefined && short === undefined) return undefined;
  // In the dump's order, so a re-build is stable.
  const others = terms.map((t) => t.name).filter((n, i, all) => rest.includes(n) && !used.has(n) && all.indexOf(n) === i);
  if (official === undefined && short === undefined && !old.length && !others.length) return pref;
  return {
    ...(pref !== undefined ? { pref } : {}),
    ...(short !== undefined ? { short } : {}),
    ...(official !== undefined ? { official } : {}),
    ...(old.length ? { old: old.length === 1 ? old[0] : old } : {}),
    ...(others.length ? { others } : {}),
  };
}

/** One entity's dumped names (per Wikidata tag) bucketed into our content tags. `keep` is
 *  the abbreviation whitelist (USA, UK) that survives the code filter. */
export function bucketWiki(names, keep) {
  const dissolved = dissolvedAt(names);
  const out = {};
  for (const tag of NAME_LANGS) {
    const v = bucketLangWiki(pickLang(names, tag), keep, dissolved);
    if (v !== undefined) out[tag] = v;
  }
  return out;
}
