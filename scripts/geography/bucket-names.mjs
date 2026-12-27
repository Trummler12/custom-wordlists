// Turns one entity's flagged Wikidata names (per language, each carrying pref = rdfs:label,
// official = P1448, short = P1813, title = that language's Wikipedia article) into our named
// forms, by the rules of #40 steps 6b and 6c (Trummler, 2026-12-02/03, 2026-12-22). The build
// sorts the values into their forms and keeps every one; which one a list shows is the app's
// choice (src/lib/nameForms.ts), so "all values" and a rank threshold can be offered.
//   pref     = the label; none where there is none (the coverage page shows the gap, and the
//              build lists the language under `?`).
//   official = P1448 without an end time; a dissolved item whose every official name has
//              ended takes its latest ones instead. Not an item that still exists (`exists`,
//              a topic of current ones): there the ended names are old ones, its current
//              one likely in a language the dumps don't read (Kyiv's Ukrainian).
//   old      = P1448 with an end time, the latest first.
//   short    = P1813 without an end time; where the language has no P1813 at all, the article
//              title when it is shorter than pref: Wikipedia titles the common name where
//              Wikidata's label is often the formal one ("Republik Abchasien" => "Abchasien";
//              Trummler, 2026-10-09). A dissolved state's latest ones where none is current.
//   shold    = P1813 with an end time, the latest first.
//   others   = the titles that are no form of their own; a disambiguated title ("Victoria
//              (Seychelles)", "Victoria, Seychelles") is no name and drops out.
// Each value carries its rank: plain at normal rank, `{ "+": … }` preferred, `{ "-": … }`
// deprecated, rank first in a form's order. A value equal to the label stays (the coverage
// page marks it); two spellings of one form differing only in case keep one, the higher rank,
// then the label's or the title's spelling, then the one more statements carry. A statement
// starting in the future is skipped until it holds. Unflagged skos:altLabel aliases are never
// a source (their origin can't be told); the dump keeps them for review. See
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

/** A term's statements for one form, those not yet in force left out. */
const statementsOf = (t, form) =>
  (t[form] === true ? [{}] : Array.isArray(t[form]) ? t[form] : []).filter((s) => !(s.start > TODAY));
const ended = (s) => !!s.end && s.end <= TODAY;
const lastEnd = (sts) => sts.filter(ended).map((s) => s.end).sort().at(-1);
const rankKey = (rank) => (rank === "+" ? 0 : rank === "-" ? 2 : 1);
/** The best rank among statements: "+", normal (undefined) or "-". */
const bestRank = (sts) => (sts.some((s) => s.rank === "+") ? "+" : sts.some((s) => s.rank !== "-") ? undefined : "-");

/** Where none of an item's `form` values (in any language, deprecated ones aside) is current,
 *  the latest end time: the dissolved item's last name. */
export function dissolvedAt(names, form = "official") {
  const sts = Object.values(names ?? {}).flat().flatMap((t) => statementsOf(t, form)).filter((s) => s.rank !== "-");
  return sts.some((s) => !ended(s)) ? undefined : lastEnd(sts);
}

/** One language's values of a form: each term with statements `when` accepts, its best rank,
 *  earliest start and last end among them. */
const valuesOf = (terms, form, when) =>
  terms.flatMap((t) => {
    const sts = statementsOf(t, form).filter(when);
    const start = sts.map((s) => s.start).filter(Boolean).sort()[0];
    return sts.length ? [{ name: t.name, rank: bestRank(sts), start, end: lastEnd(sts), count: sts.length, title: !!t.title }] : [];
  });

/** One spelling per case-folded name: the higher rank, then the label's or the title's
 *  spelling, then the one more statements carry, else the first. */
function oneSpelling(values, pref) {
  const own = (v) => v.name === pref || v.title;
  const out = [];
  for (const v of values) {
    const i = out.findIndex((o) => o.name.toLowerCase() === v.name.toLowerCase());
    if (i < 0) out.push(v);
    else if ((rankKey(v.rank) - rankKey(out[i].rank) || own(out[i]) - own(v) || out[i].count - v.count) < 0) out[i] = v;
  }
  return out;
}

const byRank = (a, b) => rankKey(a.rank) - rankKey(b.rank);
const byEnd = (a, b) => (b.end ?? "").localeCompare(a.end ?? "") || byRank(a, b);
const mark = (v) => (v.rank === "+" ? { "+": v.name } : v.rank === "-" ? { "-": v.name } : v.name);
/** A form's values as written: none, one value, or the list. */
const packed = (values) => (values.length === 0 ? undefined : values.length === 1 ? mark(values[0]) : values.map(mark));

/** A form's names as written (one value, a marked one, or a list), deprecated ones left out. */
export const namesOf = (v) =>
  (v === undefined ? [] : Array.isArray(v) ? v : [v]).filter((x) => !(typeof x === "object" && "-" in x)).map((x) => (typeof x === "object" && "+" in x ? x["+"] : x));

/** One language's Wikidata term list sorted into its forms, by the rules in the header: `pref`
 *  (the label) and per form the values `{ name, rank, start?, end?, count, title, byTitle? }` in
 *  the order they are written (`count` the statements behind a value, `title` whether it is
 *  also the article title, `byTitle` where the title stands in for a missing short name). `dissolved` holds the item's `dissolvedAt` per form;
 *  code-like names (bar those in `keep`) are dropped. The coverage page's variant view reads
 *  these too (coverage.mjs). */
export function formsLangWiki(entries, keep, dissolved = {}) {
  const terms = (entries ?? []).filter((t) => !(isCode(t.name) && !keep?.has(t.name)));
  const pref = terms.find((t) => t.pref)?.name;
  /** A form's current values and its ended ones (a name current anywhere is not old). */
  const split = (form) => {
    const end = dissolved[form];
    const current = valuesOf(terms, form, end ? (s) => s.end === end : (s) => !ended(s));
    const names = new Set(current.map((v) => v.name));
    const old = valuesOf(terms, form, ended).filter((v) => !names.has(v.name));
    return [oneSpelling(current, pref).sort(byRank), oneSpelling(old, pref).sort(byEnd)];
  };
  const [official, old] = split("official");
  let [short, shold] = split("short");

  const disambiguated = (n) => /[(（]/.test(n) || (pref !== undefined && n.startsWith(`${pref},`));
  const titles = terms.filter((t) => t.title && !disambiguated(t.name)).map((t) => t.name);
  const hasShort = terms.some((t) => statementsOf(t, "short").some((s) => s.rank !== "-"));
  if (!hasShort) short = titles.filter((n) => pref !== undefined && len(n) < len(pref)).map((name) => ({ name, count: 0, title: true, byTitle: true }));

  const used = new Set([pref, ...[official, old, short, shold].flat().map((v) => v.name)]);
  const others = [...new Set(titles.filter((n) => !used.has(n)))];
  return { pref, official, old, short, shold, others };
}

/** One language's Wikidata term list => a plain string (a lone label) or `{ pref?, short?,
 *  official?, old?, shold?, others? }`: `formsLangWiki` as the topics write it. */
export function bucketLangWiki(entries, keep, dissolved = {}) {
  const { pref, official, old, short, shold, others } = formsLangWiki(entries, keep, dissolved);
  if (pref === undefined && ![official, old, short, shold].some((f) => f.length)) return undefined;
  if (![official, old, short, shold, others].some((f) => f.length)) return pref;
  const out = { pref, short: packed(short), official: packed(official), old: packed(old), shold: packed(shold), others: others.length ? others : undefined };
  return Object.fromEntries(Object.entries(out).filter(([, v]) => v !== undefined));
}

/** An item's `dissolvedAt` per form: its short names follow its official ones. */
export function dissolvedOf(names) {
  const official = dissolvedAt(names, "official");
  return { official, short: official && dissolvedAt(names, "short") };
}

/** One entity's dumped names (per Wikidata tag) bucketed into our content tags. `keep` is
 *  the abbreviation whitelist (USA, UK) that survives the code filter. A dissolved item's
 *  short names follow its official ones: the latest count where none is current; `exists`
 *  where the item still does (Jakarta's "Batavia" is no current name). */
export function bucketWiki(names, keep, { exists = false } = {}) {
  const dissolved = exists ? {} : dissolvedOf(names);
  const out = {};
  for (const tag of NAME_LANGS) {
    const v = bucketLangWiki(pickLang(names, tag), keep, dissolved);
    if (v !== undefined) out[tag] = v;
  }
  return out;
}
