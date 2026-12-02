// The slim per-topic dataset the "Language Coverage" contribution page (strand W1)
// reads: for every source entity and content language, the state of its LABEL there, so a
// reader can spot and fill the gaps. Written to data/coverage/ — outside
// data/topics/, so validate-data ignores it, and shipped to dist by the existing data/
// copy in vite.config. Carries no date: the payload is then byte-deterministic from the
// dump alone (a no-op build:data leaves it untouched), and the page sources its "as of"
// date elsewhere.

import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { LATIN_LANGS, mulOf, titleConfirms, titleOf } from "../lib/wikidata.mjs";

// A label ending in a disambiguator in brackets, ASCII or full-width (*Pool (bilard)*).
const BRACKETED = /[(（][^()（）]*[)）]\s*$/;
const LATIN = /\p{Script=Latin}/u;

/** One cell's state, the first that applies (see src/coverage/states.ts for the page's
 *  side): a label, bracketed or not; else an alias, whatever `mul` and the article say (a
 *  term in the language itself, waiting to be the label); else the `mul` label confirmed by
 *  the article (the builds' fallback, the same functions); else the article title as a
 *  candidate; else `mul` as a suggestion, in a Latin-script language only, and marked when
 *  it is itself written in another script; else nothing. Returns `[field, value?]`, with
 *  no field for a plain label. A label is an rdfs:label (`pref`) down the LANG_SRC chain:
 *  an alias or a bare code is none. */
function cellOf(entry, tag, chain) {
  const terms = chain.flatMap((src) => entry.names?.[src] ?? []);
  const label = terms.find((t) => t.pref)?.name;
  if (label) return BRACKETED.test(label) ? ["d", label] : [];
  const aliases = terms.filter((t) => t.alias).map((t) => t.name);
  if (aliases.length) return ["a", aliases];
  const mul = mulOf(entry);
  const latin = LATIN_LANGS.has(tag);
  const title = titleOf(entry, tag);
  if (latin && titleConfirms(title, mul)) return ["o"];
  if (title) return ["t", title];
  if (mul && latin) return [LATIN.test(mul) ? "m" : "q"];
  return ["miss"];
}

// Column-1 display name: an English short form (P1813) where the dump carries one, else
// the leading English pref label the dump already put first, else the `mul` label (Oslo has
// no en label since 2026-11-23, only `mul`).
const displayName = (entry) =>
  entry.names?.en?.find((t) => t.short)?.name ?? entry.name ?? entry.names?.mul?.find((t) => t.pref)?.name;

/**
 * The coverage structure for one topic. `dump` is a `{ qid: { name, <numeric>, names } }`
 * map (merge several dumps for a combined topic, e.g. continents + plates); iteration
 * follows its key order, which the dumps already sort deterministically.
 * @param {string} topic topic id, e.g. "countries"
 * @param {Record<string, {name: string, names?: object}>} dump
 * @param {string[]} nameLangs the content languages (table columns), in order
 * @param {Record<string, string[]>} langSrc content tag => Wikidata tag fallback chain
 * @param {string|null} numericKey the leading numeric field ("population"/"area"/"users") or null
 */
export function coverageData(topic, dump, nameLangs, langSrc, numericKey) {
  const items = Object.entries(dump).map(([qid, entry]) => {
    const item = { qid, name: displayName(entry) };
    if (numericKey && entry[numericKey] != null) item.num = entry[numericKey];
    // The exceptions only, never the (mostly) plain labels: lists for the states with
    // nothing to show, `{ tag: value }` for those whose hover shows something.
    const cells = {};
    for (const l of nameLangs) {
      const [field, value] = cellOf(entry, l, langSrc[l]);
      if (!field) continue;
      if (value === undefined) (cells[field] ??= []).push(l);
      else (cells[field] ??= {})[l] = value;
    }
    for (const f of ["miss", "o", "t", "a", "m", "q", "d"]) if (cells[f]) item[f] = cells[f];
    // The `mul` label for the hover of "?" / "¿", and for the row mark when it is written in
    // a non-Latin script (it then concerns every Latin-script language of the item).
    const mul = mulOf(entry);
    if (mul && (item.m || item.q || !LATIN.test(mul))) item.mul = mul;
    return item;
  });
  return { meta: { topic, numeric: numericKey ?? null, langs: nameLangs }, items };
}

// One item per line keeps the file diffable and browsable without a term-per-line blow-up.
const serialize = ({ meta, items }) =>
  `{\n  "meta": ${JSON.stringify(meta)},\n  "items": [\n` +
  items.map((it) => `    ${JSON.stringify(it)}`).join(",\n") +
  `\n  ]\n}\n`;

/** Build the coverage for `topic` and, when `write`, save it to data/coverage/<topic>.json. */
export async function writeCoverage(root, topic, dump, nameLangs, langSrc, numericKey, write) {
  const data = coverageData(topic, dump, nameLangs, langSrc, numericKey);
  const path = join(root, "data", "coverage", `${topic}.json`);
  if (write) {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, serialize(data), "utf8");
  }
  return data;
}
