// Minecraft: Bedrock Edition version links, once the version items exist (mc-bedrock-create.mjs): P361 the release a beta or
// preview leads to, P155 / P156 the neighbours, and on each release P527 its betas and previews in release order (P1545), as the
// infoboxes give them; the infobox names versions short ("1.16.0", "beta 1.16.0.51", "Preview 1.21.130.22", "v0.15.0 alpha"),
// resolved against the pages' titles. Source as for the item: Mojang's changelog where cited, else the page.
//   node mc-bedrock-links.mjs <bedrock-versions.json>
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const B = JSON.parse(fs.readFileSync(process.argv[2], "utf8")), T = new Date().toLocaleDateString("sv-SE");
const MON = { January: 1, February: 2, March: 3, April: 4, May: 5, June: 6, July: 7, August: 8, September: 9, October: 10, November: 11, December: 12 };
// a beta's period ("July 10 ~ 26, 2019", "March 26 ~ April 2, 2020") counts from its first day, as in mc-bedrock-create.mjs
const range = s => { const m = (s || "").match(/(January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2}) ~ (?:[A-Z][a-z]+ )?\d{1,2}, (\d{4})/); return m ? `${m[1]} ${m[2]}, ${m[3]}` : s; };
const key = s0 => { const s = range(s0), m = (s || "").match(/(January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2}),? (\d{4})/); return m ? `${m[3]}-${String(MON[m[1]]).padStart(2, "0")}-${m[2].padStart(2, "0")}` : "9999"; };
const V = B.filter(v => key(v.date) !== "9999").sort((a, b) => key(a.date).localeCompare(key(b.date)) || a.wiki.localeCompare(b.wiki, "en", { numeric: true }));
const Q = Object.fromEntries((await sparql(`SELECT ?i ?w WHERE { ?i wdt:P31 wd:Q142327213 ; wdt:P12473 ?w }`, { fresh: true })).map(b => [b.w.replace(/^enmcw:/, "").replace(/_/g, " "), b.i.split("/").pop()]));
const q = n => { if (!n) return null; const x = n.replace(/^v(?=\d)/, ""); for (const p of ["Bedrock Edition ", "Pocket Edition ", "Bedrock Edition beta ", "Pocket Edition v", "Pocket Edition "]) { const r = Q[p + n] || Q[p + x]; if (r) return r; } return null; };
const wikiUrl = t => `https://minecraft.wiki/w/${encodeURI(t.replace(/ /g, "_"))}`, R = v => `|S854|"${v.src || wikiUrl(v.wiki)}"|S813|+${T}T00:00:00Z/11`;
const L = ["Minecraft: Bedrock Edition versions linked: each beta or preview to the release it leads to, each version to the one before and after it, and each release to its betas and previews in order"];
const miss = new Set(), seen = new Set(), push = l => { const k = l.split("|").slice(0, 3).join("|"); if (!seen.has(k)) { seen.add(k); L.push(l); } };
for (const v of V) { const s = Q[v.wiki]; if (!s) { miss.add(v.wiki); continue; }
  for (const [p, n] of [["P361", v.parent], ["P155", v.prev], ["P156", v.next]]) { if (!n) continue; const o = q(n); if (!o) { miss.add(n); continue; } if (o !== s) push(`${s}|${p}|${o}${R(v)}`); } }
const kids = {}; for (const v of V) { const r = q(v.parent), s = Q[v.wiki]; if (r && s && r !== s) (kids[r] ||= []).push(v); }
for (const [r, ks] of Object.entries(kids)) ks.forEach((v, i) => push(`${r}|P527|${Q[v.wiki]}|P1545|"${i + 1}"${R(v)}`));
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_minecraft-bedrock-versions-links.txt`, import.meta.url), L.join("\n") + "\n");
console.log("version items", Object.keys(Q).length, "| lines", L.length - 1, "| names without an item:", [...miss].join(" ; "));
