// German titles of the Pokémon anime's episodes, from the German PokéWiki (pokewiki.de): its season lists ("Episodenliste der
// 10. Staffel", transcluded in "Anime-Episodenliste") hold one row per episode: Japanese title, romanisation, Japanese airing,
// English title, US airing, German title, German airing. Matched to Bulbapedia's episodes (episodes.json) by the Japanese date
// and the English title (or the Japanese one). Out: de labels for the episodes, as a POST batch with ID:P4845 placeholders
// (resolve-id.mjs once the episodes are in; existing episodes by their QID).
//   node pokewiki-de-titles.mjs <n (the POST index)>
import fs from "node:fs"; import { sparql } from "./wd.mjs";
const N = process.argv[2]; if (!/^\d$/.test(N || "")) throw new Error("POST index?");
const H = { "User-Agent": "wordlists-analysis/1.0 (research script)" }, sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async q => { for (let a = 0; a < 5; a++) { try { const t = await (await fetch(`https://www.pokewiki.de/api.php?format=json&${q}`, { headers: H, signal: AbortSignal.timeout(60000) })).text(); if (t.startsWith("{")) { await sleep(800); return JSON.parse(t); } } catch { } await sleep(8000 * (a + 1)); } throw new Error("pokewiki refused"); };
const page = async t => Object.values((await api(`action=query&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(t)}`)).query.pages)[0].revisions?.[0]?.slots?.main?.["*"] || "";
const index = await page("Anime-Episodenliste"), lists = [...index.matchAll(/\{\{:([^}]+)\}\}/g)].map(m => m[1].trim());
const rows = [];
for (let k = 0; k < lists.length; k += 20) { const j = await api(`action=query&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(lists.slice(k, k + 20).join("|"))}`);
  for (const p of Object.values(j.query.pages)) for (const m of (p.revisions?.[0]?.slots?.main?.["*"] || "").replace(/\{\{!\}\}/g, "¦").matchAll(/\{\{Episodenliste\/Zeile\|([^}]*)\}\}/g)) {
    // {{!}} is a pipe inside a link: [[Butch und Cassidy (Episode){{!}}Butch und Cassidy]]
    const f = m[1].replace(/\{\{!\}\}/g, "¦").split("|").map(s => s.trim()), d = (f[2] || "").match(/(\d\d)\.(\d\d)\.(\d{4})/);
    rows.push({ ja: f[0], jp: d && `${d[3]}-${d[2]}-${d[1]}`, en: f[3], de: f[5], list: p.title }); } }
const E = JSON.parse(fs.readFileSync(new URL("../_data/pokemon/episodes.json", import.meta.url), "utf8"));
const norm = s => (s || "").toLowerCase().normalize("NFKC").replace(/[^\p{L}\p{N}]/gu, "");
const byDate = {}; for (const r of rows) if (r.jp) (byDate[r.jp] ||= []).push(r);
const de = {}; let amb = 0;
for (const e of Object.values(E)) { const c = byDate[e.jp] || []; let hit = c.length === 1 ? c : c.filter(r => norm(r.en) === norm(e.en) || norm(r.ja) === norm(e.ja));
  if (hit.length !== 1) { if (c.length) amb++; continue; } const t = hit[0].de?.replace(/\[\[(?:[^|¦\]]*[|¦])?([^\]]*)\]\]/g, "$1").replace(/'''?/g, "").trim();
  // "Butch und Cassidy (Episode)¦Butch und Cassidy": the shown part; two titles ("… /<br />…"): the first
  const u = t && t.split("¦").pop().split(/\s*\/\s*<br\s*\/?>/)[0].replace(/<[^>]+>/g, "").trim();
  if (u && !/^[-–?]*$/.test(u)) de[e.code] = u; }
// existing episodes and their de labels
const have = {}; for (const b of await sparql(`SELECT ?i ?bp ?de ?dd WHERE { ?i wdt:P179 wd:Q846649 ; wdt:P4845 ?bp . OPTIONAL { ?i rdfs:label ?de FILTER(LANG(?de) = "de") } OPTIONAL { ?i schema:description ?dd FILTER(LANG(?dd) = "de") } }`, { fresh: true })) have[b.bp] = { q: b.i.split("/").pop(), de: b.de, dd: b.dd };
const T = new Date().toLocaleDateString("sv-SE"), L = ["Pokémon: the German titles of the anime's episodes, from the PokéWiki's season lists"];
for (const c of Object.keys(de)) if (/^\(nicht ausgestrahlt\)$/.test(de[c])) delete de[c];   // "not aired" is no title
// every de label with a de description (Trummler, 2026-12-04), numbered so that no two episodes of one title clash ("Gefahr im
// Verzug!"); not over a description someone else wrote
const overall = e => /^EP\d{3,4}$/.test(e.code) ? +e.code.slice(2) : /^EP\d+$/.test(e.alt) ? +e.alt.slice(2) : null;
for (const [c, t] of Object.entries(de)) { const h = have[c]; if (h?.de) continue; const s = h ? h.q : `ID:P4845:${c}`, n = overall(E[c]);
  if (!h?.dd || /^Folge von Pokémon/.test(h.dd)) L.push(`${s}|Dde|"${n ? `Folge ${n} von Pokémon` : `Folge von Pokémon (${c})`}"`);
  L.push(`${s}|Lde|"${t}"`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_POST${N}_pokemon-episodes-de-labels.txt`, import.meta.url), L.join("\n") + "\n");
console.log("season lists", lists.length, "| rows", rows.length, "| episodes with a de title", Object.keys(de).length, "of", Object.keys(E).length, "| date ambiguous", amb, "| lines", L.length - 1);
