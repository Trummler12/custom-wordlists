// World Heritage criteria (P2614) for the sites that carry none, from UNESCO's list (saved as text, tags stripped; the criteria
// follow the category: "Cultural(ii)(iii)(vi)"), on the item per World Heritage ID (P757, suffixes dropped; the one with heritage
// designation World Heritage Site first), each referenced to the site's UNESCO page. Also counts items whose criteria differ.
//   node whs-criteria.mjs <saved list text>
import fs from "node:fs"; import { sparql } from "./wd.mjs";
const C = { i: "Q23038972", ii: "Q23038976", iii: "Q23038977", iv: "Q23038978", v: "Q23038979", vi: "Q23038980", vii: "Q23038981", viii: "Q23038983", ix: "Q23038985", x: "Q23038986" };
const t = fs.readFileSync(process.argv[2], "utf8"), crit = {};
for (const r of t.split(/(?=https:\/\/whc\.unesco\.org\/en\/list\/\d+(?!\.))/).slice(1)) { const id = (r.match(/^https:\/\/whc\.unesco\.org\/en\/list\/(\d+)\1/) || [])[1];
  const c = r.match(/(Cultural|Natural|Mixed)((?:\([ivx]+\))+)[01]\d{4}/); if (id && c) crit[id] = [...c[2].matchAll(/\(([ivx]+)\)/g)].map(m => m[1]); }
const rows = await sparql(`SELECT ?i ?v ?whs (GROUP_CONCAT(DISTINCT STRAFTER(STR(?c), "entity/"); separator=",") AS ?cs) WHERE { ?i wdt:P757 ?v . BIND(EXISTS { ?i wdt:P1435 wd:Q9259 } AS ?whs) OPTIONAL { ?i wdt:P2614 ?c } } GROUP BY ?i ?v ?whs`, { fresh: true });
const by = {}; for (const b of rows) (by[b.v.replace(/[a-z]+$/i, "")] ||= []).push(b);
const T = new Date().toLocaleDateString("sv-SE"), L = ["World Heritage Sites: selection criteria (P2614) as UNESCO's list gives them, where the item lacked them"]; let differ = 0, none = 0; const extra = [];
for (const [id, cs] of Object.entries(crit)) { const c = (by[id] || []).sort((a, b) => (b.whs === "true") - (a.whs === "true"))[0]; if (!c) { none++; continue; }
  const have = (c.cs || "").split(",").filter(Boolean), want = cs.map(x => C[x]);
  // a criterion UNESCO lists and the item lacks is added; one the item has beyond UNESCO's stays (an earlier nomination?) and is counted
  if (want.some(w => !have.includes(w)) || have.some(h => !want.includes(h))) differ++;
  if (have.some(h => !want.includes(h))) extra.push(`${c.i.split("/").pop()} ${id}: ${have.filter(h => !want.includes(h)).join(",")}`);
  for (const w of want.filter(w => !have.includes(w))) L.push(`${c.i.split("/").pop()}|P2614|${w}|S854|"https://whc.unesco.org/en/list/${id}"|S813|+${T}T00:00:00Z/11`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_whs-criteria.txt`, import.meta.url), L.join("\n") + "\n");
console.log("sites", Object.keys(crit).length, "| statements", L.length - 1, "| on items that had none", new Set(L.slice(1).map(l => l.split("|")[0])).size, "| differing", differ, "| no item", none, "| beyond UNESCO's:", extra.length); console.log(extra.slice(0, 12).join("; "));
