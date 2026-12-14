// Super Mario: items for the characters of a Super Mario Wiki list (mario-first.mjs <list> wrote _data/mario/first-<list>.json)
// that have none, the most important first (Trummler, 2026-11-29: the playable ones, then the rest). Each page gives its
// infobox kind (character or species), first_appearance and {{Foreign names}} (Jpn, Ger, Fre, Ita, Spa, Kor, Chi): the labels
// in those languages are attested there. A page whose name an item of any fictional-character class already carries (Bomberman,
// Conker, Rayman, guests from other series) is listed for review, not created. Model: P31 *Mario franchise character* (Q33093124)
// or *fictional species* (Q21192438), P1080 the Super Mario universe, P8345 the Mario franchise, P1441 and P4584 the debut work
// (sourced to the work itself, P248, and the character's page), P8256 the page.
// all: the main list (first.json), every character left (complete coverage, 2026-12-11); a page an item already carries as
// its Super Mario Wiki ID is skipped; every label gets a description in its language.
//   node mario-create.mjs <playable|all|…>
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const UA = { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } }, sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async q => { for (let a = 0; ; a++) { try { return await fetch(`https://www.mariowiki.com/api.php?format=json&${q}`, { ...UA, signal: AbortSignal.timeout(60000) }).then(r => r.json()); } catch (e) { if (a >= 5) throw e; await sleep(5000 * (a + 1)); } } };
const TAG = process.argv[2], T = new Date().toLocaleDateString("sv-SE"), rows = JSON.parse(fs.readFileSync(new URL(`../_data/mario/${TAG === "all" ? "first" : "first-" + TAG}.json`, import.meta.url), "utf8"));
const wid = new Set((await sparql(`SELECT ?v WHERE { ?i wdt:P8256 ?v }`, { fresh: true })).map(b => b.v.replace(/_/g, " ")));
const todo = [...new Map(rows.filter(r => !r.char && !wid.has(r.page)).map(r => [r.page, r])).values()];
// the debut work as the list gives it, resolved like mario-first.mjs did (its items are in the rows)
const workQ = Object.fromEntries(rows.filter(r => r.workQ).map(r => [r.work, r.workQ]));
// works Wikidata titles otherwise (no colon): found by hand
Object.assign(workQ, { "Donkey Kong: Barrel Blast": "Q1241668" });
const clean = s => (s || "").replace(/<ref[\s\S]*?(<\/ref>|\/>)/g, "").replace(/\{\{ruby\|([^|}]*)\|[^}]*\}\}/gi, "$1").replace(/\{\{[^{}]*\}\}/g, "").replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/''+/g, "").replace(/<[^>]+>/g, "").trim();
const LANG = { Jpn: "ja", Ger: "de", Fre: "fr", FreE: "fr", Ita: "it", Spa: "es", SpaE: "es", Kor: "ko", ChiS: "zh-hans", ChiT: "zh-hant" };
console.error(`pages to read: ${todo.length}`);
const info = {};
for (let k = 0; k < todo.length; k += 40) { const j = await api(`action=query&prop=revisions|categories&cllimit=max&rvprop=content&rvslots=main&redirects=1&titles=${encodeURIComponent(todo.slice(k, k + 40).map(r => r.page).join("|"))}`);
  const back = {}; for (const r of j.query.redirects || []) back[r.to] = r.from; for (const n of j.query.normalized || []) back[n.to] = n.from;
  for (const p of Object.values(j.query.pages)) { const w = p.revisions?.[0]?.slots?.main?.["*"] || "", kind = (w.match(/\{\{(\w+) infobox/i) || [])[1]?.toLowerCase() || "?";
    const fn = (w.match(/\{\{Foreign names([\s\S]*?)\n\}\}/i) || [])[1] || "", names = {};
    for (const [, k2, v] of fn.matchAll(/\n\|(\w+)=([^\n]*)/g)) if (LANG[k2] && !names[LANG[k2]]) { const c = clean(v); if (c && !/[|=]/.test(c)) names[LANG[k2]] = c; }
    const fa = (w.match(/^\|first_appearance=([^\n]*)/m) || [])[1] || "", fw = (fa.match(/\[\[([^\]|#]+)/) || [])[1]?.trim() || null;
    // "Articles with unsourced Japanese names" only says no citation was added to the table: the page states the names, and
    // it is the source of the whole item, so they stay (Goombella: Gumbrina, Goomélie, クリスチーヌ)
    const cats = (p.categories || []).map(c => c.title.replace(/^Category:/, ""));
    info[back[p.title] || p.title] = { title: p.title, kind, names, first: fw, guest: cats.includes("Third-party characters") }; }
  await sleep(400); }
console.error(`read ${Object.keys(info).length}`);
// review: an item of any character class (or species) already named like the page
const strip = t => t.replace(/\s*\([^)]*\)$/, "");
const V = [...new Set(todo.map(r => strip(r.page)))], have = {};
for (let k = 0; k < V.length; k += 40) for (const b of await sparql(`SELECT ?l ?i ?d WHERE { VALUES ?l { ${V.slice(k, k + 40).flatMap(t => [JSON.stringify(t) + "@en", JSON.stringify(t) + "@mul"]).join(" ")} }
  ?i rdfs:label|skos:altLabel ?l . FILTER NOT EXISTS { ?i wdt:P31 wd:Q4167410 } OPTIONAL { ?i schema:description ?d FILTER(LANG(?d)="en") } }`, { fresh: true }))
  (have[b.l] ||= new Map()).set(b.i.split("/").pop(), b.d || "");

console.error("labels matched");
// keep the candidates that are characters (any class under character or video game character) or sit in the universe or franchise
{ const qs = [...new Set(Object.values(have).flatMap(m => [...m.keys()]))], keep = new Set();
  for (let k = 0; k < qs.length; k += 100) for (const b of await sparql(`SELECT DISTINCT ?i WHERE { VALUES ?i { ${qs.slice(k, k + 100).map(q => "wd:" + q).join(" ")} } { VALUES ?c { wd:Q95074 wd:Q21192438 wd:Q15632617 wd:Q1569167 } ?i wdt:P31/wdt:P279* ?c } UNION { VALUES ?u { wd:Q1399781 wd:Q20203549 } ?i wdt:P1080 ?u } UNION { VALUES ?fr { wd:Q126726085 wd:Q4803535 } ?i wdt:P8345 ?fr } }`, { fresh: true })) keep.add(b.i.split("/").pop());
  for (const m of Object.values(have)) for (const q of [...m.keys()]) if (!keep.has(q)) m.delete(q);
  for (const [l, m] of Object.entries(have)) if (!m.size) delete have[l]; }

// the candidates' Japanese labels: a guest from another series (Bomberman, Conker, Rayman) shares its Japanese name with its
// item, a namesake of another work (Charlie, Kate, Alex) doesn't
const cq = [...new Set(Object.values(have).flatMap(m => [...m.keys()]))], ja = {};
for (let k = 0; k < cq.length; k += 200) for (const b of await sparql(`SELECT ?i ?l WHERE { VALUES ?i { ${cq.slice(k, k + 200).map(q => "wd:" + q).join(" ")} } ?i rdfs:label ?l FILTER(LANG(?l)="ja") }`, { fresh: true })) ja[b.i.split("/").pop()] = b.l;
// candidates already in the Mario universe or franchise count as the same, description or not (Banzai Bill carries "Bomber Bill")
const inMario = new Set(); for (let k = 0; k < cq.length; k += 200) for (const b of await sparql(`SELECT DISTINCT ?i WHERE { VALUES ?i { ${cq.slice(k, k + 200).map(q => "wd:" + q).join(" ")} } { ?i wdt:P1080 wd:Q20203549 } UNION { ?i wdt:P8345 wd:Q4803535 } }`, { fresh: true })) inMario.add(b.i.split("/").pop());
// the debut: the page's own first_appearance (the list gives the first *playable* one: Baby Yoshi appears in Super Mario World,
// is playable in Tetris Attack); its work by Super Mario Wiki ID, else by title among works
console.error("candidates kept");
const firsts = [...new Set(Object.values(info).map(o => o.first).filter(f => f && !workQ[f]))];
for (let k = 0; k < firsts.length; k += 40) for (const b of await sparql(`SELECT ?i ?t WHERE { VALUES ?t { ${firsts.slice(k, k + 40).map(t => JSON.stringify(t.replace(/ /g, "_"))).join(" ")} } ?i wdt:P8256 ?t }`, { fresh: true })) workQ[b.t.replace(/_/g, " ")] ||= b.i.split("/").pop();
const L = [`Super Mario: items for its ${TAG} characters that had none, with their names from the Super Mario Wiki's foreign-names tables, the debut work and the wiki page`], review = [], noWork = [], ids = [];
// an item already named so is the same character if its description points to the Mario or DK world, or its Japanese label is
// the page's; the rest are namesakes, and the new item tells itself apart by its description
const MARIO = /mario|donkey kong|diddy|wario|yoshi|koopa|bowser|nintendo|kong/i, nj = s => (s || "").normalize("NFKC").replace(/[\s・]/g, "");
for (const r of todo) { const i = info[r.page] || { kind: "?", names: {}, title: r.page }, label = strip(r.page);
  // a guest of another series (the wiki's Third-party characters: Bomberman, Conker, Rayman) is matched by its Japanese name and
  // never created here; for the others a namesake's katakana proves nothing (Maple, Kate, Joe), only a Mario-world description
  const same = [...(have[label] || new Map())].filter(([q, d]) => i.guest ? i.names.ja && nj(ja[q]) === nj(i.names.ja) : MARIO.test(d) || inMario.has(q));
  if (i.guest && same.length !== 1) { review.push(`guest ${r.page}: ${same.length} items by its Japanese name`); continue; }
  if (same.length === 1) { ids.push(`${same[0][0]}|P8256|${JSON.stringify(i.title.replace(/ /g, "_"))}`); continue; }
  if (same.length > 1) { review.push(`${r.page} => ${same.map(([q, d]) => `${q} [${d}]`).join(" ; ")}`); continue; }
  const w = workQ[i.first] || (!i.first && workQ[r.work]); if (!w) { noWork.push(`${r.page} <${i.first || r.work}>`); continue; }
  if (i.kind === "item") { noWork.push(`${r.page} (an item, not a character)`); continue; }
  const sp = i.kind === "species", br = (r.page.match(/\(([^)]*)\)$/) || [])[1], bx = br ? ` (${br})` : "", page = `https://www.mariowiki.com/${encodeURI(i.title.replace(/ /g, "_"))}`, R = `|S248|${w}|S854|"${page}"|S813|+${T}T00:00:00Z/11`;
  L.push("CREATE", `LAST|Len|${JSON.stringify(label)}`, `LAST|Den|${JSON.stringify((sp ? "species in the Super Mario franchise" : "character in the Super Mario franchise") + bx)}`,
    `LAST|Dde|${JSON.stringify((sp ? "Spezies aus dem Super-Mario-Franchise" : "Figur aus dem Super-Mario-Franchise") + bx)}`);
  const DS = sp ? { ja: "スーパーマリオシリーズに登場する種族", fr: "espèce de la franchise Super Mario", it: "specie del franchise Super Mario", es: "especie de la franquicia Super Mario",
    ko: "슈퍼 마리오 시리즈의 종족", "zh-hans": "超级马力欧系列中的种族", "zh-hant": "超級瑪利歐系列中的種族" }
    : { ja: "スーパーマリオシリーズの登場キャラクター", fr: "personnage de la franchise Super Mario", it: "personaggio del franchise Super Mario", es: "personaje de la franquicia Super Mario",
    ko: "슈퍼 마리오 시리즈의 등장인물", "zh-hans": "超级马力欧系列中的角色", "zh-hant": "超級瑪利歐系列中的角色" };
  for (const [lg, v] of Object.entries(i.names)) { L.push(`LAST|L${lg}|${JSON.stringify(v)}`); if (DS[lg]) L.push(`LAST|D${lg}|${JSON.stringify(DS[lg] + bx)}`); }
  for (const s of [`P31|${sp ? "Q21192438" : i.kind === "group" ? "Q14514600" : "Q33093124"}`, "P1080|Q20203549", "P8345|Q4803535", `P1441|${w}`, `P4584|${w}`]) L.push(`LAST|${s}${R}`);
  L.push(`LAST|P8256|${JSON.stringify(i.title.replace(/ /g, "_"))}`); }
fs.writeFileSync(new URL(`../_data/mario/info-${TAG}.json`, import.meta.url), JSON.stringify(info, null, 1));
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_mario-${TAG}-create.txt`, import.meta.url), L.join("\n") + "\n");
console.log("to create", L.filter(l => l === "CREATE").length, "| kinds", JSON.stringify(Object.values(info).reduce((a, o) => (a[o.kind] = (a[o.kind] || 0) + 1, a), {})), "| debut work without an item:", noWork.join("; ") || "none");
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_mario-${TAG}-wiki-ids.txt`, import.meta.url), [`Super Mario: the Super Mario Wiki ID on ${TAG} characters that lacked it`, ...ids].join("\n") + "\n");
console.log("existing (P8256 only):", ids.length);
console.log("two Mario items with that name (review):\n  " + (review.join("\n  ") || "none"));
