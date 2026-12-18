// Minecraft effects whose first version was missing from Mojang's manifest (minecraft-effects.mjs left them open): the first 19
// came with Beta 1.8's pre-release, Wither with 12w36a, Saturation with 1.6.1's pre-release, Darkness with the Deep Dark
// Experimental Snapshot (minecraft.wiki's Effect page, "Effect additions"). Placeholders EFF_<KEY> for the effect items until
// the effects CREATE is in; the resolve-placeholders specs are printed.
//   node mc-effects-first.mjs <dir with en_us.json>
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const en = JSON.parse(fs.readFileSync(process.argv[2].replace(/\/?$/, "/") + "en_us.json", "utf8"));
const FIRST19 = ["speed", "slowness", "haste", "mining_fatigue", "strength", "instant_health", "instant_damage", "jump_boost", "nausea", "regeneration", "resistance",
  "fire_resistance", "water_breathing", "invisibility", "blindness", "night_vision", "hunger", "weakness", "poison"];
const POTION = new Set(["regeneration", "speed", "fire_resistance", "instant_health", "night_vision", "strength", "jump_boost", "water_breathing", "invisibility", "poison", "weakness", "slowness", "instant_damage", "resistance", "wither"]);
const MAP = Object.fromEntries([...FIRST19.map(k => [k, "Java Edition Beta 1.8 Pre-release"]), ["wither", "Java Edition 12w36a"], ["saturation", "Java Edition 1.6.1 (pre-release)"], ["darkness", "Java Edition Deep Dark Experimental Snapshot 1"]]);
const Q = Object.fromEntries((await sparql(`SELECT ?i ?w WHERE { ?i wdt:P31 wd:Q142327211 ; wdt:P12473 ?w }`, { fresh: true })).map(b => [b.w.replace(/^enmcw:/, "").replace(/_/g, " "), b.i.split("/").pop()]));
const T = new Date().toLocaleDateString("sv-SE"), L = ["Minecraft effects: the Java Edition version that added each, for those whose version was missing from Mojang's manifest (minecraft.wiki's Effect page)"], specs = [];
for (const [k, title] of Object.entries(MAP)) { const v = Q[title]; if (!v) { console.error("no item for", title); continue; }
  const ph = "EFF_" + k.toUpperCase(); L.push(`${ph}|P4584|${v}|S854|"https://minecraft.wiki/w/Effect"|S813|+${T}T00:00:00Z/11`);
  specs.push(`"${ph}=${en["effect.minecraft." + k]}=${POTION.has(k) ? "potion effect" : "status effect"} in Minecraft"`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_minecraft-effects-first-appearance.txt`, import.meta.url), L.join("\n") + "\n");
console.log("lines", L.length - 1); fs.writeFileSync(new URL("../_data/minecraft/effects-first-specs.txt", import.meta.url), specs.join(" ") + "\n");
