// Naruto: P4584 for the character items that lack it, from the Naruto wiki's infobox (`manga debut`, the chapter number, read by
// _data/naruto/infobox.mjs into infobox.json; the items by qids.json). Sourced to the manga chapter itself. Only the manga: the
// `anime debut` number counts *Naruto* and *Shippūden* episodes alike (chapter 454 beside episode 199), so which series it means
// isn't in the field; anime-only characters stay for a pass that reads the episode pages. A debut in a databook is listed.
//   node naruto-char-debuts.mjs
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const MANGA = "Q26971382", T = new Date().toLocaleDateString("sv-SE");
const rd = f => JSON.parse(fs.readFileSync(new URL(`../_data/naruto/${f}`, import.meta.url), "utf8"));
const I = rd("infobox.json"), Q = rd("qids.json");
const live = await sparql(`SELECT DISTINCT ?i WHERE { { ?i wdt:P1441 wd:${MANGA} } UNION { ?i wdt:P1441 wd:Q25929253 } UNION { ?i wdt:P1441 wd:Q12500134 } ?i wdt:P31/wdt:P279* wd:Q95074 . FILTER NOT EXISTS { ?i wdt:P4584 [] } }`, { fresh: true });
const open = new Set(live.map(b => b.i.split("/").pop()));
const L = ["Naruto: the first appearance of its characters, each sourced to the manga chapter that introduces them"], skip = { databook: [], noManga: 0 }, seen = new Set();
for (const [k, v] of Object.entries(I)) { const q = Q[k]; if (!v || !q || !open.has(q) || seen.has(q)) continue; seen.add(q);
  const ch = String(v["manga debut"] || "").trim();
  if (/^Databook/i.test(String(v["manga type"] || ""))) { skip.databook.push(q); continue; }
  if (!/^\d+$/.test(ch)) { skip.noManga++; continue; }
  L.push(`${q}|P4584|${MANGA}|S248|${MANGA}|S792|"${ch}"`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_naruto-character-debuts.txt`, import.meta.url), L.join("\n") + "\n");
console.log("open items", open.size, "| matched", seen.size, "| lines", L.length - 1, "| databook debut", skip.databook.join(" ") || "none", "| no manga chapter", skip.noManga, "| open items without infobox data", [...open].filter(q => !seen.has(q)).length);
