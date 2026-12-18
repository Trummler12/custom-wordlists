// Minecraft's kinds of blocks and items as Wikidata classes (_data/minecraft/kind-classes.json; gaming/Minecraft_Classification.md):
// a _PRE CREATE with labels (en, and de from the German Minecraft Wiki's title or the game's own names), the minecraft.wiki ID and,
// for top kinds, P279 Minecraft block / item; a _POST with P279 between the new classes (placeholders CLS:<key>, resolved by
// mc-resolve-cls.mjs once the classes exist).
//   node mc-kind-classes.mjs <minecraft.wiki langlinks json>
import fs from "node:fs";
const K = JSON.parse(fs.readFileSync(new URL("../_data/minecraft/kind-classes.json", import.meta.url), "utf8")).classes;
const LL = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const T = new Date().toLocaleDateString("sv-SE"), JAVA = "Q105729297", BLOCK = "Q141550198", ITEM = "Q134932436";
// German where the German wiki has no linked page: compounds of the game's own names (Eichenholzzaun => Zaun, Holz from Eichenholz …)
const DE = { wood: "Holz", stripped_log: "entrindeter Stamm", fence: "Zaun", wooden_fence: "Holzzaun", door: "Tür", wooden_door: "Holztür", wooden_trapdoor: "Holzfalltür",
  wooden_button: "Holzknopf", stone_button: "Steinknopf", wooden_pressure_plate: "Holzdruckplatte", stone_pressure_plate: "Steindruckplatte", sign: "Schild",
  hanging_sign: "Hängeschild", candle: "Kerze", small_flower: "kleine Blume", coral_block: "Korallenblock", glazed_terracotta: "glasierte Keramik", nylium: "Nezel",
  wart_block: "Warzenblock", lantern: "Laterne", chain: "Kette", bars: "Gitter", chestplate: "Harnisch", leggings: "Beinschutz", boots: "Stiefel",
  wool_slab: "Wollstufe", concrete_slab: "Betonstufe", wool_stairs: "Wolltreppe", concrete_stairs: "Betontreppe" };
const pre = ["Minecraft: the game's kinds of blocks and items (stairs, slabs, ores, swords …) as classes, from its own block and item tags"];
const post = ["Minecraft: the kinds of blocks and items placed under each other as the game's tags nest them"];
// a tag stands for the class only where the class is exactly that tag (no members added, dropped or matched beside it)
const exact = c => c.tags?.length === 1 && !c.add && !c.drop && !c.match && !c.component;
const ref = c => exact(c) ? `|S248|${JAVA}|S958|"#minecraft:${c.tags[0].split("/")[1]}"` : c.wiki ? `|S854|"https://minecraft.wiki/w/${c.wiki.replace(/ /g, "_")}"|S813|+${T}T00:00:00Z/11` : `|S248|${JAVA}`;
const isItem = c => { let x = c; while (x && !/^Q/.test(x.parent)) x = K.find(k => k.key === x.parent); return x?.parent === ITEM; };
const deOf = c => DE[c.key] || (c.wiki && LL[c.wiki]?.ll?.de?.replace(/ \(.*\)$/, ""));
// "passive Minecraft-Kreatur": an adjective goes before, in lower case; the noun takes the prefix
const deLabel = d => { const w = d.split(" "); return w.length > 1 ? w.slice(0, -1).join(" ").toLowerCase() + " Minecraft-" + w.at(-1) : "Minecraft-" + d; };
let n = 0;
for (const c of K) {
  if (c.qid) { if (!/^Q/.test(c.parent)) post.push(`${c.qid}|P279|CLS:${c.parent}${ref(c)}`); continue; }
  const item = isItem(c), de = deOf(c);
  pre.push("CREATE", `LAST|Len|"Minecraft ${c.en}"`, `LAST|Den|"${item ? "kind of item" : "kind of block"} in Minecraft"`);
  if (de) pre.push(`LAST|Lde|"${deLabel(de)}"`, `LAST|Dde|"${item ? "Gegenstandsart" : "Blockart"} in Minecraft"`);
  if (exact(c)) pre.push(`LAST|Amul|"#minecraft:${c.tags[0].split("/")[1]}"`);
  if (c.wiki) pre.push(`LAST|P12473|"enmcw:${c.wiki.replace(/ /g, "_")}"`);
  if (/^Q/.test(c.parent)) pre.push(`LAST|P279|${c.parent}${ref(c)}`); else post.push(`CLS:${c.key}|P279|CLS:${c.parent}${ref(c)}`);
  n++; }
const B = new URL("../_data/QuickStatements/backlog/", import.meta.url);
fs.writeFileSync(new URL(`${T}_minecraft-kind-classes-create_PRE7.txt`, B), pre.join("\n") + "\n");
fs.writeFileSync(new URL(`${T}_POST7_minecraft-kind-classes-tree.txt`, B), post.join("\n") + "\n");
console.log("classes created", n, "| without de", K.filter(c => !c.qid && !deOf(c)).map(c => c.key).join(" ") || "none", "| tree lines", post.length - 1);
