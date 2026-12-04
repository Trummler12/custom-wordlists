// Minecraft's blocks (those with an item) and items as Wikidata items, the model of gaming/Minecraft_Classification.md: P31 block
// type / item type, P279 their kind classes (CLS:<key>, mc-resolve-cls.mjs) or Minecraft block / item, P462 the colour of the
// colour sets, the game and editions (Bedrock where bedrock-samples lists the same ID), names in the game's 39 main languages, the
// resource ID as a mul alias. Items that already exist (an en label of the name, tied to Minecraft) are listed, not created.
// No P4584 here (a pass of its own); no technical forms (wall signs, potted plants, crop stages: no item of their own).
//   node mc-blocks-items-create.mjs <dir: en_us.json, lang/*.json, bitems.json>
import fs from "node:fs"; import { sparql } from "./wd.mjs";
const D = process.argv[2].replace(/\/?$/, "/"), J = f => JSON.parse(fs.readFileSync(f, "utf8"));
const en = J(D + "en_us.json"), CL = J(new URL("../_data/minecraft/classification.json", import.meta.url));
const K = J(new URL("../_data/minecraft/kind-classes.json", import.meta.url)).classes;
const bedrock = new Set(J(D + "bitems.json").data_items.map(x => x.name.replace("minecraft:", "")));
const LANG = { de_de: "de", es_es: "es", fr_fr: "fr", it_it: "it", ja_jp: "ja", ko_kr: "ko", zh_cn: "zh-hans", zh_tw: "zh-hant", ru_ru: "ru", pt_pt: "pt", pt_br: "pt-br",
  pl_pl: "pl", nl_nl: "nl", tr_tr: "tr", cs_cz: "cs", sv_se: "sv", da_dk: "da", fi_fi: "fi", hu_hu: "hu", uk_ua: "uk", el_gr: "el", he_il: "he", ro_ro: "ro", bg_bg: "bg",
  no_no: "nb", sk_sk: "sk", hr_hr: "hr", lt_lt: "lt", lv_lv: "lv", et_ee: "et", sl_si: "sl", sr_sp: "sr", id_id: "id", vi_vn: "vi", th_th: "th", ar_sa: "ar", ca_es: "ca", eu_es: "eu", gl_es: "gl" };
const files = Object.fromEntries(Object.keys(LANG).map(l => [l, J(D + "lang/" + l + ".json")]));
// colours: the game's 16 dye colours (Q-IDs from WDQS, 2026-12-01; light blue and light gray have no exact colour item)
const COLOUR = { white: "Q23444", orange: "Q39338", magenta: "Q3276756", light_blue: "Q1602687", yellow: "Q943", lime: "Q906936", pink: "Q429220", gray: "Q42519",
  light_gray: "Q24837023", cyan: "Q180778", purple: "Q3257809", blue: "Q1088", brown: "Q47071", green: "Q3133", red: "Q3142", black: "Q23445" };
const JAVA = "Q105729297", BEDROCK = "Q6016926", GAME = "Q49740", FRANCHISE = "Q25445348", UNIV = "Q26945014", MOJANG = "Q1129295";
const BLOCK = "Q141550198", ITEM = "Q134932436", BLOCK_TYPE = "Q118274151", ITEM_TYPE = "Q141551099", REF = `|S248|${JAVA}`;
// members of each kind class
const IC = J(D + "ic.json");
const kindsOf = (id, isBlock) => K.filter(c => {
  if (c.drop?.includes(id)) return false;
  if (c.add?.includes(id)) return true;
  if (c.tags?.some(t => { const [kind, name] = t.split("/"); return kind === (isBlock ? "block" : "item") && ((isBlock ? CL.blocks[id] : CL.items[id])?.kinds || []).includes(name); })) return true;
  if (c.match && new RegExp(c.match).test(id) && (isBlock ? !!CL.blocks[id] : !!CL.items[id])) return true;
  if (c.component && IC[id]?.["minecraft:" + c.component]) return true;
  return false; });
// the most specific classes only: drop a class whose child is also held
const narrow = cs => cs.filter(c => !cs.some(o => o !== c && o.parent === c.key));
const recs = [];
for (const [id, b] of Object.entries(CL.blocks)) if (b.item && id !== "air") recs.push({ id, block: true, key: "block.minecraft." + id, col: b.collection?.kind === "colour" ? b.collection.colour : null });
for (const id of Object.keys(CL.items)) recs.push({ id, block: false, key: "item.minecraft." + id, col: COLOUR[id.match(/^(light_blue|light_gray|[a-z]+)_(dye|bundle|harness|cushion)$/)?.[1]] ? id.match(/^(light_blue|light_gray|[a-z]+)_/)[1] : null });
// names; where several share one (Music Disc, Banner Pattern, Smithing Template), the game's second line goes in brackets
// some language files carry stray line breaks and doubled spaces in a name
const tidy = v => v == null ? v : v.replace(/\s+/g, " ").trim().normalize("NFC");
const nameIn = (file, r) => tidy(file[r.key]);
// QuickStatements takes a string between its outer quotes as it stands and unescapes nothing: JSON.stringify's \" landed as a
// backslash in the Serbian names with quotes ("Делић грнчарије \"Пецарош\"", 2026-12-01)
const qs = v => `"${v}"`;
const count = {}; for (const r of recs) count[nameIn(en, r)] = (count[nameIn(en, r)] || 0) + 1;
const label = (file, r) => { const n = nameIn(file, r); if (!n) return null; if (count[nameIn(en, r)] < 2) return n;
  const d = file[r.key + ".desc"] || file[`jukebox_song.minecraft.${r.id.replace("music_disc_", "")}`] || file[`trim_pattern.minecraft.${r.id.replace("_armor_trim_smithing_template", "")}`] || (r.id.startsWith("netherite_upgrade") ? file["upgrade.minecraft.netherite_upgrade"] : null);
  return d ? `${n} (${tidy(d)})` : null; };
// existing items: an en label or alias equal to the name, tied to Minecraft
// other things of the same name, not the block or item: a region file format, two mods, two server programs, the fish mobs, a Minecraft world (alias Map)
const NOT_SAME = new Set(["Q130680087", "Q114396238", "Q114396277", "Q142199267", "Q142184282", "Q114353575", "Q114353585", "Q118274566"]);
const casings = n => [...new Set([n, n.toLowerCase(), n[0] + n.slice(1).toLowerCase()])];
const names = [...new Set(recs.map(r => nameIn(en, r)))], existing = {};
for (let k = 0; k < names.length; k += 50) {
  const rows = await sparql(`SELECT ?n ?i ?d WHERE { VALUES ?n { ${names.slice(k, k + 50).flatMap(casings).map(n => JSON.stringify(n) + "@en").join(" ")} } ?i rdfs:label|skos:altLabel ?n .
    OPTIONAL { ?i schema:description ?d FILTER(LANG(?d) = "en") }
    FILTER(EXISTS { ?i wdt:P1441|wdt:P8345|wdt:P1080|wdt:P31|wdt:P279 ?m VALUES ?m { wd:${GAME} wd:${JAVA} wd:${BEDROCK} wd:${FRANCHISE} wd:${UNIV} wd:${BLOCK_TYPE} wd:${ITEM_TYPE} wd:${BLOCK} wd:${ITEM} } } || CONTAINS(LCASE(COALESCE(?d, "")), "minecraft")) }`, { fresh: true });
  for (const b of rows) { const q = b.i.split("/").pop(); if (NOT_SAME.has(q)) continue; const n = names.find(x => x.toLowerCase() === b.n.toLowerCase()); (existing[n] ||= []).push(`${q} [${b.d || ""}]`); } }
const T = new Date().toLocaleDateString("sv-SE"), out = [], skipped = [], noLabel = [];
for (const r of recs) {
  const n = nameIn(en, r); if (existing[n]) { skipped.push(`${r.id} "${n}": ${existing[n].join("; ")}`); continue; }
  const l = label(en, r); if (!l) { noLabel.push(r.id); continue; }
  const L = ["CREATE", `LAST|Len|${qs(l)}`, `LAST|Den|"${r.block ? "block" : "item"} in Minecraft"`];
  const de = label(files.de_de, r); if (de) L.push(`LAST|Lde|${qs(de)}`, `LAST|Dde|"${r.block ? "Block" : "Gegenstand"} in Minecraft"`);
  for (const [loc, lg] of Object.entries(LANG)) { if (lg === "de") continue; const v = label(files[loc], r); if (v) L.push(`LAST|L${lg}|${qs(v)}`); }
  L.push(`LAST|Amul|"minecraft:${r.id}"`);
  L.push(`LAST|P31|${r.block ? BLOCK_TYPE : ITEM_TYPE}${REF}`);
  const ks = narrow(kindsOf(r.id, r.block));
  if (ks.length) for (const c of ks) L.push(`LAST|P279|${c.key === "planks" ? (/^(crimson|warped)_/.test(r.id) ? "Q141550547" : "Q141550540") : c.qid || "CLS:" + c.key}${REF}`); else L.push(`LAST|P279|${r.block ? BLOCK : ITEM}${REF}`);
  if (r.col) L.push(`LAST|P462|${COLOUR[r.col]}${REF}`);
  for (const s of [`P1441|${GAME}`, `P1441|${JAVA}`, ...(bedrock.has(r.id) ? [`P1441|${BEDROCK}`] : []), `P8345|${FRANCHISE}`, `P1080|${UNIV}`, `P170|${MOJANG}`]) L.push(`LAST|${s}${REF}`);
  out.push({ block: r.block, lines: L }); }
// split below 10,000 commands per file, blocks first
const parts = []; let cur = [];
for (const o of out.sort((a, b) => b.block - a.block)) { if (cur.length + o.lines.length > 9500) { parts.push(cur); cur = []; } cur.push(...o.lines); }
if (cur.length) parts.push(cur);
parts.forEach((p, i) => fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_POST7_minecraft-blocks-items-create-${i + 1}.txt`, import.meta.url),
  [`Minecraft: its blocks and items, named in the game's languages and placed under their kinds (part ${i + 1} of ${parts.length})`, ...p].join("\n") + "\n"));
fs.writeFileSync(new URL("../_data/minecraft/existing-blocks-items.txt", import.meta.url), skipped.join("\n") + "\n");
console.log("records", recs.length, "| created", out.length, `(blocks ${out.filter(o => o.block).length}, items ${out.filter(o => !o.block).length})`, "| existing, not created", skipped.length, "| no unique label", noLabel.length, noLabel.join(" "), "| files", parts.length);
