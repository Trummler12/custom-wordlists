// The slim per-topic dataset the "Language Coverage" contribution page (strand W1)
// reads: for every source entity and content language, the state of its LABEL there, so a
// reader can spot and fill the gaps. Written to data/coverage/ — outside
// data/topics/, so validate-data ignores it, and shipped to dist by the existing data/
// copy in vite.config. Carries no date: the payload is then byte-deterministic from the
// dump alone (a no-op build:data leaves it untouched), and the page sources its "as of"
// date elsewhere.
//
// Beside it, for a topic whose dump reads the name statements, <topic>.variants.json: the
// values of each name form per item and language (#40 step 7), loaded only when the page's
// variant view is picked, so the default view stays as light as before.

import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { checkCell, labelIn, topicContext } from "../lib/coverage-check.mjs";
import { mulOf, preferred, truthy } from "../lib/wikidata.mjs";
import { dissolvedAt, dissolvedOf, formsLangWiki, isCode, pickLang } from "./bucket-names.mjs";

// Column-1 display name: the English short form (P1813) where the dump carries one (the
// preferred one first), unless it is a code ("PH", "U.S.": the row is read and jumped to by
// name) or no shorter than the label ("Taiwan ROC"); else the leading English pref label
// the dump already put first, else the `mul` label (Oslo has no en label since 2026-11-23).
const displayName = (entry) => {
  const en = entry.names?.en ?? [];
  const short = (en.find((t) => preferred(t.short)) ?? en.find((t) => truthy(t.short)))?.name;
  const usable = short && !isCode(short) && (!entry.name || short.length < entry.name.length);
  return (usable ? short : undefined) ?? entry.name ?? entry.names?.mul?.find((t) => t.pref)?.name;
};

/**
 * The coverage structure for one topic: per item and content language the cell the case
 * system of #40 step 4b gives it (scripts/lib/coverage-check.mjs). `dump` is a
 * `{ qid: { name, <numeric>, names } }` map (merge several dumps for a combined topic, e.g.
 * continents + plates); iteration follows its key order, which the dumps already sort
 * deterministically.
 * @param {string} topic topic id, e.g. "countries"
 * @param {Record<string, {name: string, names?: object}>} dump
 * @param {string[]} nameLangs the content languages (table columns), in order
 * @param {string|null} numericKey the leading numeric field ("population"/"area"/"users") or null
 */
export function coverageData(topic, dump, nameLangs, numericKey) {
  const ctx = topicContext(dump, nameLangs);
  const items = Object.entries(dump).map(([qid, entry]) => {
    const item = { qid, name: displayName(entry) };
    if (numericKey && entry[numericKey] != null) item.num = entry[numericKey];
    // The exceptions only, never the (mostly) plain labels.
    const miss = [];
    const c = {};
    // A plain label's hover shows it too: kept where it isn't the row's name.
    const p = {};
    for (const l of nameLangs) {
      const cell = checkCell(qid, entry, l, ctx);
      if (cell === "miss") miss.push(l);
      else if (cell) c[l] = cell;
      else if (labelIn(entry, l) !== item.name) p[l] = labelIn(entry, l);
    }
    if (miss.length) item.miss = miss;
    if (Object.keys(c).length) item.c = c;
    if (Object.keys(p).length) item.p = p;
    // A non-Latin `mul` frames the row (a data error), so the page needs it there too.
    const mul = mulOf(entry);
    // Every hover that concerns `mul` shows it, a "✗" one too (a `mul` that can't stand in).
    if (mul) item.mul = mul;
    return item;
  });
  return { meta: { topic, numeric: numericKey ?? null, langs: nameLangs }, items };
}

/** The forms the variant view offers, in the order of its dropdown. */
const VARIANT_FORMS = ["official", "short", "old", "shold"];

/** A value as the variant file writes it: the bare name where it says nothing more, else
 *  `{ n, r?, s?, e?, t? }` (rank "+" / "-", start, end, `t` an article title standing in). */
const encodeValue = (v) =>
  v.rank || v.start || v.end || v.byTitle
    ? { n: v.name, ...(v.rank ? { r: v.rank } : {}), ...(v.start ? { s: v.start } : {}), ...(v.end ? { e: v.end } : {}), ...(v.byTitle ? { t: 1 } : {}) }
    : v.name;

/**
 * The variant view's data (#40 step 7): per item and content language the values of each
 * name form, sorted as the builds sort them (bucket-names.mjs), with rank and dates. With
 * `shared`, the official name in that language stands for every language (the
 * constellations' Latin, read from the dump's `official`) and sits under "*".
 * @param {{ keep?: Set<string>, shared?: string, exists?: boolean }} opts the code whitelist;
 *   the shared language; whether the topic's items all still exist (bucketWiki)
 */
export function variantData(topic, dump, nameLangs, { keep, shared, exists = false } = {}) {
  const present = new Set();
  const items = [];
  for (const [qid, entry] of Object.entries(dump)) {
    if (!/^Q\d+$/.test(qid)) continue;
    const v = {};
    const put = (tag, forms) => {
      const out = {};
      for (const k of VARIANT_FORMS) {
        if (!forms[k].length) continue;
        out[k] = forms[k].map(encodeValue);
        present.add(k);
      }
      if (Object.keys(out).length) v[tag] = out;
    };
    if (shared) put("*", formsLangWiki(entry.official?.[shared], keep, { official: dissolvedAt(entry.official) }));
    else {
      const dissolved = exists ? {} : dissolvedOf(entry.names);
      for (const tag of nameLangs) put(tag, formsLangWiki(pickLang(entry.names, tag), keep, dissolved));
    }
    if (Object.keys(v).length) items.push({ qid, v });
  }
  return { meta: { topic, forms: VARIANT_FORMS.filter((k) => present.has(k)), ...(shared ? { shared } : {}) }, items };
}

// One item per line keeps the file diffable and browsable without a term-per-line blow-up.
const serialize = ({ meta, items }) =>
  `{\n  "meta": ${JSON.stringify(meta)},\n  "items": [\n` +
  items.map((it) => `    ${JSON.stringify(it)}`).join(",\n") +
  `\n  ]\n}\n`;

/** Build the coverage for `topic` and, when `write`, save it to data/coverage/<topic>.json.
 *  With `variants` (`variantData`'s options), a topic whose names carry forms gets its
 *  <topic>.variants.json beside it, and its meta lists the forms (and the shared language)
 *  so the page can offer them before loading the file. */
export async function writeCoverage(root, topic, dump, nameLangs, numericKey, write, variants) {
  const data = coverageData(topic, dump, nameLangs, numericKey);
  const vdata = variants && variantData(topic, dump, nameLangs, variants);
  if (vdata?.meta.forms.length) {
    data.meta.variants = vdata.meta.forms;
    if (vdata.meta.shared) data.meta.shared = vdata.meta.shared;
  }
  const path = join(root, "data", "coverage", `${topic}.json`);
  if (write) {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, serialize(data), "utf8");
    if (vdata?.meta.forms.length) await writeFile(join(root, "data", "coverage", `${topic}.variants.json`), serialize(vdata), "utf8");
  }
  return data;
}
