// Episode credits from BBC Programmes pages (bbc.co.uk/programmes/<pid>, the item's P827): cast with the role, writer,
// director, producers and the first broadcast, sourced to the page. A statement already there gets the reference (a cast
// statement without role also the role name, P4633); a missing one is added when the person is certain: already on the
// series or its episodes with that property, or the only human of that name with a fitting occupation. Differences go to
// the report only.
//   node bbc-programmes.mjs <series QID>… [--dry]   => QuickStatements/backlog/<today>_bbc-programmes.txt, _data/imdb/bbc-programmes.md
import "./ua.mjs";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { sparql } from "./wd.mjs";
const DRY = process.argv.includes("--dry"), T = new Date().toLocaleDateString("sv-SE"), series = process.argv.slice(2).filter(a => /^Q\d+$/.test(a));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const get = u => { try { return execFileSync("curl", ["-s", "-f", "-L", "--max-time", "30", "-A", "wordlists-analysis/1.0", u], { encoding: "utf8", maxBuffer: 1 << 26 }); } catch { return ""; } };
const ent = s => s.replace(/&#32;/g, " ").replace(/&amp;/g, "&").replace(/&#0?39;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n));
const txt = s => ent(s.replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
const CREW = { Writer: "P58", Director: "P57", Producer: "P162", "Executive Producer": "P1431" };
const FIT = { P161: /actor|actress|performer|comedian/i, P58: /(?<!song)writer|novelist|author|playwright/i, P57: /director/i, P162: /producer/i, P1431: /producer/i };
const HOLIDAY = { "New Year's Day": "01-01", "New Year's Eve": "12-31", "Christmas Day": "12-25", "Christmas Eve": "12-24", "Boxing Day": "12-26" };
const MONTH = { Jan: 1, Feb: 2, Mar: 3, Apr: 4, May: 5, Jun: 6, Jul: 7, Aug: 8, Sep: 9, Oct: 10, Nov: 11, Dec: 12 };
const eps = [];
for (const s of series) for (const b of await sparql(`SELECT DISTINCT ?e ?pid WHERE { { ?e wdt:P179 wd:${s} } UNION { ?e wdt:P179/wdt:P179 wd:${s} } ?e wdt:P827 ?pid ; wdt:P31/wdt:P279* wd:Q1983062 }`, { fresh: true }))
  eps.push({ q: b.e.split("/").pop(), pid: b.pid, series: s });
const rep = [], out = [`Episode credits and first broadcast from BBC Programmes`];
for (const e of eps) {
  e.url = `https://www.bbc.co.uk/programmes/${e.pid}`; const h = get(e.url); await sleep(1000);
  if (!h) { rep.push(`- ${e.q} ${e.url}: no page`); continue; }
  const table = (h.match(/Credits[\s\S]*?<table[\s\S]*?<\/table>/) || [""])[0];
  e.rows = [...table.matchAll(/<tr[\s\S]*?<\/tr>/g)].map(r => [...r[0].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map(c => txt(c[1]))).filter(r => r.length === 2 && r[0] !== "Role");
  // the page names holidays instead of dates ("New Year's Day 2012", "Christmas Eve 2011"); the earliest broadcast is the first
  const bc = (ent(h.replace(/<[^>]+>/g, " ")).split("Broadcasts")[1] || "").split(/Featured in|Show less/)[0], ds = [];
  for (const m of bc.matchAll(/\b(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{4})/g)) ds.push(`${m[3]}-${String(MONTH[m[2]]).padStart(2, "0")}-${m[1].padStart(2, "0")}`);
  for (const m of bc.matchAll(/(New Year's Day|New Year's Eve|Christmas Day|Christmas Eve|Boxing Day) (\d{4})/g)) ds.push(`${m[2]}-${HOLIDAY[m[1]]}`);
  e.first = ds.sort()[0] || null;
}
// what the items hold, and who is already credited anywhere in the series (a name found there is certain)
const Q = eps.map(e => "wd:" + e.q).join(" "), have = {}, known = {};
for (const b of await sparql(`SELECT ?e ?p ?v ?role ?d WHERE { VALUES ?e { ${Q} } { VALUES ?p { p:P161 p:P57 p:P58 p:P162 p:P1431 } ?e ?p ?st . ?st ?ps ?v . FILTER(STRSTARTS(STR(?ps), "http://www.wikidata.org/prop/statement/P")) OPTIONAL { ?st pq:P453|pq:P4633 ?role } } UNION { ?e wdt:P577 ?d BIND(p:P577 AS ?p) } }`, { fresh: true })) {
  const e = b.e.split("/").pop(), p = b.p.split("/").pop(); (have[e] ||= {})[p] ||= {};
  if (p === "P577") have[e].P577[b.d.slice(0, 10)] = true; else { const v = b.v.split("/").pop(); have[e][p][v] = have[e][p][v] || !!b.role; (known[p] ||= new Set()).add(v); }
}
const names = [...new Set(eps.flatMap(e => (e.rows || []).map(r => r[1])))], P = {};
for (let k = 0; k < names.length; k += 40) for (const b of await sparql(`SELECT ?n ?p (GROUP_CONCAT(DISTINCT ?ol; separator=" ") AS ?occ) WHERE { VALUES ?n { ${names.slice(k, k + 40).map(n => JSON.stringify(n) + "@en " + JSON.stringify(n) + "@mul").join(" ")} } ?p rdfs:label|skos:altLabel ?n ; wdt:P31 wd:Q5 . OPTIONAL { ?p wdt:P106/rdfs:label ?ol FILTER(LANG(?ol) = "en") } } GROUP BY ?n ?p`))
  (P[b.n] ||= {})[b.p.split("/").pop()] = b.occ || "";
const person = (n, prop) => { const c = Object.keys(P[n] || {}); const k = c.filter(q => known[prop]?.has(q)); if (k.length === 1) return k[0]; if (k.length > 1) return undefined;
  const f = c.filter(q => FIT[prop].test(P[n][q])); return f.length === 1 ? f[0] : f.length ? undefined : null; };
for (const e of eps) {
  if (!e.rows) continue; const ref = `|S854|"${e.url}"|S813|+${T}T00:00:00Z/11`, H = have[e.q] || {};
  for (const [role, n] of e.rows) {
    const prop = CREW[role] || (/^(Composer|Music|Editor|Director of Photography|Casting|Script Editor|Production|Series Producer|Co-Producer|Associate Producer|Line Producer|Designer|Costume|Make-up|Sound|Narrator$)|Company$/.test(role) ? null : "P161"); if (!prop) continue;
    const p = person(n, prop); if (!p) { rep.push(`- ${e.q} ${prop}: ${n}${prop === "P161" ? ` as ${role}` : ""} => ${p === undefined ? "several" : "no item"}`); continue; }
    const on = H[prop] && p in H[prop], roleQ = prop === "P161" && !(on && H[prop][p]) ? `|P4633|${JSON.stringify(role)}` : "";
    // a crew statement naming someone else stays as it is: the page and the item disagree, a person decides
    if (!on && prop !== "P161" && H[prop] && Object.keys(H[prop]).length) { rep.push(`- ${e.q} ${prop}: page ${n} (${p}), item ${Object.keys(H[prop]).join(" ")}`); continue; }
    out.push(`${e.q}|${prop}|${p}${roleQ}${ref}`);
  }
  if (e.first) { const d = Object.keys(H.P577 || {}); if (!d.length || d.includes(e.first)) out.push(`${e.q}|P577|+${e.first}T00:00:00Z/11${ref}`); else rep.push(`- ${e.q} P577: page ${e.first}, item ${d.join(", ")}`); }
}
console.log(`episodes ${eps.length} | read ${eps.filter(e => e.rows).length} | lines ${out.length - 1} | report ${rep.length}`);
const md = `# BBC Programmes credits (${T}, ${series.join(" ")})\n\n${rep.join("\n")}\n`;
if (DRY) console.log(md.slice(0, 5000));
else { fs.writeFileSync(`../_data/QuickStatements/backlog/${T}_bbc-programmes.txt`, out.join("\n") + "\n"); fs.writeFileSync("../_data/imdb/bbc-programmes.md", md); }
