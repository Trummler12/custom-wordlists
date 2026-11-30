// Super Mario: the Super Mario Wiki's "List of characters by first appearance" (each section a work, under it the characters
// that debut in it) against Wikidata: character and work matched by the wiki page (P8256 Super Mario Wiki ID, after the wiki's
// redirects), then what lacks first appearance (P4584). Writes _data/mario/first.json and a P4584 batch into backlog/: the
// debut work as value, sourced to the list page and the work itself (P248).
//   node mario-first.mjs [enemies|playable]   (playable: only for mario-create.mjs; its P4584 batch is wrong, the list gives the first *playable* game)   (enemies: the enemy list, for the species and enemy types the character list must skip)
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const UA = { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } }, sleep = ms => new Promise(r => setTimeout(r, ms));
// retried: a mobile connection drops now and then
const api = async q => { for (let a = 0; ; a++) { try { return await fetch(`https://www.mariowiki.com/api.php?format=json&${q}`, { ...UA, signal: AbortSignal.timeout(60000) }).then(r => r.json()); } catch (e) { if (a >= 5) throw e; await sleep(5000 * (a + 1)); } } };
const T = new Date().toLocaleDateString("sv-SE"), ENEMY = process.argv[2] === "enemies", PLAY = process.argv[2] === "playable", LIST = ENEMY ? "List_of_enemies_by_first_appearance" : PLAY ? "List_of_playable_characters_by_first_appearance" : "List_of_characters_by_first_appearance", TAG = ENEMY ? "-enemies" : PLAY ? "-playable" : "";
const w = Object.values((await api(`action=query&prop=revisions&rvprop=content&rvslots=main&titles=${LIST}`)).query.pages)[0].revisions[0].slots.main["*"];
// sections: ==''[[Donkey Kong (game)|Donkey Kong]]''== then *[[Mario]] lines
const rows = []; let work = null;
for (const l of w.split("\n")) { const h = l.match(/^==+\s*(.*?)\s*==+\s*$/); if (h) { work = (h[1].match(/\[\[([^\]|]+)/) || [])[1]?.trim() || null; continue; }
  const c = l.match(/^\*+\s*\[\[([^\]|#]+)/); if (c && work) rows.push({ work, page: c[1].trim() }); }
// the wiki's redirects, so that a link to "Maxwell and Boris" and the item's P8256 meet on one title
const titles = [...new Set(rows.flatMap(r => [r.work, r.page]))], canon = {};
for (let k = 0; k < titles.length; k += 50) { const j = await api(`action=query&redirects=1&titles=${encodeURIComponent(titles.slice(k, k + 50).join("|"))}`);
  for (const t of titles.slice(k, k + 50)) canon[t] = t; for (const n of j.query.normalized || []) canon[n.from] = n.to; for (const r of j.query.redirects || []) for (const [f, v] of Object.entries(canon)) if (v === r.from) canon[f] = r.to; await sleep(300); }
const key = t => (canon[t] || t).replace(/ /g, "_");
const Q = {}; for (const b of await sparql(`SELECT ?i ?v WHERE { ?i wdt:P8256 ?v }`, { fresh: true })) { const a = (Q[b.v.replace(/ /g, "_")] ||= []), q = b.i.split("/").pop(); if (!a.includes(q)) a.push(q); }
// no P8256 yet: a work by its en label among works (video games, films, series, comics), a character by its en label among the
// items of the Mario universe or franchise; such a match also gets the P8256 it lacks
const strip = t => t.replace(/\s*\([^)]*\)$/, "");
const byLabel = async (cls, extra) => { const m = {}; for (const b of await sparql(`SELECT ?i ?l WHERE { ${cls} ?i rdfs:label ?l FILTER(LANG(?l)="en") FILTER NOT EXISTS { ?i wdt:P8256 [] } ${extra} }`, { fresh: true })) (m[b.l] ||= new Set()).add(b.i.split("/").pop()); return m; };
// works: only the titles the list needs, by VALUES (a query over all games times out), kept if a game, film, series or comic
const WL = {}, wanted = [...new Set(rows.map(r => r.work).filter(t => !Q[key(t)]).flatMap(t => [strip(canon[t] || t), canon[t] || t]))];
for (let k = 0; k < wanted.length; k += 40) for (const b of await sparql(`SELECT ?i ?l WHERE { VALUES ?l { ${wanted.slice(k, k + 40).map(t => JSON.stringify(t) + "@en").join(" ")} } ?i rdfs:label ?l . VALUES ?c { wd:Q7889 wd:Q11424 wd:Q5398426 wd:Q21198342 wd:Q581714 wd:Q1004 wd:Q63952888 wd:Q14406742 wd:Q747381 wd:Q21191270 } ?i wdt:P31 ?c . FILTER NOT EXISTS { ?i wdt:P8256 [] } }`, { fresh: true })) (WL[b.l] ||= new Set()).add(b.i.split("/").pop());
// the Mario universe and franchises (Q4803535 is the franchise; Q12379 is Mario himself)
const NATIVE = "{ ?i wdt:P1080 wd:Q20203549 } UNION { VALUES ?f { wd:Q4803535 wd:Q8065610 wd:Q1897415 } ?i wdt:P8345 ?f }";
const CL = await byLabel(NATIVE, "");
const addId = [];
// a work may drop its bracket ("Wario's Woods (Nintendo Entertainment System)"), a character not: "Chain Chomp (Paper Mario)" is
// one named Chain Chomp, and stripped it would hand the species that game as its debut
for (const r of rows) for (const [t, M, cut] of [[r.work, WL, true], [r.page, CL, false]]) { const k = key(t); if (Q[k]) continue; const s = (cut && M[strip(canon[t] || t)]) || M[canon[t] || t];
  if (s && s.size === 1) { Q[k] = [...s]; addId.push(`${[...s][0]}|P8256|${JSON.stringify((canon[t] || t).replace(/ /g, "_"))}`); } }
const matched = [...new Set(rows.map(r => Q[key(r.page)]).filter(c => c && c.length === 1).map(c => c[0]))], has = new Set();
for (let k = 0; k < matched.length; k += 200) for (const b of await sparql(`SELECT DISTINCT ?i WHERE { VALUES ?i { ${matched.slice(k, k + 200).map(q => "wd:" + q).join(" ")} } ?i wdt:P4584 [] }`, { fresh: true })) has.add(b.i.split("/").pop());
const out = rows.map(r => { const c = Q[key(r.page)] || [], wq = Q[key(r.work)] || []; return { ...r, char: c.length === 1 ? c[0] : null, workQ: wq.length === 1 ? wq[0] : null, amb: c.length > 1 || wq.length > 1, hasFirst: c.length === 1 && has.has(c[0]) }; });
fs.mkdirSync(new URL("../_data/mario/", import.meta.url), { recursive: true });
fs.writeFileSync(new URL(`../_data/mario/first${TAG}.json`, import.meta.url), JSON.stringify(out, null, 1));
const L = [ENEMY ? "Super Mario: the work each enemy species first appears in, as the Super Mario Wiki's list of enemies by first appearance gives it" : "Super Mario: the work each character first appears in, as the Super Mario Wiki's list by first appearance gives it"], seen = new Set();
// the list gives the first appearance within the Mario series: right for Mario's own characters, wrong for guests (Animal
// Crossing's Villager, Splatoon's Inklings, Final Fantasy's Cactuar) and for real people (Elvis in the Super Show), so only the
// characters of the Mario universe or franchises, no humans
// and only individuals and groups: the list counts a character's first appearance *as a character* (Wiggler speaks first in
// Super Mario 64, Boo in Deluxe), while a species or enemy type (Wiggler the enemy, since Super Mario World) debuted earlier
const native = new Set((await sparql(`SELECT DISTINCT ?i WHERE { ${NATIVE} FILTER NOT EXISTS { ?i wdt:P31 wd:Q5 }
  ${ENEMY ? "FILTER EXISTS" : "FILTER NOT EXISTS"} { VALUES ?sp { wd:Q21192438 wd:Q15702752 wd:Q33095807 wd:Q15831596 } ?i wdt:P31/wdt:P279* ?sp } }`, { fresh: true })).map(b => b.i.split("/").pop()));
for (const o of out) if (o.char && o.workQ && !o.hasFirst && native.has(o.char) && !seen.has(o.char)) { seen.add(o.char);
  L.push(`${o.char}|P4584|${o.workQ}|S854|"https://www.mariowiki.com/${LIST}"|S813|+${T}T00:00:00Z/11`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_mario-first-appearance${TAG}.txt`, import.meta.url), L.join("\n") + "\n");
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_mario-wiki-ids${TAG}.txt`, import.meta.url), ["Super Mario: the Super Mario Wiki ID on characters and works that lacked it", ...new Set(addId)].join("\n") + "\n");
console.log("P8256 added by label:", new Set(addId).size);
const n = f => out.filter(f).length, works = new Set(out.map(o => o.work));
console.log("rows", out.length, "| works", works.size, "with an item", [...works].filter(t => (Q[key(t)] || []).length === 1).length,
  "| characters with an item", n(o => o.char), "of them with P4584", n(o => o.hasFirst), "| ambiguous", n(o => o.amb), "| P4584 lines", L.length - 1);
console.log("works without an item (most characters first):", Object.entries(out.filter(o => !o.workQ).reduce((a, o) => (a[o.work] = (a[o.work] || 0) + 1, a), {})).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([w, c]) => `${w} (${c})`).join("; "));
