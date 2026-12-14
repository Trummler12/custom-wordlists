// The fan wiki's page as Fandom article ID (P6262) on episode items that exist without it: the character CREATEs source a
// character's anime debut to its episode by that ID, so the IDs go first (Trummler, 2026-12-07: what the characters link to is
// built before them). Matched by the title (the box's against the item's en label or alias), else the overall number (P179
// the series + P1545, or P4908 the series itself + P1545, as on Hunter × Hunter), else the first air date (P577), each only
// where it is unique on both sides. Only items that are episodes: the seasons carry P179 + P1545 too (Vinland Saga's
// "season 1" would have taken "Episode 1"). Wikidata's dates are often a day off (late-night airings), so the date comes last.
//   node episode-wiki-ids.mjs <key> [--dry]      (wikis: manga-wikis.mjs; `episodeCat`, `episodeTitle`, `numField`, `dateField`, `titleField`)
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs"; import { WIKIS } from "./manga-wikis.mjs";
const KEY = process.argv[2], CFG = WIKIS[KEY], dry = process.argv.includes("--dry"), T = new Date().toLocaleDateString("sv-SE");
const PFX = CFG.prefix + ":", sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async q => { for (let i = 0; ; i++) { try { return await (await fetch(`https://${CFG.host}/api.php?format=json&${q}`, { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } })).json(); }
  catch (e) { if (i > 3) throw e; await sleep(3000); } } };
const titles = []; let cont = "";
do { const j = await api(`action=query&list=categorymembers&cmtitle=${encodeURIComponent(CFG.episodeCat || "Category:Episodes")}&cmlimit=500&cmnamespace=0${cont}`);
  titles.push(...j.query.categorymembers.map(m => m.title)); cont = j.continue ? "&" + new URLSearchParams(j.continue).toString() : ""; } while (cont);
// the box: title, number and first air date (the Japanese one where the box tells them apart)
const re = new RegExp(CFG.episodeTitle || "^Episode (\\d+)$");
const DATE = CFG.dateField ? [CFG.dateField] : ["(?:jp|ja|japanese)[ _]air[ _]?date", "air[ _]?date[ _]?\\(?(?:ja|jp|japan)\\w*\\)?", "original[ _]air[ _]?date", "air[ _]?date", "airdate", "aired", "release[ _]?date"];
const TITLE = CFG.titleField || "ep[ _]?title|episode[ _]?title|english[ _]?title|title|name";
const day = t => { const c = (t || "").replace(/<[^>]*>|\{\{[^}]*\}\}|\[\[|\]\]|\(.*?\)/g, " ").replace(/(\d+)\s*(st|nd|rd|th)\b/g, "$1").trim();
  const m = c.match(/(\d{4})-(\d\d)-(\d\d)/); if (m) return m.slice(1).join("-");
  const d = new Date(c.split(/\n|<br|;|\//)[0] + " UTC"); return isNaN(d) ? null : d.toISOString().slice(0, 10); };
// titles compared folded: case, accents, punctuation and "×" against "x" do not count
const fold = s => (s || "").replace(/<[^>]*>|''+|\[\[[^\]|]*\||\[\[|\]\]/g, "").normalize("NFKD").replace(/×/g, "x").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
const byNum = {}, byDay = {}, byTitle = {};
for (let k = 0; k < titles.length; k += 50) { const j = await api(`action=query&prop=revisions&rvprop=content&rvsection=0&titles=${encodeURIComponent(titles.slice(k, k + 50).join("|"))}`);
  for (const p of Object.values(j.query.pages)) { const w = p.revisions?.[0]?.["*"] || "";
    const f = name => (w.match(new RegExp(`\\|\\s*(?:${name})\\s*=([^\\n|]*)`, "i")) || [])[1]?.trim();
    const n = CFG.numField ? +(f(CFG.numField) || "").match(/\d+/)?.[0] : +(p.title.match(re) || [])[1];
    if (n) (byNum[n] ||= []).push(p.title);
    // the box's title, and the page title where it is a name (Detective Conan's "A Car Carrying a Time Bomb")
    for (const tt of new Set([fold(f(TITLE)), re.test(p.title) ? "" : fold(p.title.replace(/\s*\([^)]*\)$/, ""))])) if (tt.length > 2) (byTitle[tt] ||= []).push(p.title);
    for (const d of DATE) { const v = day(f(d)); if (v) { (byDay[v] ||= []).push(p.title); break; } } }
  await sleep(300); }
// the series' episodes on Wikidata
const rows = await sparql(`SELECT ?e (SAMPLE(?n1) AS ?n) (MIN(?d) AS ?day) (SAMPLE(?v) AS ?id) (GROUP_CONCAT(DISTINCT ?l; SEPARATOR="\\t") AS ?ls) WHERE {
  ?e wdt:P179 wd:${CFG.anime} ; wdt:P31/wdt:P279* wd:Q1983062 .
  OPTIONAL { ?e p:P179 [ ps:P179 wd:${CFG.anime} ; pq:P1545 ?a ] } OPTIONAL { ?e p:P4908 [ ps:P4908 wd:${CFG.anime} ; pq:P1545 ?b ] } BIND(COALESCE(?a, ?b) AS ?n1)
  OPTIONAL { ?e rdfs:label|skos:altLabel ?l FILTER(LANG(?l) = "en") }
  OPTIONAL { ?e wdt:P577 ?d } OPTIONAL { ?e wdt:P6262 ?v FILTER(STRSTARTS(?v, "${PFX}")) } } GROUP BY ?e`, { fresh: true });
const L = [`${CFG.name}: the franchise's fan wiki page for each episode of the anime, matched by the episode's title, number or first air date`];
const note = {}, n = (k, x) => (note[k] ||= []).push(x);
const wdNum = {}, wdDay = {}, wdTitle = {};
for (const r of rows) { if (r.n) (wdNum[r.n] ||= []).push(r); if (r.day) (wdDay[r.day.slice(0, 10)] ||= []).push(r);
  r.tt = [...new Set((r.ls || "").split("\t").map(fold).filter(x => x.length > 2))]; for (const t of r.tt) (wdTitle[t] ||= []).push(r); }
const used = new Set();
for (const r of rows) { const q = r.e.split("/").pop();
  if (r.id) { n("has the ID", q); continue; }
  let page = null, how = "";
  const tt = r.tt.find(t => wdTitle[t].length === 1 && byTitle[t]?.length === 1);
  if (tt) { page = byTitle[tt][0]; how = "title"; }
  else if (r.n && wdNum[r.n].length === 1 && byNum[+r.n]?.length === 1) { page = byNum[+r.n][0]; how = "number"; }
  else if (r.day && wdDay[r.day.slice(0, 10)].length === 1 && byDay[r.day.slice(0, 10)]?.length === 1) { page = byDay[r.day.slice(0, 10)][0]; how = "date"; }
  if (!page) { n("no unique match", `${q} ${(r.ls || "").split("\t")[0]}`); continue; }
  if (used.has(page)) { n("page matched twice", page); continue; } used.add(page);
  n("by " + how, q); L.push(`${q}|P6262|"${PFX}${page.replace(/ /g, "_")}"`); }
console.log(`${KEY}: wiki pages ${titles.length} (numbered ${Object.keys(byNum).length}, titled ${Object.keys(byTitle).length}, dated ${Object.keys(byDay).length}) | Wikidata episodes ${rows.length} | IDs ${L.length - 1} | ` + Object.entries(note).map(([k, v]) => `${k} ${v.length}`).join(", "));
if (note["no unique match"]) console.log("  no match, e.g.:", note["no unique match"].slice(0, 6).join("; "));
console.log("  e.g.", L.slice(1, 4).join(" ; "));
if (!dry && L.length > 1) { const f = new URL(`../_data/QuickStatements/backlog/${T}_${KEY}-episode-wiki-ids.txt`, import.meta.url); fs.writeFileSync(f, L.join("\n") + "\n"); console.log("wrote", f.pathname.split("/").pop()); }
