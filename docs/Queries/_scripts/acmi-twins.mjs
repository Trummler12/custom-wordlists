// Thin ACMI-only humans (P7003, no IMDb ID) against the namesake that has an IMDb ID: a merge candidate when a work ACMI credits
// to the thin item (title + year) is a work the namesake is credited on in Wikidata. No shared work => kept apart (namesakes).
//   node acmi-twins.mjs <pairs: thin | name | twin> <thin list> <out.md>
import "./ua.mjs";
import fs from "node:fs";
import { sparql } from "./wd.mjs";
const [pairsF, thinF, outF] = process.argv.slice(2), sleep = ms => new Promise(r => setTimeout(r, ms));
const thin = new Set(fs.readFileSync(thinF, "utf8").split(/\s+/).filter(Boolean));
const pairs = fs.readFileSync(pairsF, "utf8").trim().split("\n").map(l => l.split(" | ").map(s => s.trim())).filter(p => thin.has(p[0])).map(([t, n, w]) => [w, n, t]);
const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/^(the|a|an) /, "").replace(/[^a-z0-9]/g, "");
const q = x => x.split("/").pop(), out = ["# ACMI-only twins against their IMDb namesake", "", "| thin | twin | name | shared works | ACMI works |", "| --- | --- | --- | --- | --- |"];
let merge = 0, apart = 0, fail = 0;
// ACMI IDs of the thin items
const ids = {}; for (let i = 0; i < pairs.length; i += 200) for (const b of await sparql(`SELECT ?t ?id WHERE { VALUES ?t { ${pairs.slice(i, i + 200).map(p => "wd:" + p[2]).join(" ")} } ?t wdt:P7003 ?id }`)) ids[q(b.t)] = b.id;
for (const [twin, name, th] of pairs) {
  const id = ids[th]; if (!id) continue;
  let j; try { const r = await fetch(`https://api.acmi.net.au/${id}/`, { headers: { "User-Agent": "wordlists-analysis/1.0" } }); if (!r.ok) { fail++; continue; } j = await r.json(); } catch { fail++; continue; }
  await sleep(1000);
  const aw = (j.roles_in_work || []).map(w => { const m = w.title.match(/^(.*?)\s*\((\d{4})\)\s*$/); return m ? { t: norm(m[1]), y: +m[2], raw: w.title } : { t: norm(w.title), y: 0, raw: w.title }; });
  if (!aw.length) { apart++; continue; }
  const ww = await sparql(`SELECT DISTINCT ?l (YEAR(?d) AS ?y) WHERE { ?w ?p wd:${twin} . ?w rdfs:label ?l FILTER(LANG(?l) IN ("en","mul")) OPTIONAL { ?w wdt:P577 ?d } }`);
  const shared = aw.filter(a => ww.some(b => norm(b.l) === a.t && (!a.y || !b.y || Math.abs(+b.y - a.y) <= 1)));
  if (shared.length) { merge++; out.push(`| ${th} | ${twin} | ${name} | ${shared.map(s => s.raw).slice(0, 3).join("; ")} | ${aw.length} |`); } else apart++;
}
out.push("", `pairs ${pairs.length} | merge candidates ${merge} | no shared work ${apart} | API failures ${fail}`);
fs.writeFileSync(outF, out.join("\n") + "\n"); console.log(out.at(-1));
