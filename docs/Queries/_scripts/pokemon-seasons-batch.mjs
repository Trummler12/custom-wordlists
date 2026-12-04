// The Pokémon anime's 29 (dub) seasons on Wikidata (anime/Pokemon.md, Episodes: the build plan): the existing season items get
// what they lack (P179 the anime with P1545 the number and P155 / P156 the neighbours), the missing ones are created on the model
// of season 1 (Q3008252): P31 anime television series season, P179 the anime and the Japanese series (Pokémon the Series:
// Diamond and Pearl …), P580 / P582 the first Japanese airings of its first and last episode, P1113 its number of episodes, P495
// Japan, P364 Japanese, P8345 the franchise. Source: the season's Bulbapedia page (seasons.json, episodes.json).
// New seasons are named by their unique description (DESC:season <n> of the Pokémon anime, resolve-id.mjs), so the batch is one CREATE file
// plus a POST file for the links that need the new QIDs.
//   node pokemon-seasons-batch.mjs <n (the PRE/POST index)>
import fs from "node:fs"; import { sparql } from "./wd.mjs";
const N = process.argv[2]; if (!/^\d$/.test(N || "")) throw new Error("PRE/POST index?");
const SEASON = "Q100269041", ANIME = "Q846649", JAPAN = "Q17", JA = "Q5287", FR = "Q864";   // Q3008252's statements, 2026-12-03
const J = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), "utf8"));
const S = J("../_data/pokemon/seasons.json"), E = J("../_data/pokemon/episodes.json");
// the season items there are: linked to the anime with a number, or found by label among items of the season class
const linked = Object.fromEntries((await sparql(`SELECT ?s ?n WHERE { ?s wdt:P31 wd:${SEASON} ; p:P179 ?st . ?st ps:P179 wd:${ANIME} ; pq:P1545 ?n }`, { fresh: true })).map(b => [+b.n, b.s.split("/").pop()]));
const byLabel = {}; for (const b of await sparql(`SELECT ?l ?s WHERE { VALUES ?l { ${S.map(s => JSON.stringify(s.name) + "@en").join(" ")} } ?s rdfs:label ?l ; wdt:P31 wd:${SEASON} }`, { fresh: true })) (byLabel[b.l] ||= []).push(b.s.split("/").pop());
// the Japanese series each season belongs to, by Bulbapedia's "series" name
const series = {}; for (const b of await sparql(`SELECT ?l ?s WHERE { VALUES ?l { ${[...new Set(S.map(s => s.series).filter(Boolean))].map(n => JSON.stringify(n) + "@en").join(" ")} } ?s rdfs:label ?l ; wdt:P31 wd:Q63952888 }`, { fresh: true })) series[b.l] = b.s.split("/").pop();
const T = new Date().toLocaleDateString("sv-SE"), url = s => `"https://bulbapedia.bulbagarden.net/wiki/${s.code}"`;
const C = ["Pokémon: the anime's seasons, from Bulbapedia's season pages"], P = ["Pokémon: the anime's seasons, numbered and in order"];
const q = {}; for (const s of S) q[s.number] = linked[s.number] || (byLabel[s.name]?.length === 1 ? byLabel[s.name][0] : null);
const ref = s => `|S854|${url(s)}|S813|+${T}T00:00:00Z/11`, id = n => q[n] || `DESC:season ${n} of the Pokémon anime`;
for (const s of S) { const eps = Object.values(E).filter(e => e.season === s.number).sort((a, b) => (a.jp || "").localeCompare(b.jp || ""));
  const first = eps[0]?.jp, last = eps.at(-1)?.jp, running = s.number === Math.max(...S.map(x => x.number));
  const link = `|P1545|"${s.number}"` + (s.number > 1 ? `|P155|${id(s.number - 1)}` : "") + (q[s.number + 1] || S.some(x => x.number === s.number + 1) ? `|P156|${id(s.number + 1)}` : "");
  if (!q[s.number]) {
    C.push("CREATE", `LAST|Len|"${s.name}"`, `LAST|Den|"season ${s.number} of the Pokémon anime"`, `LAST|Dde|"Staffel ${s.number} des Pokémon-Animes"`, `LAST|P31|${SEASON}${ref(s)}`,
      ...(series[s.series] ? [`LAST|P179|${series[s.series]}${ref(s)}`] : []), `LAST|P495|${JAPAN}`, `LAST|P364|${JA}`, `LAST|P8345|${FR}`, `LAST|P1476|en:"${s.name}"`,
      ...(first ? [`LAST|P580|+${first}T00:00:00Z/11${ref(s)}`] : []), ...(last && !running ? [`LAST|P582|+${last}T00:00:00Z/11${ref(s)}`] : []),
      ...(!running ? [`LAST|P1113|${eps.length}${ref(s)}`] : []));
    P.push(`DESC:season ${s.number} of the Pokémon anime|P179|${ANIME}${link}${ref(s)}`); }
  else if (!linked[s.number]) P.push(`${q[s.number]}|P179|${ANIME}${link}${ref(s)}`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_pokemon-seasons-create_PRE${N}.txt`, import.meta.url), C.join("\n") + "\n");
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_POST${N}_pokemon-seasons-order.txt`, import.meta.url), P.join("\n") + "\n");
console.log("seasons", S.length, "| linked", Object.keys(linked).length, "| by label", S.filter(s => !linked[s.number] && q[s.number]).length, "| new", S.filter(s => !q[s.number]).length, "| series found", Object.keys(series).length);
for (const s of S) console.log(" ", s.number, s.name, "=>", q[s.number] || "NEW", "| series", series[s.series] || "-");
