// A season of a western television series that Wikidata lacks, with its episodes, from the fan wiki's season and episode boxes
// de: "<series> Staffel <n>", as season-labels.mjs (the slash form is dewiki's title habit; Trummler, 2026-12-08)
// (step 3 of the franchise order: the episodes before the characters that debut in them). Modelled on the seasons and episodes
// Wikidata already has for the series (Futurama, season 10: Q136296961). PRE: the season (P31 television series season, P179
// the series with P1545, P577 / P580 / P582, P1113, P495, P364, P8345, P6262 the wiki's season page). POST: the episodes (P31
// television series episode, P179 with the overall number, P4908 the season (an ID:P6262 placeholder) with the number in it,
// P577, P2364 production code, P57 / P58 where the box links a person whose en label is unique among humans in the trade),
// sourced to the episode's page. The order (P155 / P156) by the in-season number.
//   node tv-season-create.mjs <key> <season> <n (the PRE/POST index)>
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const CFG = {
  futurama: { name: "Futurama", host: "futurama.fandom.com", prefix: "futurama", series: "Q73622", franchise: "Q60321246", country: "Q30", lang: "Q1860",
    seasonPage: s => `Season ${s}`, box: /\{\{Infobox television episode/,
    de: { season: s => `Futurama Staffel ${s}`, seasonD: s => `Staffel ${s} der Fernsehserie Futurama`, epD: "Folge von Futurama" },
    fr: { season: s => `saison ${s} de Futurama`, epD: "épisode de Futurama" } },
}[process.argv[2]];
const S = +process.argv[3], N = process.argv[4];
if (!CFG || !S || !/^\d$/.test(N || "")) throw new Error("key, season and PRE/POST index?");
const T = new Date().toLocaleDateString("sv-SE"), PFX = CFG.prefix + ":", UA = { "User-Agent": "wordlists-analysis/1.0 (research script)" };
const api = async q => (await fetch(`https://${CFG.host}/api.php?format=json&${q}`, { headers: UA })).json();
const page = async t => Object.values((await api(`action=query&prop=revisions&rvprop=content&titles=${encodeURIComponent(t)}`)).query.pages)[0].revisions?.[0]?.["*"] || "";
// footnotes off ("BACV09<ref>…</ref>")
const field = (w, k) => ((w.match(new RegExp(`^\\s*\\|\\s*${k}\\s*=[ \\t]*(.*)$`, "m")) || [])[1] || "").replace(/<ref[^>]*\/>|<ref[^>]*>.*?(<\/ref>|$)/g, "").trim();
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const date = s => { const m = (s || "").match(/([A-Z][a-z]+) (\d{1,2}), (\d{4})/); const mo = m && MON.indexOf(m[1]) + 1; return mo ? `${m[3]}-${String(mo).padStart(2, "0")}-${m[2].padStart(2, "0")}` : null; };
const url = p => `https://${CFG.host}/wiki/` + encodeURI(p.replace(/ /g, "_")).replace(/"/g, "%22");
const sp = CFG.seasonPage(S), sw = await page(sp);
if (!sw) throw new Error(`no page ${sp}`);
// the season's episodes: the pages it links whose box names this season
const links = [...new Set([...sw.matchAll(/\[\[([^\]|#]+)/g)].map(m => m[1].trim()))].filter(t => !/^(File|Category|Season|Hulu|Futurama)\b/.test(t));
const eps = [];
for (let k = 0; k < links.length; k += 50) { const j = await api(`action=query&redirects=1&prop=revisions&rvprop=content&rvsection=0&titles=${encodeURIComponent(links.slice(k, k + 50).join("|"))}`);
  for (const p of Object.values(j.query.pages)) { const w = p.revisions?.[0]?.["*"] || ""; if (!CFG.box.test(w) || +field(w, "season") !== S) continue;
    const t = field(w, "title").replace("{{PAGENAME}}", p.title);
    eps.push({ page: p.title, title: t, inS: +field(w, "episode") || null, overall: +field(w, "overall") || null, code: field(w, "prod_code"), air: date(field(w, "airdate")),
      director: (field(w, "director").match(/\[\[([^\]|]+)/) || [])[1], writer: (field(w, "writer").match(/\[\[([^\]|]+)/) || [])[1] }); } }
eps.sort((a, b) => (a.inS || 99) - (b.inS || 99));
// people: humans in the trade, unique by en label
const names = [...new Set(eps.flatMap(e => [e.director, e.writer]).filter(Boolean))], PQ = {};
if (names.length) for (const b of await sparql(`SELECT ?n (GROUP_CONCAT(DISTINCT STRAFTER(STR(?h), "entity/")) AS ?qs) WHERE { VALUES ?n { ${names.map(n => JSON.stringify(n) + "@en").join(" ")} }
    ?h rdfs:label ?n ; wdt:P31 wd:Q5 ; wdt:P106 ?o . VALUES ?o { wd:Q2526255 wd:Q3455803 wd:Q28389 wd:Q266569 wd:Q1414443 wd:Q69423232 wd:Q578109 wd:Q3282637 wd:Q1053574 wd:Q245068 } } GROUP BY ?n`, { fresh: true })) {
  const qs = b.qs.split(" "); if (qs.length === 1) PQ[b.n] = qs[0]; }
// what Wikidata has: episodes of the series by en label, and the season
const have = new Set((await sparql(`SELECT ?l WHERE { ?e wdt:P179 wd:${CFG.series} ; rdfs:label|skos:altLabel ?l FILTER(LANG(?l) = "en") }`, { fresh: true })).map(b => b.l.toLowerCase()));
const seasonQ = (await sparql(`SELECT ?s WHERE { wd:${CFG.series} p:P527 ?st . ?st ps:P527 ?s ; pq:P1545 "${S}" }`, { fresh: true }))[0]?.s.split("/").pop();
const rs = `|S854|"${url(sp)}"|S813|+${T}T00:00:00Z/11`, first = eps.map(e => e.air).filter(Boolean).sort()[0], last = eps.map(e => e.air).filter(Boolean).sort().pop();
const Q = new URL("../_data/QuickStatements/backlog/", import.meta.url), key = process.argv[2], sid = `${PFX}${sp.replace(/ /g, "_")}`;
if (!seasonQ) fs.writeFileSync(new URL(`${T}_${key}-season-${S}-create_PRE${N}.txt`, Q), [`${CFG.name}: season ${S}, from the fan wiki's season page`, "CREATE",
  `LAST|Len|"${CFG.name}, season ${S}"`, `LAST|Den|"season ${S} of ${CFG.name}"`, `LAST|Lde|"${CFG.de.season(S)}"`, `LAST|Dde|"${CFG.de.seasonD(S)}"`,
  `LAST|Lfr|"${CFG.fr.season(S)}"`, `LAST|Dfr|"saison ${S} de la série télévisée ${CFG.name}"`,
  `LAST|P31|Q3464665`, `LAST|P179|${CFG.series}|P1545|"${S}"${rs}`, ...(first ? [`LAST|P577|+${first}T00:00:00Z/11${rs}`, `LAST|P580|+${first}T00:00:00Z/11${rs}`] : []),
  ...(last && last !== first ? [`LAST|P582|+${last}T00:00:00Z/11${rs}`] : []), `LAST|P1113|${eps.length}${rs}`, `LAST|P495|${CFG.country}`, `LAST|P364|${CFG.lang}`,
  `LAST|P8345|${CFG.franchise}`, `LAST|P6262|"${sid}"`].join("\n") + "\n");
const L = [`${CFG.name}: the episodes of season ${S}, from the episode boxes of the fan wiki`], O = [`${CFG.name}: the episodes of season ${S} in order`];
const P = e => `ID:P6262:${PFX}${e.page.replace(/ /g, "_")}`;
eps.forEach((e, i) => { if (have.has(e.title.toLowerCase())) return; const r = `|S854|"${url(e.page)}"|S813|+${T}T00:00:00Z/11`;
  L.push("CREATE", `LAST|Len|"${e.title}"`, `LAST|Den|"episode of ${CFG.name} (season ${S}${e.inS ? `, episode ${e.inS}` : ""})"`, `LAST|Dde|"${CFG.de.epD} (Staffel ${S}${e.inS ? `, Folge ${e.inS}` : ""})"`,
    `LAST|Dfr|"${CFG.fr.epD} (saison ${S}${e.inS ? `, épisode ${e.inS}` : ""})"`, `LAST|P31|Q21191270`,
    `LAST|P179|${CFG.series}${e.overall ? `|P1545|"${e.overall}"` : ""}${r}`, `LAST|P4908|${seasonQ || "ID:P6262:" + sid}${e.inS ? `|P1545|"${e.inS}"` : ""}${r}`,
    ...(e.air ? [`LAST|P577|+${e.air}T00:00:00Z/11${r}`] : []), ...(e.code ? [`LAST|P2364|"${e.code}"${r}`] : []),
    ...(PQ[e.director] ? [`LAST|P57|${PQ[e.director]}${r}`] : []), ...(PQ[e.writer] ? [`LAST|P58|${PQ[e.writer]}${r}`] : []),
    `LAST|P495|${CFG.country}`, `LAST|P364|${CFG.lang}`, `LAST|P8345|${CFG.franchise}`, `LAST|P6262|"${PFX}${e.page.replace(/ /g, "_")}"`);
  if (i) O.push(`${P(e)}|P155|${P(eps[i - 1])}${r}`); if (i < eps.length - 1) O.push(`${P(e)}|P156|${P(eps[i + 1])}${r}`); });
// the episodes wait for the season (placeholder) unless it exists
const tag = seasonQ ? "" : `POST${N}_`;
fs.writeFileSync(new URL(`${T}_${tag}${key}-season-${S}-episodes-create_PRE${+N + 1}.txt`, Q), L.join("\n") + "\n");
fs.writeFileSync(new URL(`${T}_POST${+N + 1}_${key}-season-${S}-episodes-order.txt`, Q), O.join("\n") + "\n");
console.log(`${key} season ${S}: ${seasonQ ? "season exists " + seasonQ : "season CREATE"} | episodes ${eps.length} (new ${L.filter(l => l === "CREATE").length}) | people ${Object.keys(PQ).length} of ${names.length} | ${eps.map(e => `${e.inS}:${e.title}`).join("; ")}`);
