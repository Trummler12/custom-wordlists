// Did the MERGE lines of the imported batches leave redirects? A source item whose description differs from the target's keeps
// it, and an item that is not empty gets no redirect (18 of 18 on 2026-12-18). Writes the follow-up: descriptions emptied, MERGE again.
//   node merge-check.mjs [<batch> …]   (default: every batch in imported/) => backlog/<today>_merge-redirects.txt
import "./ua.mjs"; import fs from "node:fs";
const D = "../_data/QuickStatements/", files = process.argv.length > 2 ? process.argv.slice(2) : fs.readdirSync(D + "imported").filter(f => f.endsWith(".txt")).map(f => D + "imported/" + f);
const M = {}; for (const f of files) for (const m of fs.readFileSync(f, "utf8").matchAll(/^MERGE\|(Q\d+)\|(Q\d+)/gm)) { const [a, b] = [m[1], m[2]].sort((x, y) => +y.slice(1) - +x.slice(1)); M[a] = b; }   // QuickStatements merges into the older item
const ids = Object.keys(M), out = ["Merged duplicate items: leftover descriptions removed so that the items become redirects"], open = []; let red = 0;
for (let k = 0; k < ids.length; k += 50) { const j = await (await fetch(`https://www.wikidata.org/w/api.php?action=wbgetentities&format=json&redirects=no&ids=${ids.slice(k, k + 50).join("|")}`)).json(), r = await (await fetch(`https://www.wikidata.org/w/api.php?action=query&format=json&redirects=1&titles=${ids.slice(k, k + 50).join("|")}`)).json();
  const R = new Set((r.query.redirects || []).map(x => x.from));
  for (const q of ids.slice(k, k + 50)) { if (R.has(q)) { red++; continue; } const e = j.entities[q]; if (!e || e.missing !== undefined) continue;
    const rest = Object.keys(e.claims || {}).length + Object.keys(e.sitelinks || {}).length + Object.keys(e.labels || {}).length;
    if (rest) { open.push(`${q} => ${M[q]}: still has ${Object.keys(e.claims).length} properties, ${Object.keys(e.labels).length} labels`); continue; }
    for (const l of Object.keys(e.descriptions)) out.push(`${q}|D${l}|""`); out.push(`MERGE|${q}|${M[q]}`); } }
console.log(`merges ${ids.length} | redirects ${red} | to finish ${out.filter(l => l.startsWith("MERGE")).length} | not merged ${open.length}\n${open.join("\n")}`);
if (out.length > 1) fs.writeFileSync(`${D}backlog/${new Date().toLocaleDateString("sv-SE")}_merge-redirects.txt`, out.join("\n") + "\n");
