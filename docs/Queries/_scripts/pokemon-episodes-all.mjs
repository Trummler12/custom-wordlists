// Every Pokémon anime episode on Wikidata (anime/Pokemon.md, Episodes: the build plan), from Bulbapedia (episodes.json,
// seasons.json). An episode exists when an item carries its Bulbapedia code (P4845), or its English title with the same first
// Japanese airing (the 25 created on 2026-12-03 from the Pokémon Wiki, five of them with a wrong code until the fix is in).
//   PRE  (<date>_pokemon-episodes-create-<k>_PRE<n>.txt, split below 9,500 lines): the missing episodes, on the model of EP001
//        (Q7208759): P31 anime television series episode, P179 the anime with P1545 the overall number (EP codes: the code's,
//        later ones: Bulbapedia's altepcode, EP1332 => 1332), P4908 the season with P1545 the place in it (where the season's
//        item exists), P577 the first Japanese airing (P291 Japan), P495, P364, P8345, P4845; labels en / ja.
//   POST (<date>_POST<n>_pokemon-episodes-links.txt): P155 / P156 by the prev / next codes, and P4908 for the seasons created in
//        the season batch (DESC: placeholders), all as ID:P4845:<code> placeholders (resolve-id.mjs after the imports); and the
//        overall number for existing episodes whose P1545 differs from Bulbapedia's (the Pokémon Wiki counts apart).
//   node pokemon-episodes-all.mjs <n (the PRE/POST index)>
import fs from "node:fs"; import { sparql } from "./wd.mjs"; import { seriesJa, jaEpisode } from "./episode-desc.mjs";
const N = process.argv[2]; if (!/^\d$/.test(N || "")) throw new Error("PRE/POST index?");
const EPC = "Q102364578", ANIME = "Q846649", SEASON = "Q100269041", JAPAN = "Q17", JA = "Q5287", FR = "Q864";
const SJ = (await seriesJa([ANIME]))[ANIME];
const J = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), "utf8"));
const E = J("../_data/pokemon/episodes.json"), S = J("../_data/pokemon/seasons.json");
const overall = e => /^EP\d{3,4}$/.test(e.code) ? +e.code.slice(2) : /^EP\d+$/.test(e.alt) ? +e.alt.slice(2) : null;
const norm = s => (s || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g, "");
// the episodes Wikidata has: their Bulbapedia code, English label, first date, overall number
const have = await sparql(`SELECT ?i ?bp ?l ?d ?n WHERE { ?i wdt:P179 wd:${ANIME} ; wdt:P31 wd:${EPC} . OPTIONAL { ?i wdt:P4845 ?bp } OPTIONAL { ?i rdfs:label ?l FILTER(LANG(?l) = "en") }
  OPTIONAL { ?i wdt:P577 ?d } OPTIONAL { ?i p:P179 [ ps:P179 wd:${ANIME} ; pq:P1545 ?n ] } }`, { fresh: true });
const byTitleDate = {}, byCode = {}, nOf = {};
for (const b of have) { const q = b.i.split("/").pop(); if (b.bp) byCode[b.bp] = q; if (b.l && b.d) byTitleDate[norm(b.l) + "|" + b.d.slice(0, 10)] = q; if (b.n) nOf[q] = b.n; }
// the season items: linked to the anime with a number, or (not linked yet, the season batch's POST does that) by label
const seasonQ = Object.fromEntries((await sparql(`SELECT ?s ?n WHERE { ?s wdt:P31 wd:${SEASON} ; p:P179 [ ps:P179 wd:${ANIME} ; pq:P1545 ?n ] }`, { fresh: true })).map(b => [+b.n, b.s.split("/").pop()]));
{ const byL = {}; for (const b of await sparql(`SELECT ?l ?s WHERE { VALUES ?l { ${S.map(s => JSON.stringify(s.name) + "@en").join(" ")} } ?s rdfs:label ?l ; wdt:P31 wd:${SEASON} }`, { fresh: true })) (byL[b.l] ||= []).push(b.s.split("/").pop());
  for (const s of S) if (!seasonQ[s.number] && byL[s.name]?.length === 1) seasonQ[s.number] = byL[s.name][0]; }
const T = new Date().toLocaleDateString("sv-SE"), url = c => `"https://bulbapedia.bulbagarden.net/wiki/${c}"`, ref = c => `|S854|${url(c)}|S813|+${T}T00:00:00Z/11`;
const item = {}, made = [], blocks = [];
for (const e of Object.values(E)) { const q = byTitleDate[norm(e.en) + "|" + e.jp] || byCode[e.code]; if (q) { item[e.code] = q; continue; }
  if (!e.en || !e.jp) continue;
  const n = overall(e), r = ref(e.code), b = ["CREATE", `LAST|Len|"${e.en}"`, `LAST|Den|"episode of the Pokémon anime series"`, `LAST|Dde|"Folge von Pokémon"`];
  if (e.ja) b.push(`LAST|Lja|"${e.ja}"`, `LAST|Dja|"${jaEpisode(SJ, n)}"`);
  b.push(`LAST|P31|${EPC}${r}`, `LAST|P179|${ANIME}` + (n ? `|P1545|"${n}"` : "") + r);
  if (e.season && seasonQ[e.season]) b.push(`LAST|P4908|${seasonQ[e.season]}` + (e.inSeason ? `|P1545|"${e.inSeason}"` : "") + r);
  b.push(`LAST|P577|+${e.jp}T00:00:00Z/11|P291|${JAPAN}${r}`, `LAST|P495|${JAPAN}`, `LAST|P364|${JA}`, `LAST|P8345|${FR}`, `LAST|P4845|"${e.code}"`);
  blocks.push(b); made.push(e.code); }
// PRE files below 9,500 lines
const head = k => `Pokémon: every anime episode, from Bulbapedia (part ${k})`; const files = [[]]; for (const b of blocks) { if (files.at(-1).length + b.length > 9400) files.push([]); files.at(-1).push(...b); }
files.forEach((f, i) => fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_pokemon-episodes-create-${i + 1}_PRE${N}.txt`, import.meta.url), [head(i + 1), ...f].join("\n") + "\n"));
// POST: the chain, the new seasons, and the overall numbers that differ
const P = ["Pokémon: the anime episodes in order and in their seasons"], ref2 = id => (item[id] || `ID:P4845:${id}`);
for (const e of Object.values(E)) { const me = ref2(e.code), r = ref(e.code); if (!item[e.code] && !made.includes(e.code)) continue;
  if (e.prev && E[e.prev] && (item[e.prev] || made.includes(e.prev))) P.push(`${me}|P155|${ref2(e.prev)}${r}`);
  if (e.next && E[e.next] && (item[e.next] || made.includes(e.next))) P.push(`${me}|P156|${ref2(e.next)}${r}`);
  if (made.includes(e.code) && e.season && !seasonQ[e.season]) P.push(`${me}|P4908|DESC:season ${e.season} of the Pokémon anime` + (e.inSeason ? `|P1545|"${e.inSeason}"` : "") + r);
  const n = overall(e); if (item[e.code] && n && nOf[item[e.code]] && nOf[item[e.code]] !== String(n)) P.push(`-${item[e.code]}|P179|${ANIME}`, `${item[e.code]}|P179|${ANIME}|P1545|"${n}"${r}`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_POST${N}_pokemon-episodes-links.txt`, import.meta.url), P.join("\n") + "\n");
console.log("episodes", Object.keys(E).length, "| on Wikidata", Object.keys(item).length, "| CREATE", made.length, "in", files.length, "files | POST lines", P.length - 1, "| without title or date", Object.values(E).filter(e => !item[e.code] && (!e.en || !e.jp)).map(e => e.code).join(" "));
