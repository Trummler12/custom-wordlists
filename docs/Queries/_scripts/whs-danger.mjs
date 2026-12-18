// World Heritage in Danger: the sites UNESCO's list flags (its `danger` field, read from the list saved as text, tags stripped:
// each record starts with the site's URL, whose number the id_number field repeats; the flag follows the category and criteria,
// before the year of inscription), matched to Wikidata by World Heritage ID (P757, suffixes such as bis or rev dropped: the same
// site; one item per number, the one with heritage designation World Heritage Site first), as heritage designation (P1435)
// World Heritage in Danger (Q11409137) where the item lacks it.
//   node whs-danger.mjs <saved list text>
import fs from "node:fs"; import { sparql } from "./wd.mjs";
const t = fs.readFileSync(process.argv[2], "utf8");
const recs = t.split(/(?=https:\/\/whc\.unesco\.org\/en\/list\/\d+(?!\.))/).slice(1), danger = [];
for (const r of recs) { const id = (r.match(/^https:\/\/whc\.unesco\.org\/en\/list\/(\d+)\1/) || [])[1]; if (!id) continue;
  const c = r.match(/(Cultural|Natural|Mixed)((?:\([ivx]+\))+)([01])(\d{4})/); if (c?.[3] === "1") danger.push(id); }
const rows = await sparql(`SELECT ?i ?v ?whs ?dng WHERE { ?i wdt:P757 ?v .
  BIND(EXISTS { ?i wdt:P1435 wd:Q9259 } AS ?whs) BIND(EXISTS { ?i p:P1435/ps:P1435 wd:Q11409137 } AS ?dng) }`, { fresh: true });
const by = {}; for (const b of rows) { const id = b.v.replace(/[a-z]+$/i, ""); (by[id] ||= []).push(b); }
const T = new Date().toLocaleDateString("sv-SE"), L = ["World Heritage Sites: World Heritage in Danger as heritage designation, for the sites on UNESCO's List of World Heritage in Danger"], none = [];
for (const id of danger) { const c = (by[id] || []).sort((a, b) => (b.whs === "true") - (a.whs === "true"));
  if (!c.length) { none.push(id); continue; } if (c.some(b => b.dng === "true")) continue;
  L.push(`${c[0].i.split("/").pop()}|P1435|Q11409137|S854|"https://whc.unesco.org/en/danger/"|S813|+${T}T00:00:00Z/11`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_whs-in-danger.txt`, import.meta.url), L.join("\n") + "\n");
console.log("flagged", danger.length, "| statements", L.length - 1, "| no item:", none.join(", "));
