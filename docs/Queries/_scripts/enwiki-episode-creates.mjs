// A TV series' missing episode items from English Wikipedia's {{Episode list}} rows, with the IMDb ID by season and number
// (IMDb's title.episode). Model as the anime families: P31 television series episode, P179 the series with P1545 the overall
// number, P4908 the season (an existing season item) with P1545 the number in it, P577, P495 / P364 as given, P57 / P58 where the
// row links a person whose article has an item, P345; labels en (the row's title), descriptions in seven languages.
// Rows that match an existing episode (IMDb ID held, or the en label within the series) are skipped. Sourced to the list page's
// revision. PRE: the CREATEs; POST: P155 / P156 between neighbouring episodes as ID:P345 placeholders (resolve-id.mjs).
//   node enwiki-episode-creates.mjs <n (PRE/POST index)> "<enwiki page>><series QID>><IMDb series tconst>[><country QID>><language QID>]" …
import "./ua.mjs";
import fs from "node:fs"; import zlib from "node:zlib"; import readline from "node:readline";
import { sparql } from "./wd.mjs";
const H = { headers: { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" } }, sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async q => { for (let i = 0; i < 6; i++) { const t = await (await fetch(`https://en.wikipedia.org/w/api.php?${q}&format=json`, H)).text(); try { return JSON.parse(t); } catch { await sleep(30000 * (i + 1)); } } throw new Error("no JSON"); };
const [n, ...jobArgs] = process.argv.slice(2), jobs = jobArgs.map(a => a.split(">"));
const today = new Date().toISOString().slice(0, 10), D = `+${today}T00:00:00Z/11`;
const norm = s => (s || "").normalize("NFKC").toLowerCase().replace(/[\s"“”'’.,!?:;()\-–—]/g, "");
const strip = s => s.replace(/<ref[^>]*\/>|<ref[^>]*>[\s\S]*?<\/ref>/g, "").replace(/\{\{\s*(?:efn|refn|r|sfn)[^{}]*\}\}/gi, "");
const persons = v => { v = strip(v).replace(/\{\{\s*(?:nowrap|plainlist|ubl|unbulleted list)\s*\|/gi, "").replace(/\}\}/g, "");
  return v.split(/<br\s*\/?>|\n\*|\||\s&\s|\sand\s|,/).map(p => p.replace(/^.*?\bby\s*:?\s*/i, "").replace(/^\*\s*/, "").trim())
    .map(p => p.match(/^\[\[([^\]|]+)(?:\|([^\]]+))?\]\]$/)).filter(Boolean).map(m => m[1].trim()); };
const q = s => `"${s.replace(/"/g, "'")}"`;

// IMDb: (series tconst, season, episode) => episode tconst
const wantT = new Set(jobs.map(j => j[2])), imdb = {};
for await (const l of readline.createInterface({ input: fs.createReadStream("../_data/cache/imdb/title.episode.tsv.gz").pipe(zlib.createGunzip()), crlfDelay: Infinity })) {
  const [t, p, s, e] = l.split("\t"); if (wantT.has(p) && s !== "\\N" && e !== "\\N") imdb[`${p}|${+s}|${+e}`] = t; }

const gaps = ["TV episodes: numbers, seasons and IMDb IDs from the series' episode lists on English Wikipedia"], gapRep = [];
const pre = ["TV episodes from the series' episode lists on English Wikipedia, with their IMDb IDs"], post = ["TV episodes in order (follows / followed by)"];
// flags (6th field): n2 = the series counts by EpisodeNumber2 (a sequel run inside a longer count, Bleach TYBW 367 = 1)
for (const [page, S, T, country = "Q30", lang = "Q1860", flags = ""] of jobs) {
  const j = await api(`action=parse&page=${encodeURIComponent(page)}&prop=wikitext|revid&redirects=1`);
  let w = j.parse?.wikitext?.["*"]; if (!w) { console.log(`${page}: no page`); continue; }
  const url = `https://en.wikipedia.org/w/index.php?title=${encodeURIComponent(j.parse.title.replace(/ /g, "_"))}&oldid=${j.parse.revid}`, ref = `|S854|"${url}"|S813|${D}`;
  // a list page that transcludes its season pages ({{:X season 1}}): their rows follow in order, each under its season
  for (const m of [...w.matchAll(/\{\{:([^}|]+)\}\}/g)]) { const s = await api(`action=parse&page=${encodeURIComponent(m[1].trim())}&prop=wikitext&redirects=1`);
    const sn = (m[1].match(/season (\d+)/i) || [])[1]; w = w.replace(m[0], `\n== Season ${sn} ==\n` + (s.parse?.wikitext?.["*"] || "")); await sleep(500); }
  // a series article that keeps its episodes on season articles ("Star Trek: Discovery season 1"): read those in turn
  if (!/\{\{\s*Episode list/i.test(w)) for (let sn = 1; sn <= 20; sn++) {
    const base = j.parse.title.replace(/^List of (.*) episodes$/, "$1").replace(/ \((?:TV|American TV|animated) series\)$/, "");
    const sp = await api(`action=parse&page=${encodeURIComponent(`${base} season ${sn}`)}&prop=wikitext&redirects=1`); await sleep(500);
    const sw = sp.parse?.wikitext?.["*"]; if (!sw || !/\{\{\s*Episode list/i.test(sw)) break;
    w += `\n== Season ${sn} ==\n` + sw.replace(/^==+[^=\n]*==+\s*$/gm, ""); }
  // rows with the season heading above them
  const rows = []; let season = null, skipSec = false;
  const re = /^==+\s*([^=\n]*?)\s*==+\s*$|\{\{\s*Episode list(?:\/sublist\s*\|[^|\n]*)?\s*\n?((?:[^{}]|\{\{(?:[^{}]|\{\{[^{}]*\}\})*\}\})*)\}\}/gim;
  for (const m of w.matchAll(re)) {
    // OVA, special and recap tables are not episodes of the series
    if (m[1] !== undefined) { skipSec = /OVA|OAD|ONA|special|original (?:video|net)|short|recap|film|movie|web/i.test(m[1]); const s = m[1].match(/(?:Season|Series|Volume|Part)\s+(\d+)/i); if (s) season = +s[1]; continue; }
    if (skipSec) continue;
    const P = {}; for (const part of m[2].replace(/\{\{(?:[^{}]|\{\{[^{}]*\}\})*\}\}|\[\[[^\]]*\]\]/g, x => x.replace(/\|/g, "\u0001")).split("|")) {
      const k = part.indexOf("="); if (k > 0) P[part.slice(0, k).trim()] = part.slice(k + 1).replace(/\u0001/g, "|").trim(); }
    const t = strip(P.Title || "").replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/\{\{[^{}]*\}\}/g, "").replace(/^"|"$/g, "").trim();
    let num = +(P.EpisodeNumber || "").replace(/\D.*$/, "") || null, inS = +(P.EpisodeNumber2 || "").replace(/\D.*$/, "") || null;
    if (/n2/.test(flags)) { num = inS; inS = null; }
    if (/UNHIDE|^TBA$|^TBD$/i.test(t)) continue;
    const dm = (P.OriginalAirDate || "").match(/\{\{\s*(?:Start date|dts)\s*\|\s*(?:df=y\w*\|\s*)?(\d{4})\s*\|\s*(\d{1,2})\s*\|\s*(\d{1,2})/i);
    const nat = strip(P.NativeTitle || "").replace(/\{\{[^{}]*\}\}/g, "").replace(/<[^>]*>/g, "").trim(), natL = (P.NativeTitleLangCode || "").trim();
    rows.push({ t, nat: nat && natL === "ja" ? nat : null, num, inS: inS || (season ? null : num), season: season || 1, date: dm ? `+${dm[1]}-${dm[2].padStart(2, "0")}-${dm[3].padStart(2, "0")}T00:00:00Z/11` : null, P57: persons(P.DirectedBy || ""), P58: persons(P.WrittenBy || "") });
  }
  // a list without EpisodeNumber2 counts within the season by order
  const per = {}; for (const r of rows) if (!r.inS) r.inS = (per[r.season] = (per[r.season] || 0) + 1);
  // what Wikidata has
  // country and language as the series item has them (Arcane: France and the USA), the job's values only where it has none
  const cl = await sparql(`SELECT ?c ?l WHERE { OPTIONAL { wd:${S} wdt:P495 ?c } OPTIONAL { wd:${S} wdt:P364 ?l } }`);
  const countries = [...new Set(cl.map(b => b.c).filter(Boolean).map(x => x.split("/").pop()))], langs = [...new Set(cl.map(b => b.l).filter(Boolean).map(x => x.split("/").pop()))];
  const meta = (await sparql(`SELECT ?en ?de ?ja ?f WHERE { OPTIONAL { wd:${S} rdfs:label ?en FILTER(LANG(?en)="en") } OPTIONAL { wd:${S} rdfs:label ?ja FILTER(LANG(?ja)="ja") } OPTIONAL { wd:${S} rdfs:label ?de FILTER(LANG(?de)="de") } OPTIONAL { wd:${S} wdt:P8345 ?f } }`))[0] || {};
  const name = meta.en || page, nameDe = meta.de || name;
  const eps = await sparql(`SELECT ?e ?en ?ja ?imdb ?o ?sn WHERE { { ?e wdt:P179 wd:${S} } UNION { ?e wdt:P4908/wdt:P179 wd:${S} } OPTIONAL { ?e rdfs:label ?en FILTER(LANG(?en)="en") } OPTIONAL { ?e rdfs:label ?ja FILTER(LANG(?ja)="ja") } OPTIONAL { ?e wdt:P345 ?imdb } OPTIONAL { ?e p:P179 [ ps:P179 wd:${S} ; pq:P1545 ?o ] } OPTIONAL { ?e wdt:P4908 ?sn } }`, { fresh: true });
  // existing items by IMDb ID and by title, for the gap lines (ordinal, season, IMDb ID) of rows that are there already
  const it = {}, keyQ = {}; for (const b of eps) { const e = String(b.e).split("/").pop(); const x = it[e] ||= { o: new Set(), sn: false, imdb: null }; if (b.o) x.o.add(String(b.o)); if (b.sn) x.sn = true; if (b.imdb) x.imdb = b.imdb;
    for (const k of [b.imdb, norm(b.en), norm(b.ja)]) if (k) (keyQ[k] ||= new Set()).add(e); }
  const one = k => k && keyQ[k]?.size === 1 ? [...keyQ[k]][0] : null;
  const haveT = new Set(eps.flatMap(b => [norm(b.en), norm(b.ja)]).filter(Boolean)), haveI = new Set(eps.map(b => b.imdb).filter(Boolean));
  const seasons = {}; for (const b of await sparql(`SELECT ?s ?n WHERE { ?s wdt:P31/wdt:P279* wd:Q3464665 ; p:P179 [ ps:P179 wd:${S} ; pq:P1545 ?n ] }`)) seasons[b.n] = b.s;
  const links = [...new Set(rows.flatMap(r => [...r.P57, ...r.P58]))], pq = {};
  for (let k = 0; k < links.length; k += 50) { const r = await api(`action=query&prop=pageprops&ppprop=wikibase_item&redirects=1&titles=${encodeURIComponent(links.slice(k, k + 50).join("|"))}`);
    const to = {}; for (const x of [...(r.query.normalized || []), ...(r.query.redirects || [])]) to[x.from] = x.to;
    const it = {}; for (const pg of Object.values(r.query.pages || {})) if (pg.pageprops?.wikibase_item) it[pg.title] = pg.pageprops.wikibase_item;
    for (const l of links.slice(k, k + 50)) { let t = l; for (let i = 0; i < 3 && to[t]; i++) t = to[t]; if (it[t]) pq[l] = it[t]; } }
  // overall numbers where the list has none: by order over all seasons
  rows.forEach((r, i) => { if (!r.num) r.num = i + 1; });
  // an IMDb ID that two rows would get (a numbering the lists don't share) goes to neither
  const seenT = {}; for (const r of rows) { const x = imdb[`${T}|${r.season}|${r.inS}`]; if (x) seenT[x] = (seenT[x] || 0) + 1; }
  const dupT = new Set(Object.keys(seenT).filter(x => seenT[x] > 1));
  let made = 0, skipped = 0, noImdb = 0;
  for (const r of rows) {
    const tc = dupT.has(imdb[`${T}|${r.season}|${r.inS}`]) ? null : imdb[`${T}|${r.season}|${r.inS}`];
    if (!r.t || haveT.has(norm(r.t)) || (r.nat && haveT.has(norm(r.nat))) || (tc && haveI.has(tc))) { skipped++;
      const e = one(tc) || one(norm(r.t)) || one(norm(r.nat)); const x = e && it[e];
      if (x && r.num) { if (x.o.size && !x.o.has(String(r.num))) gapRep.push(`${name} ${r.num} ${r.t}: ${e} has ordinal ${[...x.o].join(", ")}`);
        else if (!x.o.size) gaps.push(`${e}|P179|${S}|P1545|"${r.num}"${ref}`);
        if (!x.sn && seasons[r.season]) gaps.push(`${e}|P4908|${seasons[r.season]}|P1545|"${r.inS}"${ref}`);
        if (!x.imdb && tc && !haveI.has(tc)) gaps.push(`${e}|P345|"${tc}"|S248|Q37312|S813|${D}`); }
      continue; }
    if (!tc) noImdb++;
    pre.push("CREATE", `LAST|Len|${q(r.t)}`, `LAST|Den|"episode of ${name}"`, `LAST|Dde|"Folge von ${nameDe}"`, `LAST|Dfr|"épisode de ${name}"`, `LAST|Des|"episodio de ${name}"`,
      `LAST|Dit|"episodio di ${name}"`, `LAST|Dpt|"episódio de ${name}"`, `LAST|Dnl|"aflevering van ${name}"`,
      ...(r.nat ? [`LAST|Lja|${q(r.nat)}`, `LAST|Dja|"アニメ『${meta.ja || name}』のエピソード"`, `LAST|P1476|ja:${q(r.nat)}${ref}`] : []),
      `LAST|P31|Q21191270${ref}`, `LAST|P179|${S}|P1545|"${r.num}"${ref}`);
    if (seasons[r.season]) pre.push(`LAST|P4908|${seasons[r.season]}|P1545|"${r.inS}"${ref}`);
    if (r.date) pre.push(`LAST|P577|${r.date}${ref}`);
    for (const c of countries.length ? countries : [country]) pre.push(`LAST|P495|${c}`);
    for (const l of langs.length ? langs : [lang]) pre.push(`LAST|P364|${l}`);
    if (meta.f) pre.push(`LAST|P8345|${meta.f.split("/").pop()}`);
    for (const p of ["P57", "P58"]) for (const x of new Set(r[p].map(l => pq[l]).filter(Boolean))) pre.push(`LAST|${p}|${x}${ref}`);
    if (tc) pre.push(`LAST|P345|"${tc}"|S248|Q37312|S813|${D}`);
    made++;
  }
  // order: every row, made or existing, by its IMDb ID; pairs where both have one
  const ord = rows.map(r => imdb[`${T}|${r.season}|${r.inS}`]);
  for (let i = 0; i + 1 < ord.length; i++) if (ord[i] && ord[i + 1] && !(haveI.has(ord[i]) && haveI.has(ord[i + 1])))
    post.push(`ID:P345:${ord[i + 1]}|P155|ID:P345:${ord[i]}`, `ID:P345:${ord[i]}|P156|ID:P345:${ord[i + 1]}`);
  console.log(`${name} (${S}, ${page}): rows ${rows.length} | new ${made} | had ${skipped} | without IMDb ID ${noImdb} | seasons on Wikidata ${Object.keys(seasons).join(",") || "none"}`);
  await sleep(1000);
}
if (gaps.length > 1) fs.writeFileSync(`../_data/QuickStatements/backlog/${today}_tv-episodes-gaps-${n}.txt`, gaps.join("\n") + "\n");
if (gapRep.length) console.log(gapRep.join("\n"));
console.log(`gap lines ${gaps.length - 1}`);
fs.writeFileSync(`../_data/QuickStatements/backlog/${today}_tv-episodes-create_PRE${n}.txt`, pre.join("\n") + "\n");
fs.writeFileSync(`../_data/QuickStatements/backlog/${today}_POST${n}_tv-episodes-order.txt`, post.join("\n") + "\n");
console.log(`written: ${pre.filter(l => l === "CREATE").length} CREATE, ${post.length - 1} order lines`);
