// A film's credits from a press kit or festival page, typed by hand from the page into a credits file, sourced to that page.
// Lines: "P57 James Cameron", "P161 Sam Worthington = Jake Sully", "P272 Lightstorm Entertainment", "P577 2022-12-16", "# comment".
// A statement already there gets the reference (a cast statement without role also the role); a missing one is added when
// the value is certain: already credited on the film or its series, or the only item of that name (humans with a fitting
// occupation, organizations for P272 / P750). Roles become P453 when the franchise has the character's item, else P4633.
//   node credits-ref.mjs <film QID> <url> <credits.txt> [--dry]   => QuickStatements/backlog/<today>_credits-<QID>.txt
import "./ua.mjs";
import fs from "node:fs";
import { sparql } from "./wd.mjs";
const [F, URL_, file] = process.argv.slice(2), DRY = process.argv.includes("--dry"), T = new Date().toLocaleDateString("sv-SE");
const ref = `|S854|"${URL_}"|S813|+${T}T00:00:00Z/11`, q = x => x.split("/").pop();
const FIT = { P161: /actor|actress|performer|singer|comedian|model/i, P57: /director/i, P58: /writer|novelist|author|playwright|director/i, P162: /producer/i, P1431: /producer/i,
  P344: /cinematographer|director of photography/i, P1040: /editor/i, P86: /composer|musician|songwriter/i, P2554: /designer|art director/i, P2515: /costume|designer/i, P3092: /effects|visual/i };
const ORG = new Set(["P272", "P750", "P462"]);
const lines = fs.readFileSync(file, "utf8").split("\n").map(l => l.trim()).filter(l => l && !l.startsWith("#")).map(l => { const m = l.match(/^(P\d+)\s+(.*?)(?:\s+=\s+(.*))?$/); return m && { p: m[1], n: m[2], role: m[3] }; }).filter(Boolean);
// the film's statements, and who is credited on the film or its series
const have = {}; for (const b of await sparql(`SELECT ?p ?v ?r WHERE { wd:${F} ?pp ?st . ?st ?ps ?v . ?prop wikibase:claim ?pp ; wikibase:statementProperty ?ps . BIND(STRAFTER(STR(?prop), "entity/") AS ?p) OPTIONAL { ?st pq:P453|pq:P4633 ?r } }`, { fresh: true }))
  (have[b.p] ||= {})[q(b.v)] = (have[b.p]?.[q(b.v)]) || !!b.r;
const chars = {}; for (const b of await sparql(`SELECT ?c ?l WHERE { { wd:${F} wdt:P179|wdt:P8345 ?s . ?w wdt:P179|wdt:P8345 ?s } UNION { BIND(wd:${F} AS ?w) } ?c wdt:P1441 ?w ; rdfs:label|skos:altLabel ?l FILTER(LANG(?l) IN ("en","mul")) }`))
  (chars[b.l.toLowerCase()] ||= new Set()).add(q(b.c));
const names = [...new Set(lines.filter(l => l.p !== "P577").map(l => l.n))], P = {};
for (let k = 0; k < names.length; k += 40) for (const b of await sparql(`SELECT ?n ?x ?h (GROUP_CONCAT(DISTINCT ?ol; separator=" ") AS ?occ) WHERE { VALUES ?n { ${names.slice(k, k + 40).map(n => `${JSON.stringify(n)}@en ${JSON.stringify(n)}@mul`).join(" ")} } ?x rdfs:label|skos:altLabel ?n . OPTIONAL { ?x wdt:P31 wd:Q5 BIND(1 AS ?h) } OPTIONAL { ?x wdt:P106/rdfs:label ?ol FILTER(LANG(?ol) = "en") } } GROUP BY ?n ?x ?h`))
  (P[b.n.toLowerCase()] ||= {})[q(b.x)] = { human: !!b.h, occ: b.occ || "" };
const out = [`Credits referenced to the film's press material`], rep = [];
for (const l of lines) {
  if (l.p === "P577") { const d = Object.keys(have.P577 || {}).map(x => x.slice(0, 10)); if (!d.length || d.includes(l.n)) out.push(`${F}|P577|+${l.n}T00:00:00Z/11${ref}`); else rep.push(`P577 page ${l.n}, item ${d.join(", ")}`); continue; }
  const c = P[l.n.toLowerCase()] || {}, onFilm = Object.keys(c).filter(x => have[l.p] && x in have[l.p]);
  const fit = ORG.has(l.p) ? Object.keys(c).filter(x => !c[x].human) : Object.keys(c).filter(x => c[x].human && (FIT[l.p] || /./).test(c[x].occ));
  const v = onFilm.length === 1 ? onFilm[0] : onFilm.length ? null : fit.length === 1 ? fit[0] : null;
  if (!v) { rep.push(`${l.p} ${l.n}: ${onFilm.length || fit.length ? "several: " + [...onFilm, ...fit].join(" ") : "no item"}`); continue; }
  if (!onFilm.length && have[l.p] && Object.keys(have[l.p]).length && !["P161", "P162", "P1431", "P58", "P1040", "P2554", "P2515", "P272"].includes(l.p)) { rep.push(`${l.p} ${l.n} (${v}): item has ${Object.keys(have[l.p]).join(" ")}, left`); continue; }
  let role = "";
  if (l.role && l.p === "P161" && !(have.P161?.[v])) { const cs = chars[l.role.toLowerCase()]; role = cs?.size === 1 ? `|P453|${[...cs][0]}` : `|P4633|${JSON.stringify(l.role)}`; }
  out.push(`${F}|${l.p}|${v}${role}${ref}`);
}
console.log(`${lines.length} credits => ${out.length - 1} lines\n` + rep.map(r => "  " + r).join("\n"));
if (DRY) console.log(out.join("\n")); else fs.writeFileSync(`../_data/QuickStatements/backlog/${T}_credits-${F}.txt`, out.join("\n") + "\n");
