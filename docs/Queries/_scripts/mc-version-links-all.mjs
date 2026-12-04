// Minecraft: Java Edition version links over all version items: the manifest's 927 and the 333 minecraft.wiki adds (PRE6), so the
// links that pointed to a version outside the manifest, left out before, go in now: P361 the release a development version
// leads to, P155 / P156 its neighbours (the infobox's), and on each release P527 its development versions in release order
// (P1545). The order is recounted over all of them; where it moved for a statement the parts batch set, that statement is removed
// and set again with its new number (so this batch runs after 2026-11-29_minecraft-java-releases-parts.txt). Statements the
// earlier batches hold already are not repeated. Items found by their page (P12473).
//   node mc-version-links-all.mjs <infobox.json> <missing-versions.json> <earlier links batch> <earlier parts batch>
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const [ibFile, missFile, linksFile, partsFile] = process.argv.slice(2);
const T = new Date().toLocaleDateString("sv-SE");
const MON = { January: 1, February: 2, March: 3, April: 4, May: 5, June: 6, July: 7, August: 8, September: 9, October: 10, November: 11, December: 12 };
const dateKey = s => { const m = (s || "").match(/(January|February|March|April|May|June|July|August|September|October|November|December) (\d{1,2}),? (\d{4})/);
  return m ? `${m[3]}-${String(MON[m[1]]).padStart(2, "0")}-${m[2].padStart(2, "0")}` : null; };
const A = JSON.parse(fs.readFileSync(ibFile, "utf8")).map(v => ({ ...v, t: v.time.slice(0, 19) }));
const B = JSON.parse(fs.readFileSync(missFile, "utf8")).map(v => ({ ...v, t: dateKey(v.date) ? dateKey(v.date) + "T12:00:00" : null }));
const V = [...A, ...B].filter(v => v.t).sort((a, b) => a.t.localeCompare(b.t));
const Q = Object.fromEntries((await sparql(`SELECT ?i ?w WHERE { ?i wdt:P31 wd:Q142327211 ; wdt:P12473 ?w }`, { fresh: true })).map(b => [b.w.replace(/^enmcw:/, "").replace(/_/g, " "), b.i.split("/").pop()]));
const byName = {}; for (const v of V) { byName[v.wiki.replace(/^Java Edition /, "")] ||= v.wiki; byName[v.id] ||= v.wiki; }
// the infoboxes of the early builds name their neighbours short ("0.0.2a", "0.0.12a_02", "20100227-1414"): try the series prefixes
const PREFIX = ["", "Classic ", "Indev ", "Infdev ", "Alpha ", "Alpha v", "Beta ", "pre-Classic ", "Indev 0.31 "];
const q = name => { if (!name) return null; const n = name.replace(/_(\d+)$/, " $1");
  for (const p of PREFIX) for (const x of [p + name, p + n]) { const r = Q[x] || Q["Java Edition " + x] || Q[byName[x]]; if (r) return r; } return null; };
console.log("version items with a page", Object.keys(Q).length);
const url = t => `https://minecraft.wiki/w/${encodeURI(t.replace(/ /g, "_"))}`, R = t => `|S854|"${url(t)}"|S813|+${T}T00:00:00Z/11`;
const done = new Set(fs.readFileSync(linksFile, "utf8").split("\n").map(l => l.split("|").slice(0, 3).join("|")));
const oldParts = new Map(fs.readFileSync(partsFile, "utf8").split("\n").filter(l => /\|P527\|/.test(l)).map(l => { const p = l.split("|"); return [p[0] + "|" + p[2], p[4]]; }));
const L = ["Minecraft: Java Edition versions linked with the versions minecraft.wiki adds to Mojang's manifest: their release, their neighbours, and each release's development versions recounted in order"];
let links = 0, moved = 0, added = 0; const miss = new Set();
for (const v of V) { const s = q(v.wiki); if (!s) { miss.add(v.wiki); continue; }
  for (const [p, n] of [["P361", v.parent], ["P155", v.prev], ["P156", v.next]]) { if (!n) continue; const o = q(n); if (!o) { miss.add(n); continue; }
    if (o === s || done.has(`${s}|${p}|${o}`)) continue; L.push(`${s}|${p}|${o}${R(v.wiki)}`); links++; } }
const kids = {}; for (const v of V) { const r = q(v.parent), s = q(v.wiki); if (r && s && r !== s) (kids[r] ||= []).push(v); }
for (const [r, ks] of Object.entries(kids)) ks.forEach((v, i) => { const s = q(v.wiki), n = `"${i + 1}"`, old = oldParts.get(r + "|" + s);
  if (old === n) return;
  if (old) { L.push(`-${r}|P527|${s}`); moved++; } else added++;
  L.push(`${r}|P527|${s}|P1545|${n}${R(v.wiki)}`); });
// two manifest ids can share a page (and so an item): one line per statement
const seen = new Set(), U = L.filter(l => { const k = l.split("|").slice(0, 3).join("|"); if (seen.has(k)) return false; seen.add(k); return true; });
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_minecraft-java-versions-links-2.txt`, import.meta.url), U.join("\n") + "\n");
console.log("versions", V.length, "| new links", links, "| parts added", added, "| parts renumbered", moved, "| names without an item:", [...miss].slice(0, 25).join(", "), miss.size > 25 ? `… (${miss.size})` : "");
