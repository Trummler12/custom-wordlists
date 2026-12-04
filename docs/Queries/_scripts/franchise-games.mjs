// Video games of a franchise: the games a Wikipedia list article links to, against what Wikidata ties to the franchise (P8345 media
// franchise, P179 series, P144 based on). Prints the games of the list that lack the tie, with how they are tied now.
//   node franchise-games.mjs "<en list article>" <franchise QID> [<show QID> …]
import "./ua.mjs";
import { sparql } from "./wd.mjs";
const [article, ...roots] = process.argv.slice(2);
const UA = { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } };
const j = await (await fetch(`https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(article)}&prop=links&redirects=1&format=json`, UA)).json();
const titles = j.parse.links.filter(l => l.ns === 0 && l.exists !== undefined).map(l => l["*"]);
// the linked articles that are video games (in chunks: a long VALUES overflows the GET URL)
const games = [];
for (let k = 0; k < titles.length; k += 60) { const V = titles.slice(k, k + 60).map(t => JSON.stringify(t) + "@en").join(" ");
  games.push(...await sparql(`SELECT DISTINCT ?i ?t WHERE { VALUES ?t { ${V} } ?a schema:about ?i ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?t . ?i wdt:P31/wdt:P279* wd:Q7889 }`, { fresh: true })); }
const R = roots.map(q => "wd:" + q).join(" ");
const tied = new Set((await sparql(`SELECT DISTINCT ?i WHERE { VALUES ?r { ${R} } { ?i wdt:P8345 ?r } UNION { ?i wdt:P179 ?r } UNION { ?i wdt:P144 ?r } UNION { ?i wdt:P179/wdt:P8345 ?r } }`, { fresh: true })).map(b => b.i));
const all = await sparql(`SELECT (COUNT(DISTINCT ?i) AS ?n) WHERE { VALUES ?r { ${R} } { ?i wdt:P8345 ?r } UNION { ?i wdt:P179 ?r } UNION { ?i wdt:P144 ?r } ?i wdt:P31/wdt:P279* wd:Q7889 }`, { fresh: true });
const miss = games.filter(g => !tied.has(g.i));
console.log(`list links ${titles.length} | video games among them ${games.length} | tied to the franchise ${games.length - miss.length} | games tied on Wikidata overall ${all[0].n}`);
for (const g of miss) console.log("  untied:", g.i.split("/").pop(), g.t);
