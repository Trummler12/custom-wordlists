// Characters of a work on Wikidata without the fan wiki's article ID (P6262 "<wiki>:<title>"): the ID where the wiki has a
// character page under the item's en label or alias (usage: node fandom-id-sweep.mjs <wiki> <work QID> [<work QID> …])
// A page counts only if it is not a redirect to another title, sits in a category with "character" in its name, and no
// other item (with the ID or matched in this run) takes it.
// => backlog/<date>_<wiki>-character-wiki-ids-sweep.txt
import fs from "fs";
import { sparql } from "./wd.mjs";
const [wiki, ...works] = process.argv.slice(2), api = `https://${wiki}.fandom.com/api.php`, today = new Date().toISOString().slice(0, 10);
const H = { headers: { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" } };
const get = async u => { for (let i = 0; i < 5; i++) { try { const r = await fetch(u, H); if (r.ok) return await r.json(); } catch {} await new Promise(r => setTimeout(r, 2000 * (i + 1))); } throw new Error(u); };
const rows = await sparql(`SELECT DISTINCT ?c ?l WHERE { VALUES ?w { ${works.map(w => `wd:${w}`).join(" ")} } ?c wdt:P1441|wdt:P1080|wdt:P8345 ?w ;
  wdt:P31/wdt:P279* wd:Q95074 ; rdfs:label|skos:altLabel ?l FILTER(LANG(?l) IN ("en", "mul"))
  FILTER NOT EXISTS { ?c wdt:P6262 ?id FILTER(STRSTARTS(?id, "${wiki}:")) } }`, { fresh: true });
const taken = new Set((await sparql(`SELECT ?id WHERE { ?c wdt:P6262 ?id FILTER(STRSTARTS(?id, "${wiki}:")) }`, { fresh: true }))
  .map(b => b.id.slice(wiki.length + 1).replace(/_/g, " ")));
const byTitle = {}; for (const b of rows) (byTitle[b.l] ||= new Set()).add(b.c.split("/").pop());
const titles = Object.keys(byTitle).filter(t => !taken.has(t)), hit = {};
for (let i = 0; i < titles.length; i += 50) {
  // the 500 categories are shared by the 50 pages: follow clcontinue, or pages late in the batch come back without any
  const P = {}, norm = {}; let cont = "";
  do { const j = await get(`${api}?action=query&prop=categories|info&cllimit=500&titles=${encodeURIComponent(titles.slice(i, i + 50).join("|"))}&format=json${cont}`);
    for (const n of j.query.normalized || []) norm[n.to] = n.from;
    for (const p of Object.values(j.query.pages || {})) { const o = P[p.title] ||= { ...p, categories: [] }; o.categories.push(...(p.categories || [])); }
    cont = j.continue?.clcontinue ? `&clcontinue=${encodeURIComponent(j.continue.clcontinue)}` : ""; } while (cont);
  for (const p of Object.values(P)) {
    if ("missing" in p || "invalid" in p || p.ns !== 0 || "redirect" in p) continue;
    if (!p.categories.some(c => /character/i.test(c.title))) continue;
    hit[norm[p.title] || p.title] = p.title; } }
// one page, one item: an item matched by two labels to two pages, or a page matched by two items, is left out
const byItem = {}, byPage = {};
for (const [l, page] of Object.entries(hit)) for (const q of byTitle[l]) { (byItem[q] ||= new Set()).add(page); (byPage[page] ||= new Set()).add(q); }
const out = [], doubt = [];
for (const [q, pages] of Object.entries(byItem)) { const p = [...pages][0];
  if (pages.size === 1 && byPage[p].size === 1) out.push(`${q}|P6262|"${wiki}:${p.replace(/ /g, "_")}"`); else doubt.push(`${q}: ${[...pages].join(", ")}`); }
console.log(`${wiki}: ${rows.length} label rows without the ID, ${Object.keys(hit).length} character pages, ${out.length} IDs, ${doubt.length} doubtful`);
if (doubt.length) console.log("doubtful:", doubt.join("; "));
if (out.length) { const f = `../_data/QuickStatements/backlog/${today}_${wiki}-character-wiki-ids-sweep.txt`;
  fs.writeFileSync(f, [`Fan wiki article IDs (${wiki}.fandom.com) for characters whose page has their name`, ...out].join("\n") + "\n"); console.log("=>", f); }
