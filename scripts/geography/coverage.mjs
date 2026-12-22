// The slim per-topic dataset the "Language Coverage" contribution page (strand W1)
// reads: for every source entity and content language, the state of its LABEL there, so a
// reader can spot and fill the gaps. Written to data/coverage/ — outside
// data/topics/, so validate-data ignores it, and shipped to dist by the existing data/
// copy in vite.config. Carries no date: the payload is then byte-deterministic from the
// dump alone (a no-op build:data leaves it untouched), and the page sources its "as of"
// date elsewhere.

import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { checkCell, labelIn, topicContext } from "../lib/coverage-check.mjs";
import { mulOf, preferred, truthy } from "../lib/wikidata.mjs";

// Column-1 display name: an English short form (P1813) where the dump carries one (a
// preferred one first), else
// the leading English pref label the dump already put first, else the `mul` label (Oslo has
// no en label since 2026-11-23, only `mul`).
const displayName = (entry) => {
  const en = entry.names?.en ?? [];
  const short = en.find((t) => preferred(t.short)) ?? en.find((t) => truthy(t.short));
  return short?.name ?? entry.name ?? entry.names?.mul?.find((t) => t.pref)?.name;
};

// Cells whose hover shows the `mul` label: those whose state or marks read it ("M", "?", "~"
// against `mul`, the `mul` corner).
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

// One item per line keeps the file diffable and browsable without a term-per-line blow-up.
const serialize = ({ meta, items }) =>
  `{\n  "meta": ${JSON.stringify(meta)},\n  "items": [\n` +
  items.map((it) => `    ${JSON.stringify(it)}`).join(",\n") +
  `\n  ]\n}\n`;

/** Build the coverage for `topic` and, when `write`, save it to data/coverage/<topic>.json. */
export async function writeCoverage(root, topic, dump, nameLangs, numericKey, write) {
  const data = coverageData(topic, dump, nameLangs, numericKey);
  const path = join(root, "data", "coverage", `${topic}.json`);
  if (write) {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, serialize(data), "utf8");
  }
  return data;
}
