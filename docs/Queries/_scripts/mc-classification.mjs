// Minecraft's own classification of its blocks and items, every layer the game itself defines, joined per block and item:
//   kind tags (data/minecraft/tags, hierarchical), code class chain (unobfuscated since 26.1), BlockFamilies (material sets with
//   variant roles), colour and copper collections, creative tabs (Java), item components (food, tool, equippable slot …), and
//   Bedrock's creative group names (resource_pack/texts/*.lang: the only official, translated names for the kind groups).
// Inputs in <dir>, made beforehand (no game code is run, class files are only read):
//   ex/ = the 26.3 server jar unpacked; classes.json (mc-class-read.mjs); tabs.json (mc-class-tabs.mjs on `javap -c -p -v` of
//   CreativeModeTabs); families.json (BlockFamilies, from `javap -c -p`); rblock.json / ritem.json / ic.json (misode/mcmeta
//   26.3-registries block + item, 26.3-summary item_components); bed_en.lang / bed_de.lang (Mojang/bedrock-samples); de_de.json.
//   node mc-classification.mjs <dir>
import fs from "node:fs"; import path from "node:path";
const D = process.argv[2], J = f => JSON.parse(fs.readFileSync(path.join(D, f), "utf8"));
const blocks = J("rblock.json"), itemsAll = J("ritem.json"), C = J("classes.json"), tabs = J("tabs.json"), F = J("families.json"), IC = J("ic.json");
const en = J("ex/assets/minecraft/lang/en_us.json"), de = J("de_de.json");
const lang = f => Object.fromEntries(fs.readFileSync(path.join(D, f), "utf8").split(/\r?\n/).map(l => l.replace(/\t*#.*$/, "").match(/^(itemGroup\.name\.\w+)=(.*)$/)).filter(Boolean).map(m => [m[1].slice(15), m[2].trim()]));
const BE = { en: lang("bed_en.lang"), de: lang("bed_de.lang") };
const COLORS = ["white", "orange", "magenta", "light_blue", "yellow", "lime", "pink", "gray", "light_gray", "cyan", "purple", "blue", "brown", "green", "red", "black"];
const COLL = { bed: "bed", wool: "wool", wool_stairs: "wool_stairs", wool_slab: "wool_slab", stained_glass: "stained_glass", dyed_terracotta: "terracotta", stained_glass_pane: "stained_glass_pane", carpet: "carpet", banner: "banner", wall_banner: "wall_banner", dyed_shulker_box: "shulker_box", glazed_terracotta: "glazed_terracotta", concrete: "concrete", concrete_stairs: "concrete_stairs", concrete_slab: "concrete_slab", concrete_powder: "concrete_powder", dyed_candle: "candle", dyed_candle_cake: "candle_cake" };
// the collections' lambdas register through helpers the reader can't follow; their class is the helper's
const FIX = { wool_stairs: "StairBlock", wool_slab: "SlabBlock", concrete_stairs: "StairBlock", concrete_slab: "SlabBlock" };
const sc = k => (k || "").split("/").pop();
const chainOf = k => { const out = []; let x = Object.keys(C.sup).find(s => sc(s) === k); while (x && !/Object$/.test(x)) { out.push(sc(x)); x = C.sup[x]; } return out; };
// tags, expanded through nested #tags
function loadTags(kind) { const out = {}; (function walk(d, pre) { for (const f of fs.readdirSync(d, { withFileTypes: true })) { if (f.isDirectory()) walk(path.join(d, f.name), pre + f.name + "/"); else out[pre + f.name.replace(/\.json$/, "")] = JSON.parse(fs.readFileSync(path.join(d, f.name))).values.map(v => typeof v === "string" ? v : v.id); } })(path.join(D, "ex/data/minecraft/tags", kind), ""); return out; }
const expand = (T, t, seen = new Set()) => { const out = new Set(); for (const v of T[t] || []) { if (v.startsWith("#")) { const s = v.slice(11); if (!seen.has(s)) { seen.add(s); for (const x of expand(T, s, seen)) out.add(x); } } else out.add(v.replace("minecraft:", "")); } return out; };
const BT = loadTags("block"), IT = loadTags("item");
const BM = Object.fromEntries(Object.keys(BT).map(t => [t, expand(BT, t)])), IM = Object.fromEntries(Object.keys(IT).map(t => [t, expand(IT, t)]));
// tags that say what a thing *is*; the rest say how it behaves (mineable/, needs_, *_spawnable_on, supports_ …) and are no classes
const KIND_B = "logs logs_that_burn oak_logs spruce_logs birch_logs jungle_logs acacia_logs dark_oak_logs mangrove_logs cherry_logs pale_oak_logs poplar_logs crimson_stems warped_stems bamboo_blocks planks wool wool_carpets wool_slabs wool_stairs slabs wooden_slabs concrete_slabs stairs wooden_stairs concrete_stairs walls fences wooden_fences fence_gates doors wooden_doors trapdoors wooden_trapdoors buttons wooden_buttons stone_buttons pressure_plates wooden_pressure_plates stone_pressure_plates all_signs signs standing_signs wall_signs all_hanging_signs ceiling_hanging_signs wall_hanging_signs banners beds candles candle_cakes flowers small_flowers saplings leaves ores coal_ores iron_ores copper_ores gold_ores redstone_ores emerald_ores lapis_ores diamond_ores rails shulker_boxes anvil cauldrons corals coral_plants wall_corals coral_blocks campfires crops cave_vines concrete concrete_powders terracotta glazed_terracotta ice sand dirt mud nylium moss_blocks wart_blocks stone_bricks skulls flower_pots lanterns chains bars copper copper_chests copper_golem_statues lightning_rods beehives portals fire snow grass_blocks wooden_shelves speleothems".split(" ").filter(t => BM[t]);
const KIND_I = "swords axes pickaxes shovels hoes spears head_armor chest_armor leg_armor foot_armor arrows boats chest_boats bundles dyes eggs fishes meat coals compasses decorated_pot_sherds harnesses metal_nuggets trim_materials".split(" ").filter(t => IM[t]);
// Java tag => Bedrock creative group (its translated name)
const BEDROCK = { planks: "planks", walls: "walls", fences: "fence", fence_gates: "fenceGate", stairs: "stairs", doors: "door", slabs: "slab", wool: "wool", wool_carpets: "woolCarpet", concrete_powders: "concretePowder", concrete: "concrete", terracotta: "stainedClay", glazed_terracotta: "glazedTerracotta", ores: "ore", logs: "log", leaves: "leaves", saplings: "sapling", crops: "crop", flowers: "flower", beds: "bed", anvil: "anvil", shulker_boxes: "shulkerBox", skulls: "skull", rails: "rail", pressure_plates: "pressurePlate", trapdoors: "trapdoor", banners: "banner", coral_blocks: "coral", corals: "coral_decorations", buttons: "buttons", all_signs: "sign", all_hanging_signs: "hanging_sign", wart_blocks: "netherWartBlock", candles: "candles", lightning_rods: "lightning_rod", copper: "copper", copper_golem_statues: "copper_golem_statue", bars: "bars", chains: "chains", lanterns: "lanterns", wooden_shelves: "shelf",
  swords: "sword", axes: "axe", pickaxes: "pickaxe", shovels: "shovel", hoes: "hoe", spears: "spear", head_armor: "helmet", chest_armor: "chestplate", leg_armor: "leggings", foot_armor: "boots", arrows: "arrow", boats: "boat", chest_boats: "chestboat", bundles: "bundles", dyes: "dye", decorated_pot_sherds: "potterySherds", harnesses: "harnesses" };
const fam = {}; for (const [k, f] of Object.entries(F)) for (const [role, ...bs] of f.v) for (const b of bs) (fam[b] ||= []).push({ family: k.toLowerCase(), role });
const tabOf = {}; for (const [t, l] of Object.entries(tabs)) for (const x of l) { const id = x.replace(/^@/, ""), tab = t.replace("itemGroup.", "");
  const coll = COLL[id] ? COLL[id] : ["dye", "bundle", "harness", "cushion"].includes(id) ? id : null;
  for (const m of coll ? COLORS.map(c => c + "_" + coll) : [id]) (tabOf[m] ||= []).push(tab); }
const out = { blocks: {}, items: {}, kindTags: { block: KIND_B, item: KIND_I }, bedrockGroups: BE, tagChildren: { block: Object.fromEntries(KIND_B.map(t => [t, BT[t].filter(v => v.startsWith("#")).map(v => v.slice(11))])), item: Object.fromEntries(KIND_I.map(t => [t, IT[t].filter(v => v.startsWith("#")).map(v => v.slice(11))])) } };
const nameOf = (k, id) => ({ en: en[`${k}.minecraft.${id}`], de: de[`${k}.minecraft.${id}`] });
for (const b of blocks) {
  let cls = sc(C.blocks[b]?.cls), collection = null;
  if (!C.blocks[b]) { const col = COLORS.find(c => b.startsWith(c + "_")), rest = col && b.slice(col.length + 1), ck = col && Object.keys(COLL).find(k => COLL[k] === rest);
    if (ck) { cls = FIX[ck] || sc(C.blocks["@" + ck].cls); collection = { kind: "colour", set: ck, colour: col }; }
    else { const st = (b.match(/^(?:waxed_)?(exposed|weathered|oxidized)_/) || [])[1] || "unaffected", waxed = b.startsWith("waxed_");
      let r = b.replace(/^waxed_/, "").replace(/^(exposed|weathered|oxidized)_/, ""); if (r === "copper") r = "copper_block";
      if (C.blocks["@" + r]) { cls = sc(C.blocks["@" + r].cls); collection = { kind: "copper", set: r, state: st, waxed }; } } }
  out.blocks[b] = { name: nameOf("block", b), kinds: KIND_B.filter(t => BM[t].has(b)), class: chainOf(cls), families: fam[b] || [], collection, tabs: tabOf[b] || [], item: itemsAll.includes(b) };
}
const bset = new Set(blocks);
const COMP = { food: "food", tool: "tool", weapon: "weapon", jukebox_playable: "music disc", provides_pottery_pattern: "pottery sherd", provides_banner_patterns: "banner pattern", provides_trim_material: "trim material", entity_data: "spawn egg (or entity item)", bucket_entity_data: "mob bucket", map_decorations: "explorer map", dye: "dye", bundle_contents: "bundle", potion_contents: "potion" };
for (const i of itemsAll.filter(i => !bset.has(i))) { const c = IC[i] || {};
  out.items[i] = { name: nameOf("item", i), kinds: KIND_I.filter(t => IM[t].has(i)), class: chainOf(sc(C.items[i]?.cls)), components: Object.keys(COMP).filter(k => c["minecraft:" + k]).map(k => COMP[k]), slot: c["minecraft:equippable"]?.slot || null, tabs: tabOf[i] || [] }; }
fs.writeFileSync(new URL("../_data/minecraft/classification.json", import.meta.url), JSON.stringify(out, null, 1));
// coverage
const B = Object.values(out.blocks), I = Object.values(out.items), clsN = {}; for (const b of B) clsN[b.class[0]] = (clsN[b.class[0]] || 0) + 1;
const grouped = b => b.kinds.length || b.families.length || b.collection || (b.class[0] !== "Block" && clsN[b.class[0]] >= 2);
console.log("blocks", B.length, "| kind tag", B.filter(b => b.kinds.length).length, "| family", B.filter(b => b.families.length).length, "| collection", B.filter(b => b.collection).length, "| shared class", B.filter(b => b.class[0] !== "Block" && clsN[b.class[0]] >= 2).length, "| any group", B.filter(grouped).length, "| creative tab", B.filter(b => b.tabs.length).length, "| with an item", B.filter(b => b.item).length, "| group or tab, among those with an item", B.filter(b => b.item && (grouped(b) || b.tabs.length)).length);
console.log("items", I.length, "| kind tag", I.filter(i => i.kinds.length).length, "| component kind", I.filter(i => i.components.length || i.slot).length, "| either", I.filter(i => i.kinds.length || i.components.length || i.slot).length, "| creative tab", I.filter(i => i.tabs.length).length, "| none of these:", Object.entries(out.items).filter(([, i]) => !i.kinds.length && !i.components.length && !i.slot && !i.tabs.length).map(([k]) => k).join(" "));
console.log("Bedrock groups mapped", Object.keys(BEDROCK).length, "of", Object.keys(BE.en).length, "| translated languages", fs.readdirSync(D).filter(f => /^bed_.*\.lang$/.test(f)).length, "fetched");
