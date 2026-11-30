// Demon Slayer: English names for the characters that came in with Japanese names only (demon-slayer-characters-2.mjs), as
// Aniplex of America's character page for the first arc gives them; each pair checked by its voice actor on both pages
// (千葉繁 = Shigeru Chiba for 善逸の師匠 = "Zenitsu's teacher" …). Run once those items exist.
//   node demon-slayer-en-names.mjs
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const T = new Date().toLocaleDateString("sv-SE"), SRC = "https://demonslayer-anime.com/risshihen/character/";
const N = { "お堂の鬼": "Demon in the temple", "手鬼": "Hand Demon", "沼の鬼": "Demon in the bog", "母蜘蛛": "Spider Demon (Mother)", "兄蜘蛛": "Spider Demon (Elder Brother)",
  "姉蜘蛛": "Spider Demon (Elder Sister)", "父蜘蛛": "Spider Demon (Father)", "善逸の師匠": "Zenitsu's teacher" };
const V = Object.keys(N).map(j => JSON.stringify(j) + "@ja").join(" ");
const rows = await sparql(`SELECT ?l ?i ?en WHERE { VALUES ?l { ${V} } ?i rdfs:label ?l ; wdt:P1441 wd:Q24862683 . OPTIONAL { ?i rdfs:label ?en FILTER(LANG(?en)="en") } }`, { fresh: true });
const by = {}; for (const b of rows) (by[b.l] ||= []).push({ q: b.i.split("/").pop(), en: b.en });
const L = ["Demon Slayer: Kimetsu no Yaiba: English names for characters of the first arc, as Aniplex of America's character page gives them"], miss = [];
for (const [ja, en] of Object.entries(N)) { const h = by[ja] || []; if (h.length !== 1) { miss.push(`${ja} (${h.length})`); continue; } if (h[0].en) { miss.push(`${ja} has en "${h[0].en}"`); continue; }
  L.push(`${h[0].q}|Len|${JSON.stringify(en)}`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/labels/${T}_demon-slayer-english-names.txt`, import.meta.url), L.join("\n") + "\n");
console.log("labels", L.length - 1, "| not set:", miss.join(", ") || "none", "| source", SRC);
