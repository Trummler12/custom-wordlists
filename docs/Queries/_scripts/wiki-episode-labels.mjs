// Episode titles in French, Italian and Spanish from that language's Wikipedia episode lists, which give the Japanese title
// beside the local one (frwiki {{Épisode anime}}, itwiki {{Episodio Anime}}, eswiki {{EpisodiosAnime}} with Spain and Latin
// America apart: es and es-419). The generalisation of frwiki-episode-labels.mjs (Deep Research 2026-12-08,
// `done/French_Episode_Titles_Anime_1.md`). An entry is matched by its Japanese title against the item's ja label (folded;
// a title the pages give twice matches nothing), else by its number (overall where the pages number through, else season +
// number, the season from the heading or a "page@n" argument) where the item's ja label does not contradict it and the numbers
// agree on 80 % of the items both sides title; title matches go first, so a number never takes an item its title claims.
// Labels on items without one in that language, with a description in Wikidata's numbering where none.
//   node wiki-episode-labels.mjs <fr|it|es> <series QID> <page[@season]> [more pages] [--dry]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const CFG = {
  fr: { tpl: "Épisode anime", num: "NumeroEpisode", kanji: "TitreKanji", titles: [["fr", "TitreFrançais"]], season: /Saison\s+(\d+)/i,
    desc: (s, n) => `épisode de ${s}${n}`, se: (s, e) => `saison ${s}, épisode ${e}`, ov: o => `épisode ${o}` },
  it: { tpl: "Episodio Anime", num: "numero episodio", kanji: "titolo kanji", titles: [["it", "titolo italiano"]], season: /Stagione\s+(\d+)/i,
    desc: (s, n) => `episodio di ${s}${n}`, se: (s, e) => `stagione ${s}, episodio ${e}`, ov: o => `episodio ${o}` },
  es: { tpl: "EpisodiosAnime", num: "episodionumero", kanji: "kanji", titles: [["es", "españa"], ["es-419", "ALatina"], ["es-419", "hisp"]], season: /Temporada\s+(\d+)/i,
    desc: (s, n) => `episodio de ${s}${n}`, se: (s, e) => `temporada ${s}, episodio ${e}`, ov: o => `episodio ${o}` },
};
const args = process.argv.slice(2), dry = args.includes("--dry"), LG = args[0], C = CFG[LG], S = args.find(a => /^Q\d+$/.test(a));
const PAGES = args.slice(1).filter(a => !/^Q\d+$/.test(a) && !a.startsWith("--")); if (!C || !S || !PAGES.length) throw new Error("fr|it|es, series QID and pages?");
const T = new Date().toLocaleDateString("sv-SE"), sleep = ms => new Promise(r => setTimeout(r, ms));
const fold = s => (s || "").normalize("NFKC").replace(/[\s\p{P}\p{S}]/gu, "").toLowerCase();
const plain = s => (s || "").replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/g, "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "")
  .replace(/\{\{ruby-ja\|([^{}|]*)\|[^{}]*\}\}/gi, "$1")
  .replace(/\{\{(?:lang|langue|japonais|nihongo|nowrap)\|(?:[^{}|]*\|)?([^{}|]*)[^{}]*\}\}/gi, "$1")
  // ordinals are templates on frwiki: {{1re|partie}} reads "1re partie"
  .replace(/\{\{(\d+(?:er|re|e|ers|res|es))(?:\|([^{}|]*))?\}\}/g, (m, o, w) => w ? `${o} ${w}` : o).replace(/\{\{[^{}]*\}\}/g, "")
  .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/'''?/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
// Detective Conan's frwiki pages add the manga files and the length: "(files : 62-67/tome : 7)", "(épisode spécial de 2 heures)", " -"
const tidy = s => s.replace(/(\s*\((?:files?\s*:|épisode spécial|tomes?\s*:)[^)]*\))+/gi, "").replace(/\s+[-–]\s*$/, "").trim();
const E = [], esc = C.tpl.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
for (const arg of PAGES) { const [title, fixed] = arg.split("@");
  const j = await (await fetch(`https://${LG}.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&redirects=1&format=json&formatversion=2&titles=${encodeURIComponent(title)}`)).json(); await sleep(1500);
  const p = j.query.pages[0]; if (p.missing) { console.log("missing", title); continue; }
  const w = p.revisions[0].slots.main.content; let season = fixed ? +fixed : null;
  for (const part of w.split(new RegExp(`(?=^==[^=].*$)|(?=\\{\\{\\s*${esc}\\s*\\n)`, "mi"))) {
    const hd = part.match(/^==\s*(.*?)\s*==/); if (hd && !fixed) { const m = plain(hd[1]).match(C.season); if (m) season = +m[1]; continue; }
    if (!new RegExp(`^\\{\\{\\s*${esc}`, "i").test(part)) continue;
    const f = {}; for (const m of part.matchAll(/^\s*\|\s*([^=|\n]+?)\s*=(.*)$/gm)) f[m[1].trim().toLowerCase()] ||= m[2].trim();
    const n = +(f[C.num.toLowerCase()] || "").match(/\d+/)?.[0]; if (!n) continue;
    const t = {}; for (const [lg, fld] of C.titles) { const v = tidy(plain(f[fld.toLowerCase()])); if (v) t[lg] = v; }
    // eswiki's Reborn! writes both dubs into one field: "¿¡Qué!? … (LA)<br />¿¡Qué!? … (ES)"
    if (LG === "es" && !Object.keys(t).length) for (const m of plain(f["título"] || f["titulo"] || "").matchAll(/(.+?)\s*\((LA|ES)\)/g)) t[m[2] === "ES" ? "es" : "es-419"] = tidy(m[1].trim());
    if (Object.keys(t).length) E.push({ n, s: season, t, kanji: plain(f[C.kanji.toLowerCase()]), page: p.title }); } }
// pages that overlap (eswiki splits Detective Conan by episodes and by seasons) give an entry twice: keep the first
{ const seen = new Set(); const keep = E.filter(e => { const k = `${e.n}|${fold(e.kanji) || fold(Object.values(e.t)[0])}`; if (seen.has(k)) return false; seen.add(k); return true; }); E.length = 0; E.push(...keep); }
const nums = E.map(e => e.n), overall = new Set(nums).size === nums.length, LGS = C.titles.map(x => x[0]);
const [info] = await sparql(`SELECT ?l ?en WHERE { OPTIONAL { wd:${S} rdfs:label ?l FILTER(LANG(?l) = "${LG}") } OPTIONAL { wd:${S} rdfs:label ?en FILTER(LANG(?en) = "en") } }`);
const W = await sparql(`SELECT ?e ?ja ?ll ?dd ?sn ?n ?o WHERE { ?e wdt:P179 wd:${S} . FILTER NOT EXISTS { ?e wdt:P31 wd:Q3464665 }
    OPTIONAL { ?e rdfs:label ?ja FILTER(LANG(?ja) = "ja") } OPTIONAL { ?e rdfs:label ?ll FILTER(LANG(?ll) IN (${LGS.map(x => `"${x}"`).join(", ")})) }
    OPTIONAL { ?e schema:description ?dd FILTER(LANG(?dd) IN (${LGS.map(x => `"${x}"`).join(", ")})) }
    OPTIONAL { ?e p:P4908 ?st . ?st pq:P1545 ?n ; ps:P4908 ?sea . ?sea p:P179 ?ss . ?ss ps:P179 wd:${S} ; pq:P1545 ?sn }
    OPTIONAL { ?e p:P179 ?os . ?os ps:P179 wd:${S} ; pq:P1545 ?o } }`, { fresh: true });
const items = {}; for (const b of W) { const q = b.e.split("/").pop(); const it = items[q] ||= { q, ja: b.ja, l: {}, d: {}, se: new Set() };
  if (b.ll) it.l[b["ll"].lang || ""] = b.ll; if (b.sn && b.n) it.se.add(`${+b.sn}.${+b.n}`); if (b.o) it.o = +b.o; }
// the language of each label and description: the query service gives plain strings, so ask again per language
for (const lg of LGS) for (const b of await sparql(`SELECT ?e ?l ?d WHERE { ?e wdt:P179 wd:${S} . OPTIONAL { ?e rdfs:label ?l FILTER(LANG(?l) = "${lg}") } OPTIONAL { ?e schema:description ?d FILTER(LANG(?d) = "${lg}") } }`, { fresh: true })) {
  const it = items[b.e.split("/").pop()]; if (!it) continue; if (b.l) it.l[lg] = b.l; if (b.d) it.d[lg] = b.d; }
const byJa = {}, byNum = {}; for (const it of Object.values(items)) { if (it.ja) (byJa[fold(it.ja)] ||= []).push(it);
  const k = overall ? it.o : it.se.size === 1 ? [...it.se][0] : null; if (k) (byNum[k] ||= []).push(it); }
const key = e => overall ? e.n : `${e.s}.${e.n}`;
const cmp = E.map(e => { const c = byNum[key(e)]; return c?.length === 1 && c[0].ja && e.kanji ? fold(c[0].ja) === fold(e.kanji) : null; }).filter(v => v !== null);
const trust = cmp.length >= 5 && cmp.filter(Boolean).length / cmp.length >= 0.8;
const kanjiN = {}; for (const e of E) if (e.kanji) kanjiN[fold(e.kanji)] = (kanjiN[fold(e.kanji)] || 0) + 1;
const out = [], notes = {}, note = (k, v) => (notes[k] ||= []).push(v), done = new Set(), seriesL = info?.l || info?.en;
const hasJa = e => e.kanji && byJa[fold(e.kanji)]?.length === 1;
for (const e of [...E.filter(hasJa), ...E.filter(e => !hasJa(e))]) {
  if (e.kanji && kanjiN[fold(e.kanji)] > 1) { note("Japanese title twice on the pages", `${e.n} ${Object.values(e.t)[0]}`); continue; }
  let it = hasJa(e) ? byJa[fold(e.kanji)][0] : null, how = "ja";
  if (!it) { const c = byNum[key(e)]; if (c?.length === 1 && trust && !(c[0].ja && e.kanji && fold(c[0].ja) !== fold(e.kanji))) { it = c[0]; how = "number"; } }
  if (!it) { note("no match", `${e.page} ${e.s ?? ""}.${e.n} ${Object.values(e.t)[0]}`); continue; } if (done.has(it.q)) { note("item matched twice", it.q); continue; } done.add(it.q);
  const num = it.se.size === 1 ? ` (${C.se(...[...it.se][0].split("."))})` : it.o ? ` (${C.ov(it.o)})` : "";
  for (const [lg, v] of Object.entries(e.t)) {
    if (it.l[lg]) { if (fold(it.l[lg]) !== fold(v)) note(`has another ${lg} label`, `${it.q} "${it.l[lg]}" / "${v}"`); continue; }
    if (/"|\{|\}|\[|\]|\|/.test(v)) { note("markup or quotes", `${it.q} ${v}`); continue; }
    // itwiki gives TV and home video title in one field: "Un legame molto stretto / Sopravvivi! …" => label + alias
    const [v1, v2] = v.split(" / ").length === 2 ? v.split(" / ").map(x => x.trim()) : [v, null];
    out.push(`${it.q}|L${lg}|"${v1}"`); if (v2 && v2 !== v1) out.push(`${it.q}|A${lg}|"${v2}"`); if (!it.d[lg]) out.push(`${it.q}|D${lg}|"${C.desc(seriesL, num)}"`); }
  note(`by ${how}`, it.q); }
console.log(`${LG} ${S} ${info?.en}: entries ${E.length} (${overall ? "overall" : "per season"} numbers) | items ${Object.keys(items).length} | numbers agree ${cmp.filter(Boolean).length}/${cmp.length} | labels ${out.filter(l => /\|L[a-z0-9-]+\|/.test(l)).length}`);
for (const [k, v] of Object.entries(notes)) console.log(`  ${k} ${v.length}: ${v.slice(0, 5).join("; ")}`);
if (!dry && out.length) { const f = new URL(`../_data/QuickStatements/backlog/${T}_wiki-episode-labels-${LG}-${S}.txt`, import.meta.url);
  fs.writeFileSync(f, [`${info?.en}: ${{ fr: "French", it: "Italian", es: "Spanish" }[LG]} episode titles as ${{ fr: "French", it: "Italian", es: "Spanish" }[LG]} Wikipedia's episode list gives them, matched by the Japanese title or the number`, ...out].join("\n") + "\n"); console.log("written", out.length); }
