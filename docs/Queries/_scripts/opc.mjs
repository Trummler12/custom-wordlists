import "./ua.mjs"; import { sparql } from "./wd.mjs";
const r = await sparql(`SELECT ?c ?cl (COUNT(DISTINCT ?i) AS ?n) (SAMPLE(?il) AS ?ex) WHERE { { ?i wdt:P1080 wd:Q16682047 } UNION { ?i wdt:P8345 wd:Q673 } UNION { ?i wdt:P1441 wd:Q28667972 }
  ?i wdt:P31 ?c . FILTER NOT EXISTS { ?i wdt:P31/wdt:P279* wd:Q95074 } ?c rdfs:label ?cl FILTER(LANG(?cl)="en") OPTIONAL { ?i rdfs:label ?il FILTER(LANG(?il)="en") } } GROUP BY ?c ?cl ORDER BY DESC(?n) LIMIT 40`, { fresh: true });
for (const b of r) console.log(b.n, b.c.split("/").pop(), b.cl, "| e.g.", b.ex);
