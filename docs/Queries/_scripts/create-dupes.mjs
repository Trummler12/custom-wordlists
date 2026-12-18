// Before (or after) a CREATE batch: every item on Wikidata whose en or mul label or alias is a CREATE name, with no franchise
// filter, so an item not yet tied to the franchise still shows (mul too: many items carry their name only there).
// Prints names held by more than one item of a fiction or game kind.
//   node create-dupes.mjs <batch> […]
import fs from "node:fs";
import "./ua.mjs"; import { sparql } from "./wd.mjs";
const KIND = /in one piece|charact|hero|digimon|demon|dota|valorant|overwatch|agent|minecraft|mob|genshin|fish|villager|profession|species|fictional/i;
for (const f of process.argv.slice(2)) {
  const L = fs.readFileSync(f, "utf8").split(/\r?\n/), names = [];
  L.forEach((l, i) => { if (l === "CREATE") { const m = L.slice(i + 1, i + 4).map(x => x.match(/^LAST\|L(?:en|mul)\|"(.*)"$/)).find(Boolean); if (m) names.push(m[1]); } });
  const by = {};
  for (let k = 0; k < names.length; k += 20) {
    const V = names.slice(k, k + 20).flatMap(t => [JSON.stringify(t) + "@en", JSON.stringify(t) + "@mul"]).join(" ");
    const rows = await sparql(`SELECT ?n ?i ?d WHERE { VALUES ?n { ${V} } { ?i rdfs:label ?n } UNION { ?i skos:altLabel ?n } OPTIONAL { ?i schema:description ?d FILTER(LANG(?d)="en") } }`, { fresh: true });
    for (const r of rows) { const a = (by[r.n] ||= []), s = `${r.i.split("/").pop()} [${r.d || ""}]`; if (!a.includes(s)) a.push(s); } }
  console.log(`=== ${f} names ${names.length}, not yet on WDQS: ${names.filter(n => !by[n]).join(", ") || "none"}`);
  for (const [n, a] of Object.entries(by)) { const rel = a.filter(x => KIND.test(x)); if (rel.length > 1) console.log(" ", n, "=>", rel.join(" ; ")); }
  // Wikidata refuses a second item with the same label and description in a language (2026-11-29: the non-canon Goat Island
  // after the manga's): check each CREATE's en pair against Wikidata and against every other batch file, imported ones too,
  // since the query service lags behind a fresh import
  const pairs = blocks(L);
  for (let k = 0; k < pairs.length; k += 20) {
    const V = pairs.slice(k, k + 20).map(([l, d]) => `(${JSON.stringify(l)}@en ${JSON.stringify(d)}@en)`).join(" ");
    for (const r of await sparql(`SELECT ?l ?d ?i WHERE { VALUES (?l ?d) { ${V} } ?i rdfs:label ?l ; schema:description ?d }`, { fresh: true })) console.log("  REFUSED (label + description taken):", r.l, "|", r.d, "=>", r.i.split("/").pop()); }
  const QS = new URL("../_data/QuickStatements/", import.meta.url), mine = new Set(pairs.map(p => p.join("|")));
  for (const dir of ["", "backlog/", "importing/", "imported/"]) for (const g of fs.readdirSync(new URL(dir, QS)).filter(x => x.endsWith(".txt"))) {
    const p = new URL(dir + g, QS); if (fs.realpathSync(p) === fs.realpathSync(f)) continue;
    for (const pr of blocks(fs.readFileSync(p, "utf8").split(/\r?\n/))) if (mine.has(pr.join("|"))) console.log("  REFUSED (same pair in", dir + g + "):", pr.join(" | ")); } }
// each CREATE's en label (or mul) and en description
function blocks(L) { const out = []; L.forEach((l, i) => { if (l !== "CREATE") return; const b = []; for (let j = i + 1; j < L.length && L[j] !== "CREATE"; j++) b.push(L[j]);
  const lab = b.map(x => x.match(/^LAST\|L(?:en|mul)\|"(.*)"$/)).find(Boolean), d = b.map(x => x.match(/^LAST\|Den\|"(.*)"$/)).find(Boolean);
  if (lab && d) out.push([lab[1], d[1]]); }); return out; }
