// Dragon Ball: the debut chapter of its places. The Dragon Ball Wiki's location box has no debut field, but every chapter page
// lists its locations and marks the new ones: "**[[Capsule Corporation]] {{D}}" under "===Locations===". Read over all pages in
// *Dragon Ball manga chapters* (the original numbering, 1 to 519, from the page's `chapter` field), the earliest marked chapter
// is the place's debut. Items: by the wiki ID (P6262 dragonball:…), else by English label among the items tied to Dragon Ball;
// P4584 sourced to the manga chapter (P248, P792), the ID added where it was found by label.
//   node dragonball-place-debuts.mjs
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const MANGA = "Q15051307", T = new Date().toLocaleDateString("sv-SE"), sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async q => { for (let a = 0; ; a++) { try { return await fetch(`https://dragonball.fandom.com/api.php?format=json&${q}`, { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" }, signal: AbortSignal.timeout(60000) }).then(r => r.json()); } catch (e) { if (a >= 5) throw e; await sleep(5000 * (a + 1)); } } };
const chapters = []; let cont = "";
do { const j = await api(`action=query&list=categorymembers&cmtitle=${encodeURIComponent("Category:Dragon Ball manga chapters")}&cmnamespace=0&cmlimit=500${cont}`);
  chapters.push(...j.query.categorymembers.map(m => m.title)); cont = j.continue ? "&cmcontinue=" + encodeURIComponent(j.continue.cmcontinue) : ""; } while (cont);
const first = {};   // place page => { n, title }
for (let k = 0; k < chapters.length; k += 50) {
  const j = await api(`action=query&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(chapters.slice(k, k + 50).join("|"))}`);
  for (const p of Object.values(j.query.pages)) { const w = p.revisions?.[0]?.slots?.main?.["*"] || "", n = +((w.match(/\|\s*chapter\s*=\s*(\d+)/) || [])[1] || 0); if (!n) continue;
    const sec = (w.split(/==+\s*Locations\s*==+/i)[1] || "").split(/\n==/)[0];
    for (const m of sec.matchAll(/\[\[([^\]|#]+)(?:\|[^\]]*)?\]\]\s*\{\{D\}\}/g)) { const t = m[1].trim(); if (!first[t] || n < first[t].n) first[t] = { n, chapter: p.title }; } }
  await sleep(300); }
// redirects: the place's own page title
const titles = Object.keys(first), canon = {};
for (let k = 0; k < titles.length; k += 50) { const j = await api(`action=query&redirects=1&titles=${encodeURIComponent(titles.slice(k, k + 50).join("|"))}`);
  const red = Object.fromEntries([...(j.query.normalized || []), ...(j.query.redirects || [])].map(r => [r.from, r.to]));
  for (const t of titles.slice(k, k + 50)) { let f = t; while (red[f]) f = red[f]; canon[t] = f; } await sleep(300); }
const deb = {}; for (const [t, o] of Object.entries(first)) { const c = canon[t]; if (!deb[c] || o.n < deb[c].n) deb[c] = o; }
// items: by wiki ID, else by English label among items tied to Dragon Ball (the manga, the universe Q3551230, the franchise Q2020)
const byId = Object.fromEntries((await sparql(`SELECT ?i ?fw WHERE { ?i wdt:P6262 ?fw FILTER(STRSTARTS(?fw, "dragonball:")) }`, { fresh: true })).map(b => [decodeURIComponent(b.fw.slice(11)).replace(/_/g, " "), b.i.split("/").pop()]));
// (a run of items described only as "Dragon Ball fictive place" carries none of these: the description counts too, by label or
// alias; a language or an episode of the same name is no place)
const V = Object.keys(deb);
const tied = await sparql(`SELECT DISTINCT ?i ?l WHERE { VALUES ?l { ${V.map(t => JSON.stringify(t) + "@en").join(" ")} } ?i rdfs:label|skos:altLabel ?l .
  OPTIONAL { ?i wdt:P1080 ?u0 FILTER(?u0 = wd:Q3551230) } OPTIONAL { ?i schema:description ?d FILTER(LANG(?d) = "en") }
  FILTER(BOUND(?u0) || EXISTS { ?i wdt:P1441 wd:${MANGA} } || EXISTS { ?i wdt:P8345 wd:Q2020 } || CONTAINS(LCASE(COALESCE(?d, "")), "dragon ball"))
  FILTER(!REGEX(COALESCE(?d, ""), "language|episode", "i")) }`, { fresh: true });
const byLabel = {}; for (const b of tied) (byLabel[b.l] ||= new Set()).add(b.i.split("/").pop());
const has = new Set((await sparql(`SELECT DISTINCT ?i WHERE { ?i wdt:P4584 [] ; wdt:P6262 ?fw FILTER(STRSTARTS(?fw, "dragonball:")) }`, { fresh: true })).map(b => b.i.split("/").pop()));
const L = ["Dragon Ball: the first appearance of its places, each sourced to the manga chapter that introduces them"], noItem = [], seen = new Set();
for (const [t, o] of Object.entries(deb).sort((a, b) => a[1].n - b[1].n)) {
  const q = byId[t] || (byLabel[t]?.size === 1 ? [...byLabel[t]][0] : null); if (!q) { noItem.push(`${t} (${o.n})`); continue; }
  if (has.has(q) || seen.has(q)) continue; seen.add(q);
  L.push(`${q}|P4584|${MANGA}|S248|${MANGA}|S792|"${o.n}"`); if (!byId[t]) L.push(`${q}|P6262|"dragonball:${t.replace(/ /g, "_")}"`);
  o.q = q; }
const univ = new Set((await sparql(`SELECT ?i WHERE { VALUES ?i { ${[...seen].map(q => "wd:" + q).join(" ")} } ?i wdt:P1080 wd:Q3551230 }`, { fresh: true })).map(b => b.i.split("/").pop()));
for (const o of Object.values(deb)) if (o.q && !univ.has(o.q)) L.push(`${o.q}|P1080|Q3551230|S248|${MANGA}|S792|"${o.n}"`);
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_db-place-debuts.txt`, import.meta.url), L.join("\n") + "\n");
fs.writeFileSync(new URL("../_data/dragonball/place-debuts.json", import.meta.url), JSON.stringify(deb, null, 1));
console.log("chapters", chapters.length, "| places marked", Object.keys(deb).length, "| P4584", L.filter(l => l.includes("P4584")).length, "| without an item", noItem.length, ":", noItem.slice(0, 40).join("; "));
