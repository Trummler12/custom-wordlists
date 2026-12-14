// French episode titles from French Wikipedia's episode lists (Deep Research 2026-12-08, `French_Episode_Titles_Anime_1.md`:
// "Liste des épisodes de …" pages with {{Épisode anime | NumeroEpisode | TitreFrançais | TitreKanji | TitreJaponais}}). An
// entry is matched by its Japanese title against the item's ja label (folded), else by its number (overall where the pages
// number through, else season + number, the season from the "Saison n" heading or a "title@n" argument) where the item's ja
// label does not contradict it and the numbers agree on 80 % of the items both sides title. fr labels on items without one,
// with a fr description in Wikidata's numbering where none.
//   node frwiki-episode-labels.mjs <series QID> <frwiki page[@season]> [more pages] [--dry]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const args = process.argv.slice(2), dry = args.includes("--dry"), S = args.find(a => /^Q\d+$/.test(a)), PAGES = args.filter(a => !/^Q\d+$/.test(a) && !a.startsWith("--"));
if (!S || !PAGES.length) throw new Error("series QID and frwiki pages?");
const T = new Date().toLocaleDateString("sv-SE"), sleep = ms => new Promise(r => setTimeout(r, ms));
const fold = s => (s || "").normalize("NFKC").replace(/[\s\p{P}\p{S}]/gu, "").toLowerCase();
// wikitext to plain text: links, bold / italics, refs, notes, small templates ({{lang|ja|…}}, {{japonais|…}} keep their last part)
const plain = s => (s || "").replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/g, "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "")
  .replace(/\{\{(?:lang|langue|japonais|nihongo)\|[^{}|]*\|([^{}|]*)[^{}]*\}\}/gi, "$1")
  // ordinals are templates on frwiki: {{1re|partie}} reads "1re partie"
  .replace(/\{\{(\d+(?:er|re|e|ers|res|es))(?:\|([^{}|]*))?\}\}/g, (m, o, w) => w ? `${o} ${w}` : o).replace(/\{\{[^{}]*\}\}/g, "")
  .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/'''?/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const E = [];
for (const arg of PAGES) { const [title, fixed] = arg.split("@");
  const j = await (await fetch(`https://fr.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&redirects=1&format=json&formatversion=2&titles=${encodeURIComponent(title)}`)).json(); await sleep(1500);
  const p = j.query.pages[0]; if (p.missing) { console.log("missing", title); continue; }
  const w = p.revisions[0].slots.main.content; let season = fixed ? +fixed : null;
  // headings set the season; an entry is the template's field lines up to the next entry or heading
  for (const part of w.split(/(?=^==[^=].*$)|(?=\{\{Épisode anime)/m)) {
    const hd = part.match(/^==\s*(.*?)\s*==/); if (hd && !fixed) { const m = plain(hd[1]).match(/Saison\s+(\d+)/i); if (m) season = +m[1]; continue; }
    if (!part.startsWith("{{Épisode anime")) continue;
    const f = {}; for (const m of part.matchAll(/^\s*\|\s*([^=|\n]+?)\s*=(.*)$/gm)) f[m[1].trim()] ||= m[2].trim();
    // Detective Conan's pages add the manga files and the length: "(files : 62-67/tome : 7)", "(épisode spécial de 2 heures)", " -"
    const n = +(f.NumeroEpisode || "").match(/\d+/)?.[0];
    const fr = plain(f["TitreFrançais"]).replace(/(\s*\((?:files?\s*:|épisode spécial|tomes?\s*:)[^)]*\))+/gi, "").replace(/\s+[-–]\s*$/, "").trim();
    if (n && fr) E.push({ n, s: season, fr, kanji: plain(f.TitreKanji), page: p.title }); } }
const nums = E.map(e => e.n), overall = new Set(nums).size === nums.length;
const [info] = await sparql(`SELECT ?fr ?en WHERE { OPTIONAL { wd:${S} rdfs:label ?fr FILTER(LANG(?fr) = "fr") } OPTIONAL { wd:${S} rdfs:label ?en FILTER(LANG(?en) = "en") } }`);
const W = await sparql(`SELECT ?e ?ja ?fr ?df ?sn ?n ?o WHERE { ?e wdt:P179 wd:${S} . FILTER NOT EXISTS { ?e wdt:P31 wd:Q3464665 }
    OPTIONAL { ?e rdfs:label ?ja FILTER(LANG(?ja) = "ja") } OPTIONAL { ?e rdfs:label ?fr FILTER(LANG(?fr) = "fr") } OPTIONAL { ?e schema:description ?df FILTER(LANG(?df) = "fr") }
    OPTIONAL { ?e p:P4908 ?st . ?st pq:P1545 ?n ; ps:P4908 ?sea . ?sea p:P179 ?ss . ?ss ps:P179 wd:${S} ; pq:P1545 ?sn }
    OPTIONAL { ?e p:P179 ?os . ?os ps:P179 wd:${S} ; pq:P1545 ?o } }`, { fresh: true });
const items = {}; for (const b of W) { const q = b.e.split("/").pop(); const it = items[q] ||= { q, ja: b.ja, fr: b.fr, df: b.df, se: new Set() }; if (b.sn && b.n) it.se.add(`${+b.sn}.${+b.n}`); if (b.o) it.o = +b.o; }
const byJa = {}, byNum = {}; for (const it of Object.values(items)) { if (it.ja) (byJa[fold(it.ja)] ||= []).push(it);
  const k = overall ? it.o : it.se.size === 1 ? [...it.se][0] : null; if (k) (byNum[k] ||= []).push(it); }
const key = e => overall ? e.n : `${e.s}.${e.n}`;
// do the numbers agree? among entries whose number gives one item, both with a Japanese title
const cmp = E.map(e => { const c = byNum[key(e)]; return c?.length === 1 && c[0].ja && e.kanji ? fold(c[0].ja) === fold(e.kanji) : null; }).filter(v => v !== null);
const trust = cmp.length >= 5 && cmp.filter(Boolean).length / cmp.length >= 0.8;
const out = [], notes = {}, note = (k, v) => (notes[k] ||= []).push(v), done = new Set(), seriesFr = info?.fr || info?.en;
// a Japanese title the pages give twice (a recap, a special beside the episode) matches neither entry
const kanjiN = {}; for (const e of E) if (e.kanji) kanjiN[fold(e.kanji)] = (kanjiN[fold(e.kanji)] || 0) + 1;
// title matches first, so a number never takes an item its own title claims
const hasJa = e => e.kanji && byJa[fold(e.kanji)]?.length === 1;
for (const e of [...E.filter(hasJa), ...E.filter(e => !hasJa(e))]) {
  if (e.kanji && kanjiN[fold(e.kanji)] > 1) { note("Japanese title twice on the pages", `${e.n} ${e.fr}`); continue; }
  let it = e.kanji && byJa[fold(e.kanji)]?.length === 1 ? byJa[fold(e.kanji)][0] : null, how = "ja";
  if (!it) { const c = byNum[key(e)]; if (c?.length === 1 && trust && !(c[0].ja && e.kanji && fold(c[0].ja) !== fold(e.kanji))) { it = c[0]; how = "number"; } }
  if (!it) { note("no match", `${e.page} ${e.s ?? ""}.${e.n} ${e.fr}`); continue; } if (done.has(it.q)) { note("item matched twice", `${it.q} ${e.fr}`); continue; } done.add(it.q);
  if (it.fr) { if (fold(it.fr) !== fold(e.fr)) note("has another fr label", `${it.q} "${it.fr}" / "${e.fr}"`); continue; }
  if (/"|\{|\}|\[|\]|\|/.test(e.fr)) { note("markup or quotes", `${it.q} ${e.fr}`); continue; }
  const num = it.se.size === 1 ? `saison ${[...it.se][0].replace(".", ", épisode ")}` : it.o ? `épisode ${it.o}` : "";
  out.push(`${it.q}|Lfr|"${e.fr}"`); if (!it.df) out.push(`${it.q}|Dfr|"épisode de ${seriesFr}${num ? ` (${num})` : ""}"`); note(`by ${how}`, it.q); }
console.log(`${S} ${info?.en}: entries ${E.length} (${overall ? "overall" : "per season"} numbers) | items ${Object.keys(items).length} | numbers agree ${cmp.filter(Boolean).length}/${cmp.length} | fr labels ${out.filter(l => /\|Lfr\|/.test(l)).length}`);
for (const [k, v] of Object.entries(notes)) console.log(`  ${k} ${v.length}: ${v.slice(0, 5).join("; ")}`);
if (!dry && out.length) { const f = new URL(`../_data/QuickStatements/backlog/${T}_frwiki-episode-labels-fr-${S}.txt`, import.meta.url);
  fs.writeFileSync(f, [`${info?.en}: French episode titles as French Wikipedia's episode list gives them, matched by the Japanese title or the number, with French descriptions where missing`, ...out].join("\n") + "\n"); console.log("written", out.length); }
