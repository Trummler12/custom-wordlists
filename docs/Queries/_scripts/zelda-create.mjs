// The Legend of Zelda: items for the most important characters that have none (Trummler, 2026-11-29: the important ones first,
// where the source tells them apart): the Zelda Wiki's Playable Characters and Main Characters trees. Debut and its game item
// come from zelda-first.mjs (_data/zelda/first.json: the earliest released game among the page's codes); names in other
// languages from the page's {{Nomenclature}} table, expanded by the wiki's API (Japanese, German, European French, Spanish and
// Italian, Korean, Chinese). A page whose name an item already carries counts as that character if the item is in the Zelda
// universe or franchise or says Zelda in its description; the rest are namesakes. Model: P31 *video game character*
// (Q1569167), P1080 the Zelda universe (Q1399781), P8345 the franchise (Q126726085), P1441 and P4584 the debut game (sourced
// to the game, P248, and the page).
// all: every character page with a game (_data/zelda/first.json), complete coverage (2026-12-11); every CREATE and every
// matched item gets its page as NIWA article ID (P12253 "zeldawiki:<title>"), labels a description in their language.
//   node zelda-create.mjs [all]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs"; import { names } from "./zelda-names.mjs";
const UA = { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } }, sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async q => { for (let a = 0; ; a++) { try { return await fetch(`https://zeldawiki.wiki/w/api.php?format=json&${q}`, { ...UA, signal: AbortSignal.timeout(60000) }).then(r => r.json()); } catch (e) { if (a >= 5) throw e; await sleep(5000 * (a + 1)); } } };
const T = new Date().toLocaleDateString("sv-SE"), D = JSON.parse(fs.readFileSync(new URL("../_data/zelda/first.json", import.meta.url), "utf8"));
const tree = async root => { const seen = new Set(), pages = new Set(), q = ["Category:" + root];
  while (q.length) { const c = q.shift(); if (seen.has(c)) continue; seen.add(c); let cont = "";
    do { const j = await api(`action=query&list=categorymembers&cmtitle=${encodeURIComponent(c)}&cmlimit=500${cont}`);
      for (const m of j.query.categorymembers) { if (m.ns === 14) q.push(m.title); else if (m.ns === 0) pages.add(m.title); }
      cont = j.continue ? "&cmcontinue=" + encodeURIComponent(j.continue.cmcontinue) : ""; await sleep(250); } while (cont); }
  return pages; };
const ALL = process.argv[2] === "all";
const pages = ALL ? Object.keys(D.games).filter(t => D.games[t].length && D.first[t]) : [...new Set([...await tree("Playable Characters"), ...await tree("Main Characters")])].filter(t => D.games[t]);
// pages an item already carries as its NIWA article ID
const niwa = new Map(); for (const b of await sparql(`SELECT ?i ?v WHERE { ?i wdt:P12253 ?v FILTER(STRSTARTS(?v, "zeldawiki:")) }`, { fresh: true }))
  niwa.set(b.v.slice(10).replace(/_/g, " "), b.i.split("/").pop());
// existing items by en or mul label or alias, among fictional characters
const strip = t => t.replace(/\s*\([^)]*\)$/, ""), have = {};
const V = [...new Set(pages.map(strip))];
for (let k = 0; k < V.length; k += 40) for (const b of await sparql(`SELECT ?l ?i ?d WHERE { VALUES ?l { ${V.slice(k, k + 40).flatMap(t => [JSON.stringify(t) + "@en", JSON.stringify(t) + "@mul"]).join(" ")} }
  ?i rdfs:label|skos:altLabel ?l . FILTER NOT EXISTS { ?i wdt:P31 wd:Q4167410 } OPTIONAL { ?i schema:description ?d FILTER(LANG(?d)="en") } }`, { fresh: true }))
  (have[b.l] ||= new Map()).set(b.i.split("/").pop(), { d: b.d || "", z: false });

// keep the candidates that are characters (any class under character or video game character) or sit in the universe or franchise
{ const qs = [...new Set(Object.values(have).flatMap(m => [...m.keys()]))], keep = new Set();
  for (let k = 0; k < qs.length; k += 100) for (const b of await sparql(`SELECT DISTINCT ?i WHERE { VALUES ?i { ${qs.slice(k, k + 100).map(q => "wd:" + q).join(" ")} } { VALUES ?c { wd:Q95074 wd:Q21192438 wd:Q15632617 wd:Q1569167 } ?i wdt:P31/wdt:P279* ?c } UNION { VALUES ?u { wd:Q1399781 wd:Q20203549 } ?i wdt:P1080 ?u } UNION { VALUES ?fr { wd:Q126726085 wd:Q4803535 } ?i wdt:P8345 ?fr } }`, { fresh: true })) keep.add(b.i.split("/").pop());
  for (const m of Object.values(have)) for (const q of [...m.keys()]) if (!keep.has(q)) m.delete(q);
  for (const [l, m] of Object.entries(have)) if (!m.size) delete have[l];
  // in the Zelda universe or franchise (Hestu has no description)
  const left = [...new Set(Object.values(have).flatMap(m => [...m.keys()]))];
  for (let k = 0; k < left.length; k += 100) for (const b of await sparql(`SELECT DISTINCT ?i WHERE { VALUES ?i { ${left.slice(k, k + 100).map(q => "wd:" + q).join(" ")} } { ?i wdt:P1080 wd:Q1399781 } UNION { ?i wdt:P8345 wd:Q126726085 } }`, { fresh: true }))
    for (const m of Object.values(have)) if (m.has(b.i.split("/").pop())) m.get(b.i.split("/").pop()).z = true; }

// the debut game's item, by en or mul title (earliest of a title shared with a remake), as zelda-first.mjs resolves it
const titles = [...new Set(Object.values(D.info).map(o => o.article).filter(Boolean))], G = {};
for (let k = 0; k < titles.length; k += 40) for (const b of await sparql(`SELECT ?i ?l (MIN(?d) AS ?d0) WHERE { VALUES ?l { ${titles.slice(k, k + 40).flatMap(t => [JSON.stringify(t) + "@en", JSON.stringify(t) + "@mul"]).join(" ")} } ?i rdfs:label|skos:altLabel ?l ; wdt:P31/wdt:P279* wd:Q7889 . OPTIONAL { ?i wdt:P577 ?d } } GROUP BY ?i ?l`, { fresh: true })) {
  const d = b.d0 || "9999"; if (!G[b.l] || d < G[b.l].d) G[b.l] = { q: b.i.split("/").pop(), d }; }
// names: zelda-names.mjs (the table's lang-tagged spans)
const ZELDA = /zelda|hyrule|link|ganon|triforce/i;
const L = [ALL ? "The Legend of Zelda: items for the characters of the series that had none, with their names from the Zelda Wiki's nomenclature tables, their debut game and their Zelda Wiki page"
  : "The Legend of Zelda: items for its playable and main characters that had none, with their names from the Zelda Wiki's nomenclature tables and their debut game"], ids = [], review = [], noGame = [];
for (const t of pages) { const label = strip(t), c = D.first[t], game = c && D.info[c] && G[D.info[c].article];
  const same = [...(have[label] || new Map())].filter(([, o]) => o.z || ZELDA.test(o.d));
  if (niwa.has(t)) continue;
  if (same.length === 1 && ![...niwa.values()].includes(same[0][0])) ids.push(`${same[0][0]}|P12253|"zeldawiki:${t.replace(/ /g, "_")}"`);
  if (same.length >= 1) { if (same.length > 1) review.push(`${t} => ${same.map(([q]) => q).join("/")}`); continue; }
  if (!game) { noGame.push(`${t} <${c ? D.info[c]?.article : "no game"}>`); continue; }
  const n = await names(t); await sleep(300);
  const br = (t.match(/\(([^)]*)\)$/) || [])[1], bx = br ? ` (${br})` : "", page = `https://zeldawiki.wiki/wiki/${encodeURI(t.replace(/ /g, "_"))}`, R = `|S248|${game.q}|S854|"${page}"|S813|+${T}T00:00:00Z/11`;
  const DS = { en: "character in The Legend of Zelda series", de: "Figur aus der Spielreihe The Legend of Zelda", ja: "『ゼルダの伝説』シリーズの登場人物",
    fr: "personnage de la série The Legend of Zelda", es: "personaje de la serie The Legend of Zelda", it: "personaggio della serie The Legend of Zelda",
    ko: "젤다의 전설 시리즈의 등장인물", "zh-hans": "《塞尔达传说》系列中的角色", "zh-hant": "《薩爾達傳說》系列中的角色" };
  L.push("CREATE", `LAST|Len|${JSON.stringify(label)}`, `LAST|Den|${JSON.stringify(DS.en + bx)}`, `LAST|Dde|${JSON.stringify(DS.de + bx)}`);
  for (const [lg, v] of Object.entries(n)) { L.push(`LAST|L${lg}|${JSON.stringify(v)}`); if (lg !== "de") L.push(`LAST|D${lg}|${JSON.stringify(DS[lg] + bx)}`); }
  L.push(`LAST|P12253|"zeldawiki:${t.replace(/ /g, "_")}"`);
  for (const s of ["P31|Q1569167", "P1080|Q1399781", "P8345|Q126726085", `P1441|${game.q}`, `P4584|${game.q}`]) L.push(`LAST|${s}${R}`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_zelda-${ALL ? "all" : "main"}-create.txt`, import.meta.url), L.join("\n") + "\n");
if (ids.length) fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_zelda-niwa-ids.txt`, import.meta.url), ["The Legend of Zelda: Zelda Wiki pages (NIWA article ID) for the series' characters", ...ids].join("\n") + "\n");
console.log("pages", pages.length, "| to create", L.filter(l => l === "CREATE").length, "| game without an item:", noGame.join("; ") || "none", "| several Zelda items:", review.join("; ") || "none");
