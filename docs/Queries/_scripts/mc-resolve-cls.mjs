// Replaces CLS:<key> placeholders (_data/minecraft/kind-classes.json) with the QID of that class: its qid, else the item whose en
// label is "Minecraft <en>" and whose description is "kind of block / item in Minecraft". The query service first; it lags a few
// minutes behind an import, so what it lacks is read from the API (Trummler12's new items since <since>; the API throttles soon,
// hence second). Replaces each batch in the backlog by its resolved copy, POSTn_ dropped; skips a batch with anything missing.
//   node mc-resolve-cls.mjs <since ISO> <backlog batch> […]
import "./ua.mjs"; import fs from "node:fs"; import path from "node:path"; import { sparql } from "./wd.mjs";
const [since, ...files] = process.argv.slice(2), sleep = ms => new Promise(r => setTimeout(r, ms));
const K = JSON.parse(fs.readFileSync(new URL("../_data/minecraft/kind-classes.json", import.meta.url), "utf8")).classes;
const byLabel = {}, add = (l, q) => (byLabel[l] ||= new Set()).add(q);
for (const b of await sparql(`SELECT ?i ?l WHERE { VALUES ?l { ${K.map(c => JSON.stringify("Minecraft " + c.en) + "@en").join(" ")} } ?i rdfs:label ?l ; schema:description ?d FILTER(LANG(?d) = "en" && REGEX(?d, "^kind of (block|item) in Minecraft$")) }`, { fresh: true })) add(b.l, b.i.split("/").pop());
const lacking = K.filter(c => !c.qid && !byLabel["Minecraft " + c.en]);
if (lacking.length) { const API = "https://www.wikidata.org/w/api.php?format=json&", ids = []; let cont = "";
  do { const j = await (await fetch(`${API}action=query&list=usercontribs&ucuser=Trummler12&ucshow=new&ucnamespace=0&uclimit=500&ucend=${since}&ucprop=title${cont}`)).json();
    ids.push(...j.query.usercontribs.map(c => c.title)); cont = j.continue ? `&uccontinue=${encodeURIComponent(j.continue.uccontinue)}` : ""; await sleep(1000); } while (cont);
  for (let k = 0; k < ids.length; k += 50) { const j = await (await fetch(`${API}action=wbgetentities&props=labels|descriptions&languages=en&ids=${ids.slice(k, k + 50).join("|")}`)).json();
    for (const e of Object.values(j.entities || {})) if (/^kind of (block|item) in Minecraft$/.test(e.descriptions?.en?.value || "")) add(e.labels?.en?.value, e.id);
    await sleep(1000); } }
const Q = {}; for (const c of K) { const set = byLabel["Minecraft " + c.en]; Q[c.key] = c.qid || (set?.size === 1 ? [...set][0] : null); }
console.log("classes found", Object.values(Q).filter(Boolean).length, "of", K.length);
fs.writeFileSync(new URL("../_data/minecraft/kind-classes-qids.json", import.meta.url), JSON.stringify(Q, null, 1));
for (const f of files) { const s = fs.readFileSync(f, "utf8"), miss = new Set(), out = s.replace(/CLS:([a-z_]+)/g, (m, k) => Q[k] || (miss.add(k), m));
  if (miss.size) { console.log(path.basename(f), "missing:", [...miss].join(" ")); continue; }
  // into the backlog, never the root: a resolved batch is released only after its own lint and duplicate check (Trummler, 2026-12-01)
  const dest = path.join(path.dirname(f), path.basename(f).replace(/_POST\d+_/, "_")); fs.writeFileSync(dest, out); fs.unlinkSync(f); console.log("resolved =>", path.basename(dest)); }
