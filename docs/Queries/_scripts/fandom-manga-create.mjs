// The characters a manga franchise's fan wiki has and Wikidata lacks (Trummler, 2026-12-07: after the debuts for existing items,
// the missing characters): every page of the wiki's character category whose box names the first chapter. Each becomes an
// item sourced to the work itself: P1441 the manga and P4584 the manga, both referenced to that chapter (S248 the manga, S792
// the chapter, the model of the debut sweeps); the wiki page goes in as the identifier (P6262). Class: fictional human where
// the box's race / species says Human, else fictional character. Labels: en the page title (its disambiguation bracket off),
// ja the box's kanji where it has one. Left out: a page whose name another page or an existing item already carries (by the
// wiki ID, or a character item with that en label or alias, tied to the franchise or not), and a bracketed name whose bare form
// is taken (two characters must not share label and description).
//   node fandom-manga-create.mjs <key> [--dry]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs"; import { WIKIS } from "./manga-wikis.mjs"; import { heightOf, heightLines } from "./manga-heights.mjs";
const KEY = process.argv[2], CFG = WIKIS[KEY];
if (!CFG || CFG.strip) { console.error("key? (not the strip)"); process.exit(1); }
const ANIME = process.argv.includes("--anime"), dry = process.argv.includes("--dry"), sleep = ms => new Promise(r => setTimeout(r, ms)), UA = { "User-Agent": "wordlists-analysis/1.0 (research script)" };
const api = async q => { for (let a = 0; ; a++) { try { return await (await fetch(`https://${CFG.host}/api.php?format=json&${q}`, { headers: UA, signal: AbortSignal.timeout(60000) })).json(); } catch (e) { if (a >= 4) throw e; await sleep(4000 * (a + 1)); } } };
const PFX = CFG.prefix + ":", PAGE = `https://${CFG.host}/wiki/`, T = new Date().toLocaleDateString("sv-SE");
// (`cat`: one category or several; the Hunter × Hunter Wiki sorts its characters only by sex)
const titles = [];
for (const cat of [].concat(CFG.cat || "Category:Characters")) { let cont = "";
  do { const j = await api(`action=query&list=categorymembers&cmtitle=${encodeURIComponent(cat)}&cmlimit=500&cmnamespace=0${cont}`);
    titles.push(...j.query.categorymembers.map(m => m.title).filter(t => !titles.includes(t))); cont = j.continue ? "&" + new URLSearchParams(j.continue).toString() : ""; } while (cont); }
const W = {};
for (let k = 0; k < titles.length; k += 50) { let c = "";
  do { const j = await api(`action=query&prop=revisions&rvprop=content&rvslots=main&rvsection=0&titles=${encodeURIComponent(titles.slice(k, k + 50).join("|"))}${c}`);
    for (const p of Object.values(j.query.pages)) if (p.revisions) W[p.title] = p.revisions[0].slots.main["*"] || "";
    c = j.continue ? "&" + new URLSearchParams(j.continue).toString() : ""; } while (c);
  await sleep(300); }
const field = (w, f) => (w.match(new RegExp("^\\s*\\|\\s*(?:" + f + ")\\s*=[ \\t]*(.*)$", "im")) || [])[1]?.trim() || "";
// the chapter, read as fandom-manga-debuts.mjs reads it
const WORD = { One: 1, Two: 2, Three: 3, Four: 4, Five: 5, Six: 6, Seven: 7, Eight: 8, Nine: 9, Ten: 10 };   // "[[Chapter One: Boredom]]" (Death Note)
const chapter = v => { const wm = v.match(/\bChapter (One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten)\b/); return wm ? String(WORD[wm[1]]) : (v.match(/\[\[\s*Chapter\s+(-?\d+)\s*[\]|]/i) || v.match(/\bChapter\s+(-?\d+)\b/i) || v.match(/^\[\[[^\]|]*\|\s*(\d+)\s*\]\]\s*$/) || v.match(/^(\d+)\s*$/) || [])[1]; };
const CJK = /^[぀-ヿ㐀-鿿豈-﫿ー・＝=\s]+$/;
// ("kanji = {{Ruby|緑|みどり}}{{Ruby|谷|や}}…": the base text; "japanese name = 江戸川 コナン <small>(Alias)</small>": the name only)
const kanji = w => { for (const f of ["kanji", "kanjikana", "kana", "japanese", "japanese name", "jname", "jpname", "name \\(kanji\\)", "japanese_name"]) {
    const v = field(w, f).replace(/<ref[\s\S]*?(<\/ref>|\/>)/g, "").replace(/\{\{Ruby\|([^|}]*)\|[^}]*\}\}/gi, "$1").split(/<|\(|（|,|;/)[0].replace(/\{\{[^}]*\}\}|\[\[|\]\]|'''?/g, "").trim();
    if (v && CJK.test(v)) return v.replace(/\s+/g, ""); } return ""; };
const cand = [], notes = {}, note = (k, v) => (notes[k] ||= []).push(v);
// `chapterPage` (Dragon Ball): the field links the chapter by title, its page has the number and says which manga it is in
const CH = {};
if (CFG.chapterPage) { const link = v => (v.match(/\[\[([^\]|#]+)/) || [])[1]?.trim();
  const ts = [...new Set(Object.values(W).map(w => link(field(w, CFG.field || "manga[ _]debut").replace(/^"/, ""))).filter(Boolean))];
  for (let k = 0; k < ts.length; k += 50) { const j = await api(`action=query&redirects=1&prop=revisions&rvprop=content&rvslots=main&rvsection=0&titles=${encodeURIComponent(ts.slice(k, k + 50).join("|"))}`);
    const red = Object.fromEntries([...(j.query?.normalized || []), ...(j.query?.redirects || [])].map(r => [r.from, r.to]));
    const got = Object.fromEntries(Object.values(j.query?.pages || {}).map(p => [p.title, p.revisions?.[0]?.slots?.main?.["*"] || ""]));
    for (const t of ts.slice(k, k + 50)) { let x = t; for (let i = 0; red[x] && i < 4; i++) x = red[x]; const c = got[x] || "";
      CH[t] = { num: (c.match(/^\s*\|\s*chapter\s*=\s*(\d+)/im) || [])[1], skip: CFG.only && !new RegExp(CFG.only).test(c.slice(0, 3000)) }; }
    await sleep(300); } }
// groups the character category also holds ("Murasaki Brothers", "Kendo Students", "Students at the Kendo Tournament"): not
// one character; `skip`: other pages a wiki keeps apart (Dragon Ball's "Future Bulma", a version of Bulma)
const GROUP = /\b(Students|Members|Brothers|Sisters|Twins|Thugs|Team|Sidekicks|Henchmen|Followers|Men|Soldiers|Guards|Villagers|Citizens)$|^Students\b/;
for (const [t, w] of Object.entries(W)) { if (/\//.test(t)) continue;
  if (GROUP.test(t.replace(/\s*\([^)]*\)$/, ""))) { note("a group", t); continue; }
  if (CFG.skip && new RegExp(CFG.skip).test(t)) { note("left by the config", t); continue; }
  const v = field(w, CFG.field || "manga[ _]debut"), cp = CFG.chapterPage && CH[(v.replace(/^"/, "").match(/\[\[([^\]|#]+)/) || [])[1]?.trim()];
  if (cp?.skip) { note("a chapter of another manga", t); continue; }
  const ch = cp ? cp.num : v && chapter(v);
  // animeIn: one field for both ("debut = '''Manga''': [[Chapter 20|…]]<br>'''Anime''': [[Episode 6|…]]", YuYu Hakusho)
  const a = CFG.animeIn ? field(w, CFG.animeIn).split(/'*Anime'*\s*:/i)[1] || "" : field(w, CFG.animeField || "anime[ _]?debut|debutanime"), ep = (a.match(/\[\[([^\]|#]+)/) || [])[1]?.trim();
  // --anime: the characters without a manga debut, by their first episode ("anime debut = [[Episode 1]]")
  if (ANIME) { if (ch || (v && !/^\s*(N\/A|none|-)?\s*$/i.test(v))) continue;
    if (!ep) { note(a ? "anime field without a link" : "no anime debut", t); continue; }
    cand.push({ page: t, en: t.replace(/\s*\([^)]*\)$/, ""), ja: kanji(w), ch: 0, ep, human: /\bhuman\b/i.test(field(w, "race|species")), h: heightOf(KEY, w) }); continue; }
  if (!ch) { note(v ? "field without a chapter" : "no manga debut", t); continue; }
  if (CFG.exclude && new RegExp(CFG.exclude, "i").test(v)) { note("a debut in another work", t); continue; }
  const human = /\bhuman\b/i.test(field(w, "race|species"));
  cand.push({ page: t, en: t.replace(/\s*\([^)]*\)$/, ""), ja: kanji(w), ch, ep, human, h: heightOf(KEY, w) }); }
// --anime: the episode by its page (redirects followed) and only where an item carries that page as ID, on Wikidata or in a
// CREATE batch waiting in the root or backlog (then the line is a placeholder for resolve-id.mjs, the batch a POST of it)
const EP = {};
// (manga mode: the anime debut too, as "present in work" the anime sourced to that episode; a manga character whose episode
// has no item yet keeps its manga lines only, and the run says so: the episodes belong first)
{ const ts = [...new Set(cand.map(c => c.ep).filter(Boolean))];
  for (let k = 0; k < ts.length; k += 50) { const j = await api(`action=query&redirects=1&titles=${encodeURIComponent(ts.slice(k, k + 50).join("|"))}`);
    const red = Object.fromEntries([...(j.query?.normalized || []), ...(j.query?.redirects || [])].map(r => [r.from, r.to]));
    for (const t of ts.slice(k, k + 50)) { let x = t; for (let i = 0; red[x] && i < 4; i++) x = red[x]; EP[t] = x; } await sleep(300); }
  // with the episode's series: Dragon Ball's characters debut in four series, "present in work" is the debut's
  const have = new Map((await sparql(`SELECT ?v (SAMPLE(?s) AS ?ser) WHERE { ?i wdt:P6262 ?v FILTER(STRSTARTS(?v, "${PFX}")) OPTIONAL { ?i wdt:P179 ?s } } GROUP BY ?v`, { fresh: true })).map(b => [b.v, b.ser?.split("/").pop()]));
  const Q = new URL("../_data/QuickStatements/", import.meta.url), waiting = new Map(), onItem = {};
  // waiting: a CREATE's ID (its series from the block's P179), or one a batch adds to an existing episode (`<key>-episode-wiki-ids`:
  // the item's series from Wikidata); with the batch's PRE index, which names this batch's POST
  for (const d of ["", "backlog/"]) for (const f of fs.readdirSync(new URL(d, Q)).filter(f => /\.txt$/.test(f))) {
    const pre = f.match(/_PRE(\d)\.txt$/)?.[1] || "n"; let ser = null;
    for (const l of fs.readFileSync(new URL(d + f, Q), "utf8").split(/\r?\n/)) { if (l === "CREATE") ser = null;
      const s = l.match(/^LAST\|P179\|(Q\d+)/); if (s) ser = s[1];
      const m = l.match(new RegExp(`^(LAST|Q\\d+)\\|P6262\\|"(${PFX}[^"]+)"`)); if (!m) continue;
      waiting.set(m[2], { pre, series: m[1] === "LAST" ? ser : null }); if (m[1] !== "LAST") onItem[m[2]] = m[1]; } }
  const qs = [...new Set(Object.values(onItem))];
  for (let k = 0; k < qs.length; k += 200) for (const b of await sparql(`SELECT ?i (SAMPLE(?s) AS ?ser) WHERE { VALUES ?i { ${qs.slice(k, k + 200).map(q => "wd:" + q).join(" ")} } ?i wdt:P179 ?s } GROUP BY ?i`, { fresh: true })) {
    const q = b.i.split("/").pop(); for (const [v, x] of Object.entries(onItem)) if (x === q) waiting.get(v).series = b.ser.split("/").pop(); }
  for (let i = cand.length - 1; i >= 0; i--) { if (!cand[i].ep) continue; const v = PFX + EP[cand[i].ep].replace(/ /g, "_");
    if (have.has(v)) { cand[i].epId = v; cand[i].epSeries = have.get(v); } else if (waiting.has(v)) { const w = waiting.get(v); cand[i].epId = v; cand[i].waits = w.pre; cand[i].epSeries = w.series || undefined; }
    else if (ANIME) { note("episode without an item", `${cand[i].page}: ${cand[i].ep}`); cand.splice(i, 1); } else note("anime debut episode without an item", `${cand[i].page}: ${cand[i].ep}`); } }
// what Wikidata has: the wiki's IDs, and character items by en label or alias
const ids = new Set((await sparql(`SELECT ?v WHERE { ?i wdt:P6262 ?v FILTER(STRSTARTS(?v, "${PFX}")) }`, { fresh: true })).map(b => decodeURIComponent(b.v.slice(PFX.length)).replace(/_/g, " ")));
const names = [...new Set(cand.map(c => c.en))], taken = {};
for (let k = 0; k < names.length; k += 80) for (const b of await sparql(`SELECT ?n ?i ?d WHERE { VALUES ?n { ${names.slice(k, k + 80).map(x => JSON.stringify(x) + "@en").join(" ")} } ?i rdfs:label|skos:altLabel ?n ; wdt:P31/wdt:P279* wd:Q95074 .
    OPTIONAL { ?i schema:description ?d FILTER(LANG(?d) = "en") } OPTIONAL { VALUES ?w { wd:${CFG.franchise} wd:${CFG.manga} wd:${CFG.anime} } ?i wdt:P1441|wdt:P8345 ?w BIND(1 AS ?tie) } }`, { fresh: true }))
  // only the franchise's own (by tie or description): Naruto's Ino does not stop Bleach's Ino, the descriptions differ
  if (b.tie || new RegExp(CFG.desc || CFG.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(b.d || "")) (taken[b.n] ||= []).push(`${b.i.split("/").pop()} ${b.d || ""}`);
// near names: the franchise's character items by ja label, or by an en label or alias close to the page's name (Hunter ×
// Hunter's "Leorio Paradinight" is "Leorio Paladiknight" on Wikidata): same first name and at most a fifth of the letters apart
const near = {}, fold = s => (s || "").normalize("NFKD").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
const lev = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
const tied = await sparql(`SELECT ?i ?l WHERE { VALUES ?w { wd:${CFG.franchise} wd:${CFG.manga} wd:${CFG.anime} } ?i wdt:P1441|wdt:P8345 ?w ; wdt:P31/wdt:P279* wd:Q95074 ; rdfs:label|skos:altLabel ?l FILTER(LANG(?l) IN ("en", "ja", "mul")) }`, { fresh: true });
for (const c of cand) { const f = fold(c.en), first = fold(c.en.split(" ")[0]);
  const hit = tied.find(b => (c.ja && fold(b.l) === fold(c.ja)) || (fold(b.l.split(" ")[0]) === first && Math.abs(fold(b.l).length - f.length) <= 3 && lev(fold(b.l), f) <= Math.floor(f.length / 5)));
  if (hit && !taken[c.en]) near[c.page] = `${hit.i.split("/").pop()} ${hit.l}`; }
const count = {}; for (const c of cand) count[c.en] = (count[c.en] || 0) + 1;
// two pages with one kanji (Kingdom's two 里典, a title): no ja label for either, label + description would clash
const jaCount = {}; for (const c of cand) if (c.ja) jaCount[c.ja] = (jaCount[c.ja] || 0) + 1;
const jaOf = async q => (await sparql(`SELECT ?l WHERE { wd:${q} rdfs:label ?l FILTER(LANG(?l) = "ja") }`))[0]?.l;
const mangaJa = await jaOf(CFG.manga);
// descriptions in more languages (patterned, no source needed), with the manga's own label there ("Detektiv Conan"), else the
// en name
const LANG = { de: t => `fiktive Figur aus ${t}`, fr: t => `personnage de fiction de ${t}`, es: t => `personaje ficticio de ${t}`,
  it: t => `personaggio immaginario di ${t}`, pt: t => `personagem fictícia de ${t}`, nl: t => `personage uit ${t}` };
// the work's name per language: the manga's label, else the franchise's, else the anime's (Detective Conan's manga has no de
// label, and "fiktive Figur aus Case Closed" is no German); the en name only where none of them has one
const mangaL = {}; for (const w of [CFG.anime, CFG.franchise, CFG.manga].filter(Boolean))
  for (const b of await sparql(`SELECT ?g ?l WHERE { wd:${w} rdfs:label ?l BIND(LANG(?l) AS ?g) FILTER(?g IN ("de", "fr", "es", "it", "pt", "nl")) }`)) mangaL[b.g] = b.l;
const L = [`${CFG.name}: characters the franchise's fan wiki has and Wikidata lacked, each sourced to the chapter it first appears in`];
let made = 0; const out = [];
for (const c of cand.sort((a, b) => +a.ch - +b.ch || a.en.localeCompare(b.en))) {
  if (ids.has(c.page)) { note("has an item (wiki ID)", c.page); continue; }
  if (taken[c.en]) { note("a character item has the name", `${c.en}: ${taken[c.en][0].slice(0, 60)}`); continue; }
  if (count[c.en] > 1) { note("two pages, one name", c.page); continue; }
  if (near[c.page]) { note("close to an item of the franchise", `${c.page} ~ ${near[c.page]}`); continue; }
  if (/^Unnamed\b/i.test(c.en)) { note("no name", c.page); continue; }
  const work = ANIME ? (c.epSeries || CFG.anime) : CFG.manga, first = ANIME ? `ID:P6262:${c.epId}` : CFG.manga, src = ANIME ? `|S248|${first}` : `|S248|${CFG.manga}|S792|"${c.ch}"`;
  L.push("CREATE", `LAST|Len|"${c.en}"`, `LAST|Den|"fictional character from ${CFG.name}"`, ...Object.entries(LANG).map(([g, f]) => `LAST|D${g}|"${f(mangaL[g] || CFG.name)}"`));
  if (c.ja && mangaJa && jaCount[c.ja] === 1) L.push(`LAST|Lja|"${c.ja}"`, `LAST|Dja|"${mangaJa}の登場人物"`);
  L.push(`LAST|P31|${c.human ? "Q15632617" : "Q95074"}`, `LAST|P1441|${work}${src}`, `LAST|P4584|${first}${src}`, `LAST|P6262|"${PFX}${c.page.replace(/ /g, "_")}"`);
  if (!ANIME && c.epId && CFG.anime) L.splice(L.length - 1, 0, `LAST|P1441|${c.epSeries || CFG.anime}|S248|ID:P6262:${c.epId}`);
  // the height where a volume of the manga gives it (manga-heights.mjs), sourced to the manga in the anime variant too
  if (c.h) L.splice(L.length - 1, 0, heightLines("LAST", c.h, CFG.manga, PAGE + encodeURI(c.page.replace(/ /g, "_")), T));
  made++; out.push(`${c.en}${c.ja ? " " + c.ja : ""} (ch. ${c.ch}${c.human ? ", human" : ""})`); }
console.log(`${KEY}: pages ${titles.length} | with a chapter ${cand.length} | CREATE ${made} | ` + Object.entries(notes).map(([k, v]) => `${k} ${v.length}`).join(", "));
for (const o of out.slice(0, 10)) console.log("  + " + o);
for (const [k, v] of Object.entries(notes)) if (!/no manga debut/.test(k)) console.log(`  ${k} : ${v.slice(0, 8).join("; ")}`);
if (ANIME) L[0] = `${CFG.name}: characters of the anime only (no manga debut) the franchise's fan wiki has and Wikidata lacked, each sourced to the episode it first appears in`;
// POST of the highest PRE it waits on ("n": a batch without one, to name by hand)
const pres = [...new Set(cand.map(c => c.waits).filter(Boolean))], waits = !pres.length ? "" : pres.includes("n") ? "n" : String(Math.max(...pres.map(Number)));
if (!dry && made) { const f = new URL(`../_data/QuickStatements/backlog/${T}_${waits ? `POST${waits}_` : ""}${KEY}-${ANIME ? "anime-" : ""}characters-create.txt`, import.meta.url); fs.writeFileSync(f, L.join("\n") + "\n"); console.log("wrote", f.pathname.split("/").pop()); }
