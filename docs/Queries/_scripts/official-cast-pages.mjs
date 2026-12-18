// Official character pages ("name / CV：actor") => P725 (P407 Japanese) on the character items, sourced to the page.
// Character: an item present in one of the site's works (P1441) whose ja label or alias is the page's name. Actor: a human
// whose ja label or alias is the CV name. Several or no matches go to the report, never into the batch.
// Usage: node official-cast-pages.mjs <site> (crawls a site of one page per character; official-cast.mjs reads single cast pages)
import "./ua.mjs";
import fs from "fs";
import { execFileSync } from "child_process";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const UA = "wordlists-analysis/1.0", D = "+2026-12-15T00:00:00Z/11";
// curl: heroaca.com refuses Node's fetch
const get = async u => { for (let i = 0; i < 3; i++) { try { const t = execFileSync("curl", ["-s", "-f", "-A", UA, u], { encoding: "utf8", maxBuffer: 1 << 26 }); if (t) return t; } catch {} await sleep(3000); } return null; };
const lines = h => h.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<br\s*\/?>/g, "\n").replace(/<[^>]*>/g, "\n").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").split("\n").map(x => x.trim()).filter(Boolean);
const norm = s => (s || "").normalize("NFKC").replace(/[\s・=＝]/g, "");
const SITES = {
  // heroaca.com: group pages link one page per character; the name stands on the line before "CV：<actor>"
  mha: { works: ["Q18047903", "Q63686324"], name: "My Hero Academia",
    pages: async () => { const top = await get("https://heroaca.com/character/chara_group01/"); const gs = [...new Set((top || "").match(/\/character\/chara_group\d+(?=")/g))]; const u = new Set();
      for (const g of gs) { const h = await get("https://heroaca.com" + g + "/"); await sleep(800); for (const m of (h || "").match(new RegExp(`${g}/[\\w-]+(?=")`, "g")) || []) u.add("https://heroaca.com" + m + "/"); } return [...u]; },
    parse: h => { const L = lines(h), out = []; for (let i = 1; i < L.length; i++) { const m = L[i].match(/^CV[：:]\s*(.+)$/); if (m) out.push([L[i - 1], m[1]]); } return out.slice(0, 1); } },
};
const site = SITES[process.argv[2]]; if (!site) { console.log("sites:", Object.keys(SITES).join(", ")); process.exit(1); }
const sparql = async q => { for (let i = 0; i < 3; i++) { try { const r = await fetch("https://query.wikidata.org/sparql?format=json&query=" + encodeURIComponent(q)); if (r.ok) return (await r.json()).results.bindings; } catch {} await sleep(5000); } return []; };
const id = b => b.value.split("/").pop();
// characters of the works, by ja label and alias; their voice actors already stated
const chars = {}, has = {};
for (const b of await sparql(`SELECT ?c ?n ?v WHERE { VALUES ?w { ${site.works.map(w => "wd:" + w).join(" ")} } ?c wdt:P1441 ?w . { ?c rdfs:label ?n } UNION { ?c skos:altLabel ?n } FILTER(LANG(?n)="ja") OPTIONAL { ?c wdt:P725 ?v } }`)) {
  (chars[norm(b.n.value)] ||= new Set()).add(id(b.c)); if (b.v) (has[id(b.c)] ||= new Set()).add(id(b.v)); }
if (!Object.keys(chars).length) { console.log("no characters from WDQS (query failed?)"); process.exit(1); }
const pairs = [];
for (const u of await site.pages()) { const h = await get(u); await sleep(800); for (const [n, cv] of h ? site.parse(h) : []) pairs.push({ u, n, cv: cv.replace(/[（(].*$/, "").trim() }); }
// actors by ja label or alias, humans only
const names = [...new Set(pairs.flatMap(p => [p.cv, p.cv.replace(/\s+/g, "")]))], act = {};
for (let k = 0; k < names.length; k += 60) {
  for (const b of await sparql(`SELECT ?p ?n WHERE { VALUES ?n { ${names.slice(k, k + 60).map(n => JSON.stringify(n) + "@ja").join(" ")} } { ?p rdfs:label ?n } UNION { ?p skos:altLabel ?n } ?p wdt:P31 wd:Q5 }`))
    (act[norm(b.n.value)] ||= new Set()).add(id(b.p)); }
const out = [`${site.name}: Japanese voice actors of the characters from the official character pages`], rep = [`# ${site.name}: official character pages vs. Wikidata`, ""];
for (const p of pairs) {
  const c = chars[norm(p.n)], a = act[norm(p.cv)];
  if (!c || c.size !== 1) { rep.push(`- ${p.n} (CV ${p.cv}): ${c ? "several items " + [...c].join(", ") : "no character item"} ${p.u}`); continue; }
  if (!a || a.size !== 1) { rep.push(`- ${p.n} (CV ${p.cv}): ${a ? "several people " + [...a].join(", ") : "no item for the actor"} ${p.u}`); continue; }
  const cq = [...c][0], aq = [...a][0];
  if (has[cq] && !has[cq].has(aq)) rep.push(`- ${p.n} ${cq}: has P725 ${[...has[cq]].join(", ")}, page names ${p.cv} ${aq} (added beside)`);
  out.push(`${cq}|P725|${aq}|P407|Q5287|S854|"${p.u}"|S813|${D}`);
}
const day = new Date().toISOString().slice(0, 10);
fs.writeFileSync(`../_data/QuickStatements/backlog/${day}_${process.argv[2]}-voice-actors.txt`, out.join("\n") + "\n");
fs.mkdirSync("../_data/characters", { recursive: true }); fs.writeFileSync(`../_data/characters/${process.argv[2]}-official-cast.md`, rep.join("\n") + "\n");
console.log(`${site.name}: pages ${pairs.length} | lines ${out.length - 1} | report ${rep.length - 2}`);
