// Italian episode titles from AnimeClick.it (Deep Research 2026-12-08, `done/Localized_Episode_Titles_Sources.md`): an anime's
// /episodi page lists every episode as "S2 Ep. 05" + the Italian title, no original title to confirm against. So a season is
// taken only where AnimeClick and Wikidata count the same number of episodes in it (P4908 + P1545, the season's own number
// from its P179 + P1545); a season with an extra row (a recap, an OVA) is left whole. it labels on items without one, and an
// it description with Wikidata's own numbering where the item has none.
//   node animeclick-episode-labels.mjs <series QID> <AnimeClick path, "8963/boku-no-hero-academia"> [--file <saved page>] [--dry]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const [S, P] = process.argv.slice(2), dry = process.argv.includes("--dry"); if (!/^Q\d+$/.test(S || "") || !/^\d+\/[\w-]+$/.test(P || "")) throw new Error("series QID and AnimeClick path?");
const T = new Date().toLocaleDateString("sv-SE");
const ent = s => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const page = `https://www.animeclick.it/anime/${P}/episodi`;
// the site answers scripts with 403 (2026-12-08): a copy of the page saved by hand (--file <path>) is read instead
const fi = process.argv.indexOf("--file"), h = fi > 0 ? fs.readFileSync(process.argv[fi + 1], "utf8") : await (await fetch(page, { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } })).text();
const AC = {};   // season => { episode => title }
for (const r of h.matchAll(/<td class="col-lg-2">\s*S(\d+)&nbsp;\s*Ep\.&nbsp;(\d+)\s*<\/td>\s*<td><a href="\/episodio\/[^"]*">\s*([^<]+?)\s*<\/a>/g)) (AC[+r[1]] ||= {})[+r[2]] = ent(r[3]);
const [info] = await sparql(`SELECT ?it ?en WHERE { OPTIONAL { wd:${S} rdfs:label ?it FILTER(LANG(?it) = "it") } OPTIONAL { wd:${S} rdfs:label ?en FILTER(LANG(?en) = "en") } }`);
// AnimeClick counts on through the seasons ("S2 Ep. 14"): its number is the overall one (P179 + P1545), the season a check
const W = await sparql(`SELECT ?e ?it ?di ?sn ?n ?o WHERE { ?e wdt:P179 wd:${S} ; p:P4908 ?st . ?st pq:P1545 ?n ; ps:P4908 ?sea . ?sea p:P179 ?ss . ?ss ps:P179 wd:${S} ; pq:P1545 ?sn .
    OPTIONAL { ?e p:P179 ?os . ?os ps:P179 wd:${S} ; pq:P1545 ?o }
    OPTIONAL { ?e rdfs:label ?it FILTER(LANG(?it) = "it") } OPTIONAL { ?e schema:description ?di FILTER(LANG(?di) = "it") } }`, { fresh: true });
// an item without the overall number (My Hero Academia's): counted from its season's place, where every season before it has
// as many episodes on both sides (checked below, `same`)
const WD = {}, X = {}; for (const b of W) { const q = b.e.split("/").pop(); (WD[+b.sn] ||= new Set()).add(q); X[q] ||= { q, it: b.it, di: b.di, s: +b.sn, n: +b.n, o: b.o ? +b.o : null }; }
const SS = Object.keys(AC).map(Number).sort((a, b) => a - b), off = {}; let acc = 0, same = true;
for (const s of SS) { off[s] = same ? acc : null; same &&= Object.keys(AC[s]).length === (WD[s]?.size || 0); acc += WD[s]?.size || 0; }
const BYO = {}; for (const x of Object.values(X)) { const o = x.o ?? (off[x.s] != null ? off[x.s] + x.n : null); if (o) (BYO[o] ||= []).push(x); }
const out = [], notes = [], seriesIt = info?.it || info?.en;
for (const s of SS) {
  const a = Object.keys(AC[s]).length, w = WD[s]?.size || 0;
  if (a !== w) { notes.push(`season ${s}: AnimeClick ${a}, Wikidata ${w}, left`); continue; }
  let k = 0, other = 0;
  for (const [e, t] of Object.entries(AC[s])) { const its = BYO[e]; if (!its || its.length !== 1 || its[0].s !== s) { notes.push(`season ${s} episode ${e}: ${!its ? "no item" : its.length > 1 ? "several items" : `item in season ${its[0].s}`}`); continue; }
    const it = its[0]; if (it.it) { if (it.it !== t) other++; continue; } if (/"/.test(t)) { notes.push(`${it.q} quotes: ${t}`); continue; }
    out.push(`${it.q}|Lit|"${t}"`); if (!it.di) out.push(`${it.q}|Dit|"episodio di ${seriesIt} (stagione ${s}, episodio ${it.n})"`); k++; }
  notes.push(`season ${s}: ${a} episodes, ${k} it labels${other ? `, ${other} with another it label` : ""}`); }
console.log(`${S} ${info?.en}: ${notes.join(" | ")}`);
if (!dry && out.length) { const f = new URL(`../_data/QuickStatements/backlog/${T}_animeclick-episode-labels-it-${S}.txt`, import.meta.url);
  fs.writeFileSync(f, [`${info?.en}: Italian episode titles as AnimeClick.it's episode list gives them, by season and number where both count a season alike, with Italian descriptions where missing`, ...out].join("\n") + "\n"); console.log("written", out.length); }
