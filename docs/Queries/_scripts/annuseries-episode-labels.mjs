// French episode titles from Annuséries (a-suivre.org; Deep Research 2026-12-08, `done/Localized_Episode_Titles_Sources.md`):
// a series' whole guide on one page, a row per episode with overall number, season.episode, the French title and "(Titre
// original : …)". Matched by the original title against the item's en label (folded), the one way that holds where the
// numbering differs (Futurama's production / broadcast order); where the title is in the guide twice, not at all, or the item
// has no en label, by season + number only with the overall number agreeing too. fr labels on items without one, and a fr
// description with Wikidata's own numbering where the item has none.
//   node annuseries-episode-labels.mjs <series QID> <Annuséries series id> [--dry]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const [S, ID] = process.argv.slice(2), dry = process.argv.includes("--dry"); if (!/^Q\d+$/.test(S || "") || !/^\d+$/.test(ID || "")) throw new Error("series QID and Annuséries id?");
const T = new Date().toLocaleDateString("sv-SE");
const fold = s => (s || "").normalize("NFKD").replace(/&amp;/g, "&").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
const ent = s => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;|&rsquo;/g, "'").replace(/&nbsp;/g, " ").replace(/&([a-z])(acute|grave|circ|uml|cedil);/gi, (m, c, k) => (c + { acute: "́", grave: "̀", circ: "̂", uml: "̈", cedil: "̧" }[k]).normalize("NFC")).replace(/\s+/g, " ").trim();
const page = `https://www.a-suivre.org/annuseries/encyclopedie/series.php?p=guideepi/index&series=${ID}&saison=all`;
// the page is windows-1252
const h = new TextDecoder("windows-1252").decode(await (await fetch(page, { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } })).arrayBuffer());
const G = [];
for (const r of h.matchAll(/<td[^>]*>(\d+)<\/td>\s*<td[^>]*>(\d+)\.(\d+)<\/td>\s*<td[^>]*>[\s\S]*?<strong>([^<]+)<\/strong>(?:<\/a>)?(?:<br><span[^>]*>\(Titre original : ([^<]*)\))?/g))
  G.push({ o: +r[1], s: +r[2], e: +r[3], fr: ent(r[4]), orig: r[5] && ent(r[5]) });
const byT = {}, bySE = {}; for (const g of G) { if (g.orig) (byT[fold(g.orig)] ||= []).push(g); bySE[`${g.s}.${g.e}`] = g; }
const [info] = await sparql(`SELECT ?fr ?en WHERE { OPTIONAL { wd:${S} rdfs:label ?fr FILTER(LANG(?fr) = "fr") } OPTIONAL { wd:${S} rdfs:label ?en FILTER(LANG(?en) = "en") } }`);
const W = await sparql(`SELECT ?e ?en ?fr ?df ?sn ?n ?o WHERE { ?e wdt:P179 wd:${S} . FILTER NOT EXISTS { ?e wdt:P31 wd:Q3464665 }
    OPTIONAL { ?e rdfs:label ?en FILTER(LANG(?en) = "en") } OPTIONAL { ?e rdfs:label ?fr FILTER(LANG(?fr) = "fr") } OPTIONAL { ?e schema:description ?df FILTER(LANG(?df) = "fr") }
    OPTIONAL { ?e p:P4908 ?st . ?st pq:P1545 ?n ; ps:P4908 ?sea . ?sea p:P179 ?ss . ?ss ps:P179 wd:${S} ; pq:P1545 ?sn }
    OPTIONAL { ?e p:P179 ?os . ?os ps:P179 wd:${S} ; pq:P1545 ?o } }`, { fresh: true });
const items = {}; for (const b of W) { const q = b.e.split("/").pop(); const it = items[q] ||= { q, en: b.en, fr: b.fr, df: b.df, se: new Set() };
  if (b.sn && b.n) it.se.add(`${+b.sn}.${+b.n}`); if (b.o) it.o = +b.o; }
const out = [], notes = {}, note = (k, v) => (notes[k] ||= []).push(v), seriesFr = info?.fr || info?.en;
for (const it of Object.values(items)) {
  let g = it.en && byT[fold(it.en)]?.length === 1 ? byT[fold(it.en)][0] : null;
  if (!g && it.se.size === 1) { const c = bySE[[...it.se][0]]; if (c && it.o && c.o === it.o && !(it.en && c.orig)) g = c; }
  if (!g) { note("no match", `${it.q} ${it.en || ""}`); continue; }
  if (it.fr) { if (fold(it.fr) !== fold(g.fr)) note("has another fr label", `${it.q} "${it.fr}" / "${g.fr}"`); continue; }
  if (/"/.test(g.fr)) { note("quotes in the title", `${it.q} ${g.fr}`); continue; }
  const num = it.se.size === 1 ? `saison ${[...it.se][0].replace(".", ", épisode ")}` : it.o ? `épisode ${it.o}` : "";
  out.push(`${it.q}|Lfr|"${g.fr}"`); if (!it.df) out.push(`${it.q}|Dfr|"épisode de ${seriesFr}${num ? ` (${num})` : ""}"`); }
console.log(`${S} ${info?.en}: guide ${G.length} | items ${Object.keys(items).length} | fr labels ${out.filter(l => /\|Lfr\|/.test(l)).length}`);
for (const [k, v] of Object.entries(notes)) console.log(`  ${k} ${v.length}: ${v.slice(0, +(process.env.N || 6)).join("; ")}`);
if (!dry && out.length) { const f = new URL(`../_data/QuickStatements/backlog/${T}_annuseries-episode-labels-fr-${S}.txt`, import.meta.url);
  fs.writeFileSync(f, [`${info?.en}: French episode titles as Annuséries' episode guide gives them, matched by the original title, with French descriptions where missing`, ...out].join("\n") + "\n"); console.log("written", out.length); }
