// German episode titles from fernsehserien.de (Deep Research 2026-12-08, `done/Localized_Episode_Titles_Sources.md`: the widest
// German source, every episode of a series on its /episodenguide page with season, number, overall number, German and
// original title). The series' page by its fernsehserien.de ID (P5327). An episode item is matched by season + number in it
// (P4908 + P1545, the season's own number from its P179 + P1545), where the original title (en, or ja for an anime) does not
// contradict the item's label in that language; else by the overall number (P179 + P1545) only with that title confirmed (a
// German guide may count otherwise: Detective Conan's dub, Futurama's broadcast order); else by the original title alone where
// the guide has it once. Writes de labels (and a de description with Wikidata's own numbering where the item has none) on items
// without a de label; an item whose de label differs is left (listed).
//   node fs-episode-labels.mjs <series QID> [more QIDs] [--dry]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const args = process.argv.slice(2), dry = args.includes("--dry"), SER = args.filter(a => /^Q\d+$/.test(a));
if (!SER.length) throw new Error("series QID?");
const T = new Date().toLocaleDateString("sv-SE"), sleep = ms => new Promise(r => setTimeout(r, ms));
const fold = s => (s || "").normalize("NFKD").replace(/&amp;/g, "&").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
const ent = s => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const out = [], notes = {}, note = (k, v) => (notes[k] ||= []).push(v);
for (const S of SER) {
  const [info] = await sparql(`SELECT ?slug ?de ?en WHERE { wd:${S} wdt:P5327 ?slug . OPTIONAL { wd:${S} rdfs:label ?de FILTER(LANG(?de) = "de") } OPTIONAL { wd:${S} rdfs:label ?en FILTER(LANG(?en) = "en") } }`, { fresh: true });
  if (!info) { note("series without a fernsehserien.de ID", S); continue; }
  const page = `https://www.fernsehserien.de/${info.slug}/episodenguide`;
  const h = await (await fetch(page, { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } })).text(); await sleep(1500);
  // a row: title="3.12 Krieg der Koprophagen", the overall number in the first cell ("61<span>3.12</span>"), itemprop name =
  // the German title, a span with the original title (lang="en", or "ja" for an anime)
  const G = { bySE: {}, byOv: {}, byT: {} };
  for (const r of h.matchAll(/<a [^>]*itemprop="episode"[\s\S]*?<\/a>/g)) { const x = r[0];
    const se = x.match(/title="(\d+)\.(\d+) /), name = x.match(/itemprop="name">([^<]*)</)?.[1], om = x.match(/<span class="episodenliste-schmal" lang="(en|ja)">([^<]*)</);
    const cells = [...x.matchAll(/<div role="cell"[^>]*>([\s\S]*?)<\/div>/g)].map(m => m[1]), overall = +(cells[1] || "").match(/^\s*(?:<[^>]+>)*\s*(\d+)/)?.[1] || null;
    if (!se || !name) continue;   // specials ("0. Neue Geheimnisse der Akte X")
    const g = { s: +se[1], e: +se[2], de: ent(name), lang: om?.[1], orig: om && ent(om[2]), overall };
    G.bySE[`${g.s}.${g.e}`] = g; if (overall) (G.byOv[overall] ||= []).push(g); if (g.orig) (G.byT[g.lang + fold(g.orig)] ||= []).push(g); }
  const n = Object.keys(G.bySE).length; if (!n) { note("guide without episodes", `${S} ${page}`); continue; }
  const W = await sparql(`SELECT ?e ?en ?ja ?de ?dd ?sn ?n ?o WHERE { ?e wdt:P179 wd:${S} . FILTER NOT EXISTS { ?e wdt:P31 wd:Q3464665 }
      OPTIONAL { ?e rdfs:label ?en FILTER(LANG(?en) = "en") } OPTIONAL { ?e rdfs:label ?ja FILTER(LANG(?ja) = "ja") } OPTIONAL { ?e rdfs:label ?de FILTER(LANG(?de) = "de") }
      OPTIONAL { ?e schema:description ?dd FILTER(LANG(?dd) = "de") }
      OPTIONAL { ?e p:P4908 ?st . ?st pq:P1545 ?n ; ps:P4908 ?sea . ?sea p:P179 ?ss . ?ss ps:P179 wd:${S} ; pq:P1545 ?sn }
      OPTIONAL { ?e p:P179 ?os . ?os ps:P179 wd:${S} ; pq:P1545 ?o } }`, { fresh: true });
  const items = {}; for (const b of W) { const q = b.e.split("/").pop(); const it = items[q] ||= { q, en: b.en, ja: b.ja, de: b.de, dd: b.dd, se: new Set() };
    if (b.sn && b.n) it.se.add(`${+b.sn}.${+b.n}`); if (b.o) it.o = +b.o; }
  // the original title against the item's en and ja labels (the guide tags an English title lang="ja" at times: Dragon Ball),
  // near enough where half the words are shared (translations vary: "Secret of the Dragon Ball(s)"): true, false, or null
  // where one side has none
  const words = s => new Set((s || "").normalize("NFKD").toLowerCase().match(/[\p{L}\p{N}]+/gu) || []);
  const near = (a, b) => { if (fold(a) === fold(b)) return true; const A = words(a), B = words(b); if (!A.size || !B.size) return false; let k = 0; for (const w of A) if (B.has(w)) k++; return k / (A.size + B.size - k) >= 0.5; };
  const same = (it, g) => { const ls = [it.en, it.ja].filter(Boolean); return ls.length && g.orig ? ls.some(l => near(l, g.orig)) : null; };
  // the overall number holds for the series where it agrees on 80 % of the comparable items (not Detective Conan's German count)
  const ovPairs = Object.values(items).map(it => it.o && G.byOv[it.o]?.length === 1 ? same(it, G.byOv[it.o][0]) : null).filter(v => v !== null);
  const ovTrust = ovPairs.length >= 10 && ovPairs.filter(Boolean).length / ovPairs.length >= 0.8;
  const seriesDe = info.de || info.en; let hit = 0;
  for (const it of Object.values(items)) {
    const bySE = it.se.size === 1 ? G.bySE[[...it.se][0]] : null, byOv = it.o && G.byOv[it.o]?.length === 1 ? G.byOv[it.o][0] : null;
    let g = bySE && same(it, bySE) !== false ? bySE : byOv && (same(it, byOv) === true || ovTrust && same(it, byOv) === null) ? byOv : null;
    if (!g) { const t = [["ja", it.ja], ["en", it.en]].map(([l, v]) => v && G.byT[l + fold(v)]).find(a => a?.length === 1); if (t) g = t[0]; }
    if (!g) { note(bySE || byOv ? "number found, title not confirmed" : "no match", `${S} ${it.q} ${it.en || ""}`); continue; }
    if (it.de) { if (it.de !== g.de) note("has another de label", `${it.q} "${it.de}" / "${g.de}"`); continue; }
    if (/"/.test(g.de)) { note("quotes in the title", `${it.q} ${g.de}`); continue; }
    const num = it.o ? `Folge ${it.o}` : it.se.size === 1 ? `Staffel ${[...it.se][0].replace(".", ", Folge ")}` : "";
    out.push(`${it.q}|Lde|"${g.de}"`); if (!it.dd) out.push(`${it.q}|Dde|"Folge von ${seriesDe}${num ? ` (${num})` : ""}"`); hit++; }
  console.log(`${S} ${info.en} (${info.slug}): guide ${n} | items ${Object.keys(items).length} | de labels ${hit}`); }
for (const [k, v] of Object.entries(notes)) console.log(`  ${k} ${v.length}: ${v.slice(0, 5).join("; ")}`);
if (!dry && out.length) { const f = new URL(`../_data/QuickStatements/backlog/${T}_fernsehserien-episode-labels-de.txt`, import.meta.url);
  fs.writeFileSync(f, ["German episode titles as fernsehserien.de's episode guides give them, matched by season and number or by the original title, with German descriptions where missing", ...out].join("\n") + "\n"); console.log("written", out.length); }
