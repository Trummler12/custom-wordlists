// TV records of ann-franchise-works.mjs without an item: a season or series item that starts on the record's first date
// (P580 or P577, exact day) is taken as the same run. Prints the candidates; the batch is written by hand after a look.
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const data = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const recs = Object.entries(data).flatMap(([f, v]) => v.anime.filter(a => !a.items.length && a.type === "TV").map(a => ({ f, ...a, day: (a.vintage?.[0] || "").match(/^\d{4}-\d\d-\d\d/)?.[0] })));
const days = [...new Set(recs.map(r => r.day).filter(Boolean))];
const rows = await sparql(`SELECT ?i ?d ?l ?desc ?ann WHERE { VALUES ?d { ${days.map(d => `"${d}T00:00:00Z"^^xsd:dateTime`).join(" ")} }
  ?i wdt:P580|wdt:P577 ?d . ?i wdt:P31/wdt:P279* ?c . VALUES ?c { wd:Q100269041 wd:Q63952888 wd:Q5398426 wd:Q3464665 }
  OPTIONAL { ?i rdfs:label ?l FILTER(LANG(?l)="en") } OPTIONAL { ?i schema:description ?desc FILTER(LANG(?desc)="en") } OPTIONAL { ?i wdt:P1985 ?ann } }`);
const byDay = {}; for (const r of rows) (byDay[r.d.slice(0, 10)] ||= new Map()).set(r.i, r);
for (const r of recs) console.log(`${r.f} | ${r.id} | ${r.en} | ${r.day || "-"} | ` + [...(byDay[r.day] || new Map()).values()].map(x => `${x.i} ${x.l} (${x.desc || ""})${x.ann ? " ANN " + x.ann : ""}`).join(" ; "));
