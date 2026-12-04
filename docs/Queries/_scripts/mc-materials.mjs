// P186 made from material for Minecraft's blocks and items, from the game's own data (classification.json, the item tags):
//   blocks of a block family (BlockFamilies): the family's base block (Andesite Stairs <= Andesite, Oak Sign <= Oak Planks); not
//     the logs of a wood family (the planks come from them), not hanging signs (made from stripped logs), not cobbled forms (mined
//     from the base, not made of it)
//   tools: the tool material tag (#diamond_tool_materials = Diamond; #wooden_tool_materials = #planks, the class)
//   armour: the repair tag (#repairs_leather_armor = Leather, #repairs_turtle_helmet, #repairs_wolf_armor); not chainmail, whose
//     repair item (iron ingot) is no material of it
// Subjects and values are MC:<id> placeholders (resolved by mc-resolve-mc.mjs). Writes into backlog/.
//   node mc-materials.mjs <scratch tag dir: data/minecraft/tags/item>
import fs from "node:fs";
const J = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), "utf8"));
const C = J("../_data/minecraft/classification.json"), KQ = J("../_data/minecraft/kind-classes-qids.json"), tagDir = process.argv[2];
const tag = n => JSON.parse(fs.readFileSync(`${tagDir}/${n}.json`, "utf8")).values;
const JAVA = "Q105729297", T = new Date().toLocaleDateString("sv-SE"), L = [], seen = new Set();
const val = v => v === "#minecraft:planks" ? KQ.planks : "MC:" + v.replace("minecraft:", "");
const add = (s, v, ref) => { const k = s + "|" + v; if (seen.has(k) || "MC:" + s === v) return; seen.add(k); L.push(`MC:${s}|P186|${v}|S248|${JAVA}|S958|"${ref}"`); };
// block families
const SKIP = new Set(["base", "log", "strippedLog", "cobbled", "hangingSign", "customHangingSign"]);
const base = {}; for (const [id, b] of Object.entries(C.blocks)) for (const f of b.families || []) if (f.role === "base") base[f.family] = id;
const famCount = {};
for (const [id, b] of Object.entries(C.blocks)) { if (!b.item) continue;
  for (const f of b.families || []) { if (SKIP.has(f.role) || !base[f.family]) continue;
    add(id, "MC:" + base[f.family], `BlockFamilies.${f.family.toUpperCase()}`); famCount[f.role] = (famCount[f.role] || 0) + 1; } }
// tools and armour
const TOOL = { wooden: "wooden", stone: "stone", copper: "copper", iron: "iron", golden: "gold", diamond: "diamond", netherite: "netherite" };
const ARMOR = { leather: "leather", copper: "copper", iron: "iron", golden: "gold", diamond: "diamond", netherite: "netherite" };
const toolKinds = new Set(["swords", "axes", "pickaxes", "shovels", "hoes", "spears"]), armorKinds = new Set(["head_armor", "chest_armor", "leg_armor", "foot_armor"]);
let tools = 0, armor = 0;
for (const [id, it] of Object.entries(C.items)) { const pre = id.split("_")[0];
  if (it.kinds.some(k => toolKinds.has(k)) && TOOL[pre]) { for (const v of tag(`${TOOL[pre]}_tool_materials`)) add(id, val(v), `#minecraft:${TOOL[pre]}_tool_materials`); tools++; }
  else if (it.kinds.some(k => armorKinds.has(k)) && ARMOR[pre]) { for (const v of tag(`repairs_${ARMOR[pre]}_armor`)) add(id, val(v), `#minecraft:repairs_${ARMOR[pre]}_armor`); armor++; } }
for (const [id, t] of [["turtle_helmet", "repairs_turtle_helmet"], ["wolf_armor", "repairs_wolf_armor"]]) if (C.items[id]) { for (const v of tag(t)) add(id, val(v), `#minecraft:${t}`); armor++; }
const out = new URL(`../_data/QuickStatements/backlog/${T}_minecraft-materials.txt`, import.meta.url);
fs.writeFileSync(out, ["Minecraft: what its blocks, tools and armour are made from, from the game's block families and material tags", ...L].join("\n") + "\n");
console.log("lines", L.length, "| family roles", JSON.stringify(famCount), "| tools", tools, "| armour", armor);
