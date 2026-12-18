// Crunchyroll News dub-cast stories (cr-news-api JSON) => character/voice-actor pairs, matched against P725 statements
// (P453 character, P407 language) on one work per story.
//   node crunchyroll-dub-refs.mjs <rows: n|series|lang|season|url|QID> <dir with n.json per url index> <crlive.tsv> <out> [--scan]
// --scan: no work QIDs yet; prints per row which works the pairs' statements sit on, so the row's QID can be chosen.
import "./ua.mjs";
import fs from "node:fs";
import { sparql } from "./wd.mjs";
const [rowsF, dir, liveF, out] = process.argv.slice(2), SCAN = process.argv.includes("--scan"), T = new Date().toLocaleDateString("sv-SE");
const live = Object.fromEntries(fs.readFileSync(liveF, "utf8").trim().split("\n").map(l => l.split("\t")).filter(c => c[1] === "200").map(c => [c[2], c[0]]));
const rows = fs.readFileSync(rowsF, "utf8").trim().split("\n").map(l => l.split("|")).map(([n, series, lang, season, url, qid]) => ({ n, series, lang, season, url, qid })).filter(r => live[r.url]);
// prosemirror doc => one line per paragraph, table rows as cells joined by "||"
const ent = x => x.replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/&eacute;/g, "é").replace(/&uuml;/g, "ü").replace(/&ouml;/g, "ö").replace(/&auml;/g, "ä").replace(/&szlig;/g, "ß").replace(/&([AOUaou])uml;/g, (m, v) => ({ A: "Ä", O: "Ö", U: "Ü", a: "ä", o: "ö", u: "ü" })[v]).replace(/&nbsp;/g, " ").replace(/&[A-Za-z]+;/g, "");
const html = h => [...h.matchAll(/<tr[\s\S]*?<\/tr>/g)].map(r => [...r[0].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(c => ent(c[1].replace(/<[^>]+>/g, "")).trim()).join("||"));
const lines = n => Array.isArray(n) ? n.flatMap(lines) : !n || typeof n !== "object" ? [] : n.component === "tablepanel" ? html(n.table?.content || "")
  : n.type === "paragraph" || n.type === "heading" ? [(n.content || []).map(x => x.text || "").join("")] : Object.values(n).flatMap(v => typeof v === "object" ? lines(v) : []);
const pairs = doc => {
  const P = [];
  for (const raw of lines(doc).map(s => s.replace(/\s+/g, " ").trim())) {
    let m;
    // tables: character and actor are the first two cells; later cells hold names without roles
    if (raw.includes("||")) { const c = raw.split("||").map(x => x.trim()); if (c[0] && c[1] && !/^(Charakter|Character|Rolle)/i.test(c[0])) P.push([c[0], c[1]]); continue; }
    // "Actor (Role in another show) as Character": the other show's role goes first
    const l = raw.replace(/\s*\([^)]*\)/g, "");
    if ((m = l.match(/^(.+?)\s+(?:voiced by|gesprochen von|:)\s+([^(,]+?)\s*(?:\(|$)/))) P.push([m[1], m[2]]);
    else if ((m = l.match(/^(.+?) as (.+)$/))) P.push([m[2], m[1]]);
    else if ((m = l.match(/^([^–(]+?) – ([^(,]+?)\s*(?:\(|$)/))) P.push([m[1], m[2]]);
  }
  return P.map(([c, a]) => [c.replace(/[*:]/g, "").trim(), a.replace(/[*]/g, "").trim()]).filter(([c, a]) => c.length > 1 && a.length > 2 && a.split(" ").length <= 4);
};
const q = x => x.split("/").pop();
const norm = s => s.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const LQ = { English: "Q1860", German: "Q188" };
const outL = ["Anime English and German dub casts: voice roles referenced to Crunchyroll News"], rep = [];
for (const r of rows) {
  const j = JSON.parse(fs.readFileSync(`${dir}/${live[r.url]}.json`, "utf8")), P = j.pairs || pairs(j.story.content.body); // { pairs: [[character, actor], …] } = read from another licensor's pages
  const names = [...new Set(P.map(p => p[1]))].map(a => JSON.stringify(a)).join(" ");
  const res = names ? await sparql(`SELECT ?w ?wl ?a ?al ?c ?cl ?cd WHERE { VALUES ?al { ${names.replace(/"( |$)/g, '"@en$1') + " " + names.replace(/"( |$)/g, '"@de$1')} } { ?a rdfs:label ?al } UNION { ?a skos:altLabel ?al } ?a wdt:P31 wd:Q5 .
    ?w p:P725 ?st . ?st ps:P725 ?a ; pq:P407 wd:${LQ[r.lang]} ; pq:P453 ?c . OPTIONAL { ?c rdfs:label ?cl FILTER(LANG(?cl)="en") } OPTIONAL { ?c rdfs:label ?cd FILTER(LANG(?cd)="de") }
    OPTIONAL { ?w rdfs:label ?wl FILTER(LANG(?wl)="en") } }`) : [];
  const hit = (p, b) => b.al === p[1] && [b.cl, b.cd].filter(Boolean).some(x => { const X = norm(x), C = norm(p[0]); return X === C || X.split(" ").some(t => t.length > 2 && C.split(" ").includes(t)); });
  if (SCAN) { const by = {}; for (const p of P) for (const b of res.filter(b => hit(p, b))) (by[b.w.split("/").pop() + " " + (b.wl || "")] ||= new Set()).add(p[1]);
    rep.push(`${r.n} ${r.series} ${r.lang} ${r.season}: ${P.length} pairs; ` + Object.entries(by).sort((a, b) => b[1].size - a[1].size).slice(0, 5).map(([k, v]) => `${k} (${v.size})`).join(" ; ")); continue; }
  if (!r.qid) continue;
  // characters of the work's franchise (the work, its series, the series' franchise) by en / de / mul label and alias
  const frAll = await sparql(`SELECT DISTINCT ?c ?n WHERE { { BIND(wd:${r.qid} AS ?f) } UNION { wd:${r.qid} wdt:P179 ?f } UNION { wd:${r.qid} wdt:P179?/wdt:P8345 ?f } UNION { wd:${r.qid} wdt:P179?/wdt:P144 ?f }
    ?c wdt:P1441|wdt:P8345 ?f . ?c rdfs:label|skos:altLabel ?n FILTER(LANG(?n) IN ("en","de","mul")) }`).catch(e => (rep.push(`${r.n}: ${e.message}`), null));
  if (!frAll) continue;
  // the class check in chunks afterwards: together with the franchise walk the query gets cut off
  const all = [...new Set(frAll.map(b => q(b.c)))], ok = new Set();
  for (let k = 0; k < all.length; k += 150) for (const b of await sparql(`SELECT ?c WHERE { VALUES ?c { ${all.slice(k, k + 150).map(x => "wd:" + x).join(" ")} } ?c wdt:P31/wdt:P279* wd:Q95074 }`)) ok.add(q(b.c));
  const fr = frAll.filter(b => ok.has(q(b.c)));
  const CH = {}; for (const b of fr) { const k = norm(b.n); (CH[k] ||= new Set()).add(q(b.c)); (CH[k.split(" ").reverse().join(" ")] ||= new Set()).add(q(b.c)); }
  // a bare given or family name ("Izuku", "Aizawa") names a character when exactly one of the franchise's characters carries it
  const TOK = {}; for (const b of fr) for (const t of norm(b.n).split(" ")) if (t.length >= 3) (TOK[t] ||= new Set()).add(q(b.c));
  const byTok = c => { const k = norm(c.replace(/\s*\(.*\)/, "")); return !k.includes(" ") && TOK[k]?.size === 1 ? TOK[k] : null; };
  const ppl = names ? await sparql(`SELECT DISTINCT ?a ?n ?va WHERE { VALUES ?n { ${names.replace(/"( |$)/g, '"@en$1')} ${names.replace(/"( |$)/g, '"@de$1')} ${names.replace(/"( |$)/g, '"@mul$1')} } ?a rdfs:label|skos:altLabel ?n ; wdt:P31 wd:Q5 . BIND(EXISTS { ?a wdt:P106/wdt:P279* wd:Q2405480 } AS ?va) }`) : [];
  let n = 0, add = 0; const seen = new Set(), miss = [], tokd = [];
  for (const [c, a] of P) {
    // a variant in brackets ("Izuku (Young)", "Rudeus (Former Self)") may be another person: left out
    if (/\((young|former|child|kid|jung|klein)/i.test(c)) { miss.push(`${c}=${a} (variant)`); continue; }
    const alts = [c, ...c.split(/\s*\/\s*/)], full = alts.map(x => CH[norm(x)]).find(Boolean), cs = full || alts.map(byTok).find(Boolean), as = [...new Set(ppl.filter(b => b.n === a).map(b => q(b.a)))], va = [...new Set(ppl.filter(b => b.n === a && b.va === "true").map(b => q(b.a)))];
    const A = as.length === 1 ? as[0] : va.length === 1 ? va[0] : null;
    if (!cs || cs.size !== 1 || !A) { miss.push(`${c}=${a}${!cs ? " (char?)" : cs.size > 1 ? " (char×" + cs.size + ")" : ""}${!A ? " (actor" + (as.length ? "×" + as.length : "?") + ")" : ""}`); continue; }
    const C = [...cs][0], k = A + C; if (seen.has(k)) continue; seen.add(k);
    if (!full) tokd.push(`${c}=>${C}`);
    const had = res.some(b => b.w.endsWith("/" + r.qid) && q(b.a) === A && q(b.c) === C); had ? n++ : add++;
    outL.push(`${r.qid}|P725|${A}|P453|${C}|P407|${LQ[r.lang]}|S854|"${r.url}"|S813|+${T}T00:00:00Z/11`);
  }
  rep.push(`${r.n} ${r.qid} ${r.lang}: ${P.length} pairs, ${n} referenced, ${add} new; open: ${miss.join(", ")}\n    by name part: ${tokd.join(", ")}`);
}
if (!SCAN) fs.writeFileSync(out, [...new Set(outL)].join("\n") + "\n");
console.log(rep.join("\n"));
