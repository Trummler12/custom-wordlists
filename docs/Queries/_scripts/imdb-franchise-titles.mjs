// All IMDb titles of one work / franchise, as candidates: (a) titles whose primary or original title contains the name as words,
// (b) titles whose Wikidata item sits in the franchise (P8345), the series (P179) or is based on (P144) / part of (P361) the root.
// Episodes are left out (imdb-episode-ids.mjs covers them per series). Writes _data/imdb/franchises/<slug>.json with each
// candidate marked in: true where Wikidata ties it to the root, null where only the name matches (decide by hand, then rerun
// imdb-priority.mjs: titles marked in: true drop out of the ranking).
//   node imdb-franchise-titles.mjs <slug> <root QID> "<name>" ["<name>" …]
import "./ua.mjs";
import fs from "node:fs"; import zlib from "node:zlib"; import readline from "node:readline";
import { sparql } from "./wd.mjs";
const [slug, root, ...names] = process.argv.slice(2);
const C = "../_data/cache/imdb/", O = "../_data/imdb/franchises/";
const lines = async function* (f) { yield* readline.createInterface({ input: fs.createReadStream(C + f).pipe(zlib.createGunzip()), crlfDelay: Infinity }); };
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const res = names.map(n => new RegExp(`(^|[^\\p{L}\\p{N}])${esc(n)}($|[^\\p{L}\\p{N}])`, "iu"));

// (b) the items Wikidata ties to the root, with their IMDb IDs
const tied = new Map();
// one small query per path: the union of all of them times out on WDQS
for (const path of ["wdt:P8345", "wdt:P179", "wdt:P144", "wdt:P361", "wdt:P179/wdt:P8345"]) for (const r of await sparql(`SELECT DISTINCT ?i ?t WHERE { ?i ${path} wd:${root} . ?i wdt:P345 ?t FILTER(STRSTARTS(?t, "tt")) }`)) tied.set(r.t, r.i);
for (const r of await sparql(`SELECT ?t WHERE { wd:${root} wdt:P345 ?t FILTER(STRSTARTS(?t, "tt")) }`)) tied.set(r.t, root);

const votes = new Map(); for await (const l of lines("title.ratings.tsv.gz")) { const [t, , v] = l.split("\t"); votes.set(t, +v); }
const cand = [];
for await (const l of lines("title.basics.tsv.gz")) {
  const [t, type, prim, orig, adult, year] = l.split("\t");
  if (type === "tvEpisode" || adult === "1") continue;
  if (tied.has(t) || res.some(re => re.test(prim) || re.test(orig))) cand.push({ t, type, title: prim, orig: orig !== prim ? orig : undefined, year: +year || null, votes: votes.get(t) || 0 });
}
// items for the name matches
const items = {}; const ts = cand.map(c => c.t);
for (let k = 0; k < ts.length; k += 300) for (const r of await sparql(`SELECT ?t ?i WHERE { VALUES ?t { ${ts.slice(k, k + 300).map(t => `"${t}"`).join(" ")} } ?i wdt:P345 ?t }`)) items[r.t] = r.i;
for (const c of cand) { c.item = items[c.t] || null; c.in = tied.has(c.t) ? true : null; }
cand.sort((a, b) => (b.in === true) - (a.in === true) || b.votes - a.votes);
const old = fs.existsSync(O + slug + ".json") ? JSON.parse(fs.readFileSync(O + slug + ".json", "utf8")) : null;
if (old) { const m = new Map(old.titles.map(x => [x.t, x.in])); for (const c of cand) if (m.has(c.t) && m.get(c.t) !== null) c.in = m.get(c.t); }
fs.mkdirSync(O, { recursive: true });
fs.writeFileSync(O + slug + ".json", JSON.stringify({ root, names, updated: new Date().toISOString().slice(0, 10), titles: cand }, null, 1));
const tiedN = cand.filter(c => c.in === true).length;
console.log(`${slug}: candidates ${cand.length} | tied by Wikidata ${tiedN} | name only ${cand.length - tiedN} (with ≥1000 votes: ${cand.filter(c => c.in !== true && c.votes >= 1000).length})`);
for (const c of cand.filter(c => c.in === true || c.votes >= 1000).slice(0, 40)) console.log(`  ${c.in === true ? "+" : c.in === false ? "-" : "?"} ${c.t} ${c.type} ${c.year || ""} ${c.title} | ${c.votes} | ${c.item || "no item"}`);
