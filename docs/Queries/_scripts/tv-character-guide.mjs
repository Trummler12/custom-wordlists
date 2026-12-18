// An official character guide (character, actor) laid beside a series on Wikidata: P175 on the character items and P161 + P453
// on the series, each with the guide page as reference (QuickStatements adds the reference to a statement that is already there).
// The list is JSON [{c: character, a: actor, s: slug}], cut from the page by hand or by a small extractor per site.
//   node tv-character-guide.mjs <list.json> <series QID> <page URL> <slug> [--pool=Q…,Q…] [--dry]   (pool: works whose characters count too, e.g. the novels)
//   [--archive=<archive URL>] for a page read from the Internet Archive: the snapshot goes in S1065 with its date in S2960
//     => _data/characters/<slug>-guide.md, backlog/<today>_<slug>-guide.txt
import "./ua.mjs";
import fs from "fs";
import { sparql } from "./wd.mjs"; // rows come flat: { c: "Q…", n: "name" }
const [file, S, url, slug] = process.argv.slice(2), dry = process.argv.includes("--dry"), day = new Date().toISOString().slice(0, 10);
const list = JSON.parse(fs.readFileSync(file, "utf8")), pool = [S, ...(process.argv.find(x => x.startsWith("--pool="))?.slice(7).split(",") || [])];
const norm = s => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/["“”'’.]/g, "").replace(/\s+/g, " ").trim().replace(/^the /, "");
// characters of the series with their names (label + aliases) and performers; the series' cast with character qualifiers
const chars = {}, perf = {};
for (const b of await sparql(`SELECT ?c ?n ?p WHERE { VALUES ?w { ${pool.map(q => "wd:" + q).join(" ")} } ?c wdt:P1441 ?w . { ?c rdfs:label ?n } UNION { ?c skos:altLabel ?n } FILTER(LANG(?n) IN ("en", "mul")) OPTIONAL { ?c wdt:P175 ?p } }`)) {
  const c = b.c; (chars[norm(b.n)] ||= new Set()).add(c); if (b.p) (perf[c] ||= new Set()).add(b.p); }
const cast = {};
for (const b of await sparql(`SELECT ?a ?n ?ch WHERE { wd:${S} p:P161 ?st . ?st ps:P161 ?a . ?a rdfs:label ?n FILTER(LANG(?n) IN ("en", "mul")) OPTIONAL { ?st pq:P453 ?ch } }`)) {
  const a = b.a; (cast[norm(b.n)] ||= { a, ch: new Set() }); if (b.ch) cast[norm(b.n)].ch.add(b.ch); }
// actors not yet in the cast: by en label, an actor occupation, one person only
const ACT = "wd:Q33999 wd:Q10800557 wd:Q10798782 wd:Q2259451 wd:Q2405480", want = [...new Set(list.map(x => x.a).filter(a => !cast[norm(a)]))], byName = {};
for (let k = 0; k < want.length; k += 40) for (const b of await sparql(`SELECT DISTINCT ?a ?n WHERE { VALUES ?n { ${want.slice(k, k + 40).flatMap(n => [JSON.stringify(n) + "@en", JSON.stringify(n) + "@mul"]).join(" ")} } ?a rdfs:label ?n ; wdt:P106 ?o . VALUES ?o { ${ACT} } }`)) (byName[norm(b.n)] ||= new Set()).add(b.a);
const arch = process.argv.find(x => x.startsWith("--archive="))?.slice(10), ad = arch && /\/web\/(\d{4})(\d\d)(\d\d)/.exec(arch);
const R = `|S854|"${url}"` + (ad ? `|S1065|"${arch}"|S2960|+${ad[1]}-${ad[2]}-${ad[3]}T00:00:00Z/11` : "") + `|S813|+${day}T00:00:00Z/11`, out = [`${list[0]?.series || "Character guide"}: performers and cast from the official character guide`], rep = [], miss = [];
for (const { c, a } of list) {
  const actor = cast[norm(a)]?.a || (byName[norm(a)]?.size === 1 ? [...byName[norm(a)]][0] : null), bare = c.replace(/\s*\([^)]*\)|\s*["“'][^"”']*["”']/g, "").trim();
  let ch = [...(chars[norm(c)] || chars[norm(bare)] || [])];
  // a guide name may be shorter or longer than the label ("Shae" / "Shae"; "The High Sparrow" / "High Sparrow")
  // titles before the name (Maester, Septa, Khal …), then a name that starts the label, but only where the item already has this performer
  if (!ch.length) ch = [...(chars[norm(bare.replace(/^(grand |arch)?maester |^septa |^khal |^lady |^brother /i, ""))] || [])];
  if (!ch.length && actor) ch = [...new Set(Object.entries(chars).filter(([n]) => n.startsWith(norm(bare) + " ")).flatMap(([, v]) => [...v]))].filter(q => perf[q]?.has(actor));
  if (ch.length > 1 && actor) ch = ch.filter(q => perf[q]?.has(actor) || cast[norm(a)]?.ch.has(q));
  if (ch.length !== 1) { miss.push(`${c} (${a}): ${ch.length ? "several " + ch.join(" ") : "no character item"}${actor ? "" : ", actor not in the cast"}`); continue; }
  const q = ch[0];
  if (actor) { out.push(`${q}|P175|${actor}${R}`, `${S}|P161|${actor}|P453|${q}${R}`); rep.push(`${c} => ${q} | ${a} => ${actor}${perf[q] && !perf[q].has(actor) ? " (item names another performer: " + [...perf[q]].join(" ") + ")" : ""}`); }
  else miss.push(`${c} (${a}): character ${q}, no unique actor item by that name`);
}
const md = [`# ${slug}: official character guide against Wikidata (${day})`, "", `Source: ${url}`, "", `## Matched (${rep.length})`, "", ...rep.map(x => "- " + x), "", `## Open (${miss.length})`, "", ...miss.map(x => "- " + x), ""].join("\n");
console.log(`guide ${list.length} | matched ${rep.length} | open ${miss.length} | lines ${out.length - 1}`);
if (dry) console.log(md); else { fs.writeFileSync(`../_data/characters/${slug}-guide.md`, md); fs.writeFileSync(`../_data/QuickStatements/backlog/${day}_${slug}-guide.txt`, out.join("\n") + "\n"); }
