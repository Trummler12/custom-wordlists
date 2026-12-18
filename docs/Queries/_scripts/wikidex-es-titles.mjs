// Spanish titles of the Pokémon anime's episodes, from WikiDex (wikidex.net, the Spanish Pokémon wiki): its season lists
// ("Lista de episodios de la primera temporada", category "Listas de episodios por temporada") hold one {{ListaEP}} per episode
// with the Japanese title, the US title, the title in Spain (ES) and in Latin America (HA). Matched to Bulbapedia's episodes
// (episodes.json) by the Japanese title, else by the US title where that is unique. Out: es labels (Spain) with an es
// description, and a separate es-419 batch (Latin America) that waits until QuickStatements parses language codes with digits.
//   node wikidex-es-titles.mjs
import fs from "node:fs"; import { sparql } from "./wd.mjs";
const H = { "User-Agent": "wordlists-analysis/1.0 (research script)" }, sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async q => { for (let a = 0; a < 5; a++) { try { const r = await fetch(`https://www.wikidex.net/api.php?format=json&${q}`, { headers: H, signal: AbortSignal.timeout(60000) }); if (r.ok) { await sleep(1000); return await r.json(); } } catch {} await sleep(5000 * (a + 1)); } throw new Error("wikidex " + q); };
const lists = [];
for (let c = ""; ;) { const j = await api(`action=query&list=categorymembers&cmtitle=${encodeURIComponent("Categoría:Listas de episodios por temporada")}&cmlimit=500${c ? "&cmcontinue=" + c : ""}`);
  lists.push(...j.query.categorymembers.filter(m => m.ns === 0).map(m => m.title)); if (!j.continue) break; c = j.continue.cmcontinue; }
const rows = [];
for (let k = 0; k < lists.length; k += 20) { const j = await api(`action=query&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(lists.slice(k, k + 20).join("|"))}`);
  for (const p of Object.values(j.query.pages)) for (const m of (p.revisions?.[0]?.slots?.main?.["*"] || "").matchAll(/\{\{ListaEP\b([\s\S]*?)\n\}\}/g)) {
    const f = {}; for (const l of m[1].split("\n")) { const x = l.match(/^\|\s*([^=]+?)\s*=\s*(.*)$/); if (x) f[x[1]] = x[2].trim(); }
    rows.push({ num: f.num, ja: f.JA, en: f.EEUU, es: f.ES, ha: f.HA, list: p.title }); } }
const E = JSON.parse(fs.readFileSync(new URL("../_data/pokemon/episodes.json", import.meta.url), "utf8"));
const norm = s => (s || "").toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]/gu, "");
const byJa = {}, byEn = {}; for (const r of rows) { (byJa[norm(r.ja)] ||= []).push(r); (byEn[norm(r.en)] ||= []).push(r); }
// a WikiDex title: links reduced to their shown text, markup and notes out; "—", "No emitido" and the like are no title
const title = t => { const u = (t || "").replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/<ref[\s\S]*?(<\/ref>|\/>)/g, "").replace(/<br\s*\/?>[\s\S]*$/, "").replace(/<[^>]+>/g, "").replace(/'''?/g, "").replace(/\{\{[^}]*\}\}/g, "").trim();
  return !u || /^[-–—?]*$/.test(u) || /no emitid|censurad|sin emitir|no doblad/i.test(u) ? null : u; };
const es = {}, ha = {}; let amb = 0;
for (const e of Object.values(E)) {
  let hit = byJa[norm(e.ja)] || []; if (hit.length !== 1) { const h2 = (byEn[norm(e.en)] || []); hit = h2.length === 1 ? h2 : hit.length > 1 ? [] : []; }
  if (hit.length !== 1) { if ((byJa[norm(e.ja)] || []).length > 1) amb++; continue; }
  const a = title(hit[0].es), b = title(hit[0].ha); if (a) es[e.code] = a; if (b) ha[e.code] = b;
}
const have = {}; for (const b of await sparql(`SELECT ?i ?bp ?es ?ed ?ha ?hd WHERE { ?i wdt:P4845 ?bp ; wdt:P31/wdt:P279* wd:Q1983062 . OPTIONAL { ?i rdfs:label ?es FILTER(LANG(?es) = "es") } OPTIONAL { ?i schema:description ?ed FILTER(LANG(?ed) = "es") }
  OPTIONAL { ?i rdfs:label ?ha FILTER(LANG(?ha) = "es-419") } OPTIONAL { ?i schema:description ?hd FILTER(LANG(?hd) = "es-419") } }`, { fresh: true })) have[b.bp.replace(/^.*:/, "")] = { q: b.i.split("/").pop(), es: b.es, ed: b.ed, ha: b.ha, hd: b.hd };
const T = new Date().toLocaleDateString("sv-SE"), ref = "";
const overall = e => /^EP\d{3,4}$/.test(e.code) ? +e.code.slice(2) : /^EP\d+$/.test(e.alt) ? +e.alt.slice(2) : null;
const out = (lang, map, key, dkey, head) => { const L = [head]; let n = 0;
  for (const [c, t] of Object.entries(map)) { const h = have[c]; if (!h || h[key]) continue; const k = overall(E[c]);
    if (!h[dkey]) L.push(`${h.q}|D${lang}|"${k ? `episodio ${k} de Pokémon` : `episodio de Pokémon (${c})`}"`);
    L.push(`${h.q}|L${lang}|"${t.replace(/"/g, "'")}"`); n++; }
  return [L, n]; };
const [A, na] = out("es", es, "es", "ed", "Pokémon: the Spanish (Spain) titles of the anime's episodes, from WikiDex's season lists");
const [B, nb] = out("es-419", ha, "ha", "hd", "Pokémon: the Latin American Spanish titles of the anime's episodes, from WikiDex's season lists");
fs.writeFileSync(`../_data/QuickStatements/backlog/${T}_pokemon-episodes-es-labels.txt`, A.join("\n") + "\n");
fs.writeFileSync(`../_data/QuickStatements/backlog/${T}_pokemon-episodes-es-419-labels.txt`, B.join("\n") + "\n");
console.log("season lists", lists.length, "| rows", rows.length, "| es", Object.keys(es).length, "| es-419", Object.keys(ha).length, "of", Object.keys(E).length, "| ja ambiguous", amb, "| new es labels", na, "| new es-419 labels", nb, "| episodes on Wikidata", Object.keys(have).length);
