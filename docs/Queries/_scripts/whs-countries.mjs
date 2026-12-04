// World Heritage Sites against the states UNESCO's list names for them (the ISO codes after the image URL: "al,mk"): the countries
// (P17) an item lacks, on the item per World Heritage ID (P757, suffixes dropped; the one with heritage designation World Heritage
// Site first), each referenced to the site's UNESCO page. The basis of the `transboundary` group (sites of several states).
//   node whs-countries.mjs <saved list text>
import fs from "node:fs"; import { sparql } from "./wd.mjs";
const t = fs.readFileSync(process.argv[2], "utf8"), iso = {};
for (const r of t.split(/(?=https:\/\/whc\.unesco\.org\/en\/list\/\d+(?!\.))/).slice(1)) { const id = (r.match(/^https:\/\/whc\.unesco\.org\/en\/list\/(\d+)\1/) || [])[1];
  const m = r.match(/site_[^.]+\.(?:jpg|jpeg|png|gif)((?:[a-z]{2},)*[a-z]{2})/i); if (id && m) iso[id] = m[1].split(","); }
const C = {}; for (const b of await sparql(`SELECT ?c ?a2 WHERE { ?c wdt:P297 ?a2 . FILTER NOT EXISTS { ?c wdt:P576 [] } }`)) C[b.a2.toLowerCase()] = b.c.split("/").pop();
const rows = await sparql(`SELECT ?i ?v ?whs (GROUP_CONCAT(DISTINCT STRAFTER(STR(?c), "entity/"); separator=",") AS ?cs) WHERE { ?i wdt:P757 ?v . BIND(EXISTS { ?i wdt:P1435 wd:Q9259 } AS ?whs) OPTIONAL { ?i wdt:P17 ?c } } GROUP BY ?i ?v ?whs`, { fresh: true });
const by = {}; for (const b of rows) (by[b.v.replace(/[a-z]+$/i, "")] ||= []).push(b);
const T = new Date().toLocaleDateString("sv-SE"), L = ["World Heritage Sites: the countries (P17) UNESCO's list names for each site, where the item lacked one"], unknown = new Set();
let multi = 0, multiOk = 0;
for (const [id, codes] of Object.entries(iso)) { const c = (by[id] || []).sort((a, b) => (b.whs === "true") - (a.whs === "true"))[0]; if (!c) continue;
  const have = (c.cs || "").split(",").filter(Boolean), want = codes.map(x => C[x] || (unknown.add(x), null)).filter(Boolean);
  if (codes.length > 1) { multi++; if (want.every(w => have.includes(w))) multiOk++; }
  for (const w of want.filter(w => !have.includes(w))) L.push(`${c.i.split("/").pop()}|P17|${w}|S854|"https://whc.unesco.org/en/list/${id}"|S813|+${T}T00:00:00Z/11`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_whs-countries.txt`, import.meta.url), L.join("\n") + "\n");
console.log("sites with codes", Object.keys(iso).length, "| of several states", multi, "(complete on Wikidata", multiOk + ")", "| statements", L.length - 1, "| codes without a country item:", [...unknown].join(","));
