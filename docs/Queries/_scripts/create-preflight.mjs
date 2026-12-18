// The label + description pairs of CREATE blocks against all of Wikidata: a new item whose label and description in one
// language another item already holds fails as a whole ("No success flag set": Fairy Tail's anime-only Eclipse spirits
// beside their manga items, 2026-12-08). label-preflight.mjs covers Q-line label batches; this covers CREATEs.
//   node create-preflight.mjs <batch files…> [--langs en,de,…]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const args = process.argv.slice(2), li = args.indexOf("--langs"), LANGS = li >= 0 ? args[li + 1].split(",") : ["en", "de", "fr", "es", "it", "ja"];
const files = args.filter((a, i) => !a.startsWith("--") && i !== li + 1 || li < 0 && !a.startsWith("--"));
const pairs = [];
for (const f of files) { const L = fs.readFileSync(f, "utf8").split("\n"); let b = null, n = 0;
  const flush = () => { if (b) for (const lg of LANGS) if (b.L[lg] && b.D[lg]) pairs.push({ f, n: b.n, lg, l: b.L[lg], d: b.D[lg], id: b.id }); };
  for (const l of L) { if (l === "CREATE") { flush(); b = { L: {}, D: {}, n: ++n }; continue; } const m = l.match(/^LAST\|([LD])([a-z-]+)\|"(.*)"$/); if (m && b) b[m[1]][m[2]] = m[3];
    const p = l.match(/^LAST\|P6262\|"(.*)"$/); if (p && b && !b.id) b.id = p[1]; } flush(); }
const esc = s => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
let hits = 0;
for (let k = 0; k < pairs.length; k += 12) { const chunk = pairs.slice(k, k + 12); // 12: percent-encoded Japanese pairs overflow the URL at 40 (HTTP 414)
  const r = await sparql(`SELECT ?i ?l ?d WHERE { VALUES (?l ?d) { ${chunk.map(p => `("${esc(p.l)}"@${p.lg} "${esc(p.d)}"@${p.lg})`).join(" ")} } ?i rdfs:label ?l ; schema:description ?d }`);
  for (const b of r) { const p = chunk.find(x => x.l === b.l && x.d === b.d); hits++; console.log(`${p.f.split(/[\\/]/).pop()} block ${p.n} (${p.id || ""}): ${p.lg} "${b.l}" / "${b.d}" held by ${b.i.split("/").pop()}`); } }
console.log(`pairs ${pairs.length} | held elsewhere ${hits}`);
// the block's fan wiki IDs (P6262) on an existing item: someone else made the character meanwhile (Bleach's Roka Paramia,
// created by another editor on 2026-12-09 while the CREATE waited for its episodes)
const ids = []; for (const f of files) { let n = 0; for (const l of fs.readFileSync(f, "utf8").split("\n")) { if (l === "CREATE") n++; const p = l.match(/^LAST\|P6262\|"(.*)"$/); if (p) ids.push({ f, n, v: p[1] }); } }
let had = 0;
for (let k = 0; k < ids.length; k += 40) { const chunk = ids.slice(k, k + 40);   // 40: long IDs (Dragon Ball episode titles) overflow a GET of 100
  for (const b of await sparql(`SELECT ?i ?v WHERE { VALUES ?v { ${chunk.map(x => `"${esc(x.v)}"`).join(" ")} } ?i wdt:P6262 ?v }`, { fresh: true })) {
    const x = chunk.find(y => y.v === b.v); had++; console.log(`${x.f.split(/[\\/]/).pop()} block ${x.n}: ${b.v} on ${b.i.split("/").pop()}`); } }
console.log(`fan wiki IDs ${ids.length} | on an item already ${had}`);
