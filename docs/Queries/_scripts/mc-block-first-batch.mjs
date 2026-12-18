// P4584 for Minecraft's blocks and items from _data/minecraft/blocks-items-first-final.json (mc-block-first-wiki.mjs), only where
// it decided. Sources as for the mobs: the game (Java Edition, its language file key) where the game decided, minecraft.wiki's page
// where the wiki did, both where both agree. Subjects are MC:<id> placeholders (the new items carry "minecraft:<id>" as a mul alias;
// resolved by mc-resolve-mc.mjs once the CREATEs are in), or the QID of an item that existed before.
//   node mc-block-first-batch.mjs
import fs from "node:fs"; import { sparql } from "./wd.mjs";
const J = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), "utf8"));
const O = J("../_data/minecraft/blocks-items-first-final.json"), CL = J("../_data/minecraft/classification.json");
const existing = Object.fromEntries(fs.readFileSync(new URL("../_data/minecraft/existing-blocks-items.txt", import.meta.url), "utf8").trim().split(/\r?\n/).map(l => { const m = l.match(/^(\S+) ".*?": (Q\d+)/); return [m[1], m[2]]; }));
const VER = Object.fromEntries((await sparql(`SELECT ?i ?v WHERE { ?i wdt:P31 wd:Q142327211 ; wdt:P348 ?v }`, { fresh: true })).map(b => [b.v, b.i.split("/").pop()]));
const VP = Object.fromEntries([...J("../_data/minecraft/infobox.json"), ...J("../_data/minecraft/missing-versions.json")].map(v => [v.id, v.wiki]));
const T = new Date().toLocaleDateString("sv-SE"), JAVA = "Q105729297", page = p => `"https://minecraft.wiki/w/${encodeURI(p.replace(/ /g, "_"))}"`;
const L = ["Minecraft: the Java Edition version each block and item first appeared in, from the game's own language files and minecraft.wiki's history"], miss = [];
for (const [id, r] of Object.entries(O)) { if (!r.final) continue;
  const key = r.gameKey || (CL.blocks[id] ? "block" : "item") + ".minecraft." + id, subj = existing[id] || "MC:" + id;
  const v = r.why.startsWith("wiki") ? r.wikiQ || VER[r.final] : VER[r.final]; if (!v) { miss.push(`${id} (${r.final})`); continue; }
  const ref = r.why.startsWith("game and wiki") ? `|S248|${JAVA}|S958|"${key}"|S854|${page(r.page)}|S813|+${T}T00:00:00Z/11`
    // mc-block-first-game.mjs: the game's key, and the version's own wiki page that adds it
    : r.why.startsWith("game (its key before the Flattening)") ? `|S248|${JAVA}|S958|"${key}"|S854|${page(r.page)}|S813|+${T}T00:00:00Z/11`
    : r.why.startsWith("game; on a shared wiki page") ? `|S248|${JAVA}|S958|"${key}"|S854|${page(VP[r.final])}|S813|+${T}T00:00:00Z/11`
    : r.why.startsWith("game") ? `|S248|${JAVA}|S958|"${key}"` : `|S854|${page(r.page)}|S813|+${T}T00:00:00Z/11`;
  L.push(`${subj}|P4584|${v}${ref}`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_minecraft-blocks-items-first-appearance.txt`, import.meta.url), L.join("\n") + "\n");
console.log("lines", L.length - 1, "| version without an item", miss.length, miss.join(", "));
