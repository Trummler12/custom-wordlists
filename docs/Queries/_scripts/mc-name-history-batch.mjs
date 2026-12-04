// P1448 official name for Minecraft's blocks and items, every English name the game has given them, from name-history.json
// (mc-name-history.mjs): qualifiers P3415 start period / P3416 end period (the first and last Java version with that name, the
// current name without an end) and P580 / P582 (those versions' dates); old names also as en aliases. Decided 2026-12-01
// (Minecraft_Classification.md, "Names over time").
// A block's names run through its key before the Flattening (17w47a): the wiki's table of old and new translation keys
// (tile.stairsWood.name => block.minecraft.oak_stairs). An old key that maps to several new ones is left out (its names belong to
// one of them, and the table doesn't say which).
// German names stay out: German comes from the asset index from 1.6 on, which Mojang updates after the fact (23w16a's already
// has 1.20.3's "Niedriges Gras"), so its versions aren't the game's.
// Subjects are MC:<id> placeholders (mc-resolve-mc.mjs). Writes into backlog/.
//   node mc-name-history-batch.mjs
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const J = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), "utf8"));
const H = J("../_data/minecraft/name-history.json"), C = J("../_data/minecraft/classification.json");
const IB = [...J("../_data/minecraft/infobox.json"), ...J("../_data/minecraft/missing-versions.json")], M = J("../_data/minecraft/manifest.json").versions;
const pos = Object.fromEntries(H.order.map((v, i) => [v, i])), april = new Set(IB.filter(v => v.aprilFools).map(v => v.id));
const date = Object.fromEntries(M.map(v => [v.id, v.releaseTime.slice(0, 10)])), wikiOf = Object.fromEntries(IB.map(v => [v.id, v.wiki]));
const VER = Object.fromEntries((await sparql(`SELECT ?i ?v WHERE { ?i wdt:P31 wd:Q142327211 ; wdt:P348 ?v }`, { fresh: true })).map(b => [b.v, b.i.split("/").pop()]));
const WQ = Object.fromEntries((await sparql(`SELECT ?i ?w WHERE { ?i wdt:P31 wd:Q142327211 ; wdt:P12473 ?w }`, { fresh: true })).map(b => [b.w.replace(/^enmcw:/, "").replace(/_/g, " "), b.i.split("/").pop()]));
const qid = id => VER[id] || WQ[wikiOf[id]] || WQ[(wikiOf[id] || "").replace(/^Java Edition /, "")] || null;
// the Flattening's key table
const FL = Object.values((await (await fetch("https://minecraft.wiki/api.php?format=json&action=query&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles=Java_Edition_1.13/Flattening", { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } })).json()).query.pages)[0].revisions[0].slots.main["*"];
const oldOf = {}, uses = {};
{ const rows = FL.slice(FL.indexOf("=== Block translation strings ==="), FL.indexOf("=== Entity translation strings ===")).split("\n").filter(l => /^\|(<code>|―)/.test(l));
  for (let i = 0; i + 1 < rows.length; i += 2) { const o = rows[i].match(/<code>([^<]+)<\/code>/)?.[1], n = rows[i + 1].match(/<code>([^<]+)<\/code>/)?.[1]; if (n && o) { oldOf[n] = o; uses[o] = (uses[o] || 0) + 1; } } }
// the table pairs some rows wrongly (tile.cloth.black.name beside block.minecraft.white_wool: the wool rows go by another order):
// a pair holds where the game agrees, the old key's last English name and the new key's first one alike, or sharing a word and
// no clashing colour ("Wooden Stairs" => "Oak Stairs", "Oak Wood Planks" => "Oak Planks")
const COL = /\b(white|orange|magenta|light blue|yellow|lime|pink|light gray|silver|gray|cyan|purple|blue|brown|green|red|black)\b/gi;
const agrees = (o, n) => { const a = H.en[o]?.at(-1)?.[2], b = H.en[n]?.[0]?.[2]; if (!a || !b) return false; if (a === b) return true;
  const ca = (a.match(COL) || []).map(x => x.toLowerCase().replace("silver", "light gray")).sort().join(), cb = (b.match(COL) || []).map(x => x.toLowerCase()).sort().join();
  if (ca !== cb) return false; const wa = new Set(a.toLowerCase().split(/\W+/)); return b.toLowerCase().split(/\W+/).some(w => w.length > 2 && wa.has(w)); };
const rejected = [], pool = []; for (const [n, o] of Object.entries(oldOf)) if (!agrees(o, n)) { rejected.push(`${o} => ${n}`); pool.push([o, n]); delete oldOf[n]; }
// re-paired by the game: the rejected old key whose last English name is the new key's first (tile.cloth.white.name "White Wool"
// => block.minecraft.white_wool); only where exactly one old key of the pool fits
for (const [, n] of pool) { const b = H.en[n]?.[0]?.[2], fit = pool.filter(([o]) => H.en[o]?.at(-1)?.[2] === b).map(([o]) => o);
  if (b && new Set(fit).size === 1) { oldOf[n] = fit[0]; uses[fit[0]] = 1; } }
const repaired = pool.filter(([, n]) => oldOf[n]).length;
const JAVA = "Q105729297", L = ["Minecraft: the English names its blocks and items have had, version by version, from the game's language files"];
const tm = d => `+${d}T00:00:00Z/11`, c = { items: 0, names: 0, old: 0, noVersion: 0, sharedOld: 0, slips: 0 }, miss = new Set();
const nameOf = {}; for (const [id, r] of [...Object.entries(C.blocks), ...Object.entries(C.items)]) nameOf[r.name.en] ||= id;
const otherName = (n, id) => nameOf[n] && nameOf[n] !== id;
for (const [id, r] of [...Object.entries(C.blocks).filter(([, b]) => b.item), ...Object.entries(C.items).filter(([i]) => !C.blocks[i])]) {
  const key = (C.blocks[id] ? "block" : "item") + ".minecraft." + id, old = oldOf[key];
  if (old && uses[old] > 1) c.sharedOld++;
  const runs = [...(old && uses[old] === 1 ? (H.en[old] || []).map(x => [...x, old]) : []), ...(H.en[key] || []).map(x => [...x, key])]
    .filter(x => !(april.has(x[0]) && april.has(x[1]))).sort((a, b) => pos[a[0]] - pos[b[0]]);
  // one name across a gap (an April Fools version without the key) or across the key change is one run
  const m = []; for (const x of runs) { const p = m.at(-1); if (p && p[2] === x[2]) { if (pos[x[1]] > pos[p[1]]) p[1] = x[1]; } else m.push([...x]); }
  // a slip of the language file between two runs of one name, giving another block's name (Sandstone Slab read "Red Sandstone
  // Slab" in 14w32a to 14w32d): no name of its own
  for (let i = 1; i + 1 < m.length; i++) if (m[i - 1][2] === m[i + 1][2] && otherName(m[i][2], id)) { m[i - 1][1] = m[i + 1][1]; m.splice(i, 2); c.slips++; i--; }
  if (!m.length) continue; c.items++;
  const last = H.order.at(-1), label = m.at(-1)[2];
  for (const [i, [a, b, name, k]] of m.entries()) { const qa = qid(a), current = i === m.length - 1 && b === last, qb = current ? null : qid(b);
    if (!qa || (!current && !qb)) { c.noVersion++; miss.add(!qa ? a : b); continue; }
    L.push(`MC:${id}|P1448|en:"${name}"|P3415|${qa}|P580|${tm(date[a])}` + (current ? "" : `|P3416|${qb}|P582|${tm(date[b])}`) + `|S248|${JAVA}|S958|"${k}"`); c.names++;
    if (name !== label) { L.push(`MC:${id}|Aen|"${name}"`); c.old++; } } }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${new Date().toLocaleDateString("sv-SE")}_minecraft-name-history.txt`, import.meta.url), L.join("\n") + "\n");
console.log(JSON.stringify(c), "| versions without an item:", [...miss].slice(0, 20).join(" "));
console.log("old keys the game contradicts:", rejected.length, "| re-paired by name:", repaired); fs.writeFileSync(process.env.TEMP + "/mc-flattening-rejected.txt", rejected.join("\n") + "\n");
