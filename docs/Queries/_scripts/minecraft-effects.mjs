// Minecraft's status effects (Trummler, 2026-11-29: with potion effects told apart from the others):
//   PRE4:  the classes *Minecraft effect* (under *Minecraft concept* and *status effect*) and *Minecraft potion effect*.
//   POST4: an item per effect: names from the game's language files (effect.minecraft.*), P31 *Minecraft potion effect* where a
//          potion gives it (minecraft.wiki's Potion tables: 19 by name, Resistance by the Potion of the Turtle Master, Wither by
//          Bedrock's Potion of Decay), else *Minecraft effect*; P4584 the Java Edition version that added it (Effect page, its
//          history), where that version has an item; CLS_EFFECT / CLS_POTION placeholders until PRE4 is in.
//   node minecraft-effects.mjs <dir with en_us.json and lang/*.json>
import "./ua.mjs";
import fs from "node:fs"; import { sparql } from "./wd.mjs";
const D = process.argv[2].replace(/\/?$/, "/"), en = JSON.parse(fs.readFileSync(D + "en_us.json", "utf8"));
const LANG = { de_de: "de", es_es: "es", fr_fr: "fr", it_it: "it", ja_jp: "ja", ko_kr: "ko", zh_cn: "zh-hans", zh_tw: "zh-hant", ru_ru: "ru", pt_pt: "pt", pt_br: "pt-br",
  pl_pl: "pl", nl_nl: "nl", tr_tr: "tr", cs_cz: "cs", sv_se: "sv", da_dk: "da", fi_fi: "fi", hu_hu: "hu", uk_ua: "uk", el_gr: "el", he_il: "he", ro_ro: "ro", bg_bg: "bg",
  no_no: "nb", sk_sk: "sk", hr_hr: "hr", lt_lt: "lt", lv_lv: "lv", et_ee: "et", sl_si: "sl", sr_sp: "sr", id_id: "id", vi_vn: "vi", th_th: "th", ar_sa: "ar", ca_es: "ca", eu_es: "eu", gl_es: "gl" };
const files = Object.fromEntries(Object.keys(LANG).map(l => [l, JSON.parse(fs.readFileSync(D + "lang/" + l + ".json", "utf8"))]));
const T = new Date().toLocaleDateString("sv-SE"), W = p => `|S854|"https://minecraft.wiki/w/${p}"|S813|+${T}T00:00:00Z/11`;
const POTION = new Set(["regeneration", "speed", "fire_resistance", "instant_health", "night_vision", "strength", "jump_boost", "water_breathing", "invisibility",
  "slow_falling", "luck", "poison", "weakness", "slowness", "instant_damage", "infested", "oozing", "weaving", "wind_charged", "resistance", "wither"]);
// Java Edition version that added each effect (Effect page, "Effect additions"); the first 19 came in Beta 1.8's pre-release,
// Wither in 12w36a, Saturation in 1.6.1's pre-release and Darkness in the Deep Dark Experimental Snapshot, none of them in Mojang's
// manifest, so they wait for those version items.
const FIRST = { health_boost: "13w23b", absorption: "13w24b", levitation: "15w31a", glowing: "15w31a", luck: "15w44b", unluck: "15w44b", slow_falling: "18w14a",
  conduit_power: "18w15a", dolphins_grace: "18w19a", bad_omen: "18w47a", hero_of_the_village: "19w13a", wind_charged: "24w13a", weaving: "24w13a", oozing: "24w13a",
  infested: "24w13a", raid_omen: "24w13a", trial_omen: "24w13a", breath_of_the_nautilus: "25w41a" };
const ver = Object.fromEntries((await sparql(`SELECT ?i ?v WHERE { ?i wdt:P31 wd:Q142327211 ; wdt:P348 ?v }`, { fresh: true })).map(b => [b.v, b.i.split("/").pop()]));
const PRE = ["Minecraft: classes for the game's status effects, those a potion gives apart from the others",
  "CREATE", `LAST|Len|"Minecraft effect"`, `LAST|Lde|"Minecraft-Effekt"`, `LAST|Den|"status effect in Minecraft"`, `LAST|Dde|"Statuseffekt in Minecraft"`,
  `LAST|P279|Q141550113${W("Effect")}`, `LAST|P279|Q2030113${W("Effect")}`,
  "CREATE", `LAST|Len|"Minecraft potion effect"`, `LAST|Lde|"Minecraft-Trankeffekt"`, `LAST|Den|"status effect in Minecraft that a potion gives"`, `LAST|Dde|"Statuseffekt in Minecraft, den ein Trank verleiht"`,
  `LAST|P279|Q141550113${W("Potion")}`, `LAST|P279|Q2030113${W("Potion")}`];
const POST = ["Minecraft: an item for each status effect, with its names in the game's languages, its kind (potion effect or other) and the version that added it",
  `CLS_POTION|P279|CLS_EFFECT${W("Potion")}`];
const keys = Object.keys(en).filter(k => /^effect\.minecraft\.[a-z_]+$/.test(k)).map(k => k.slice(17));
const page = k => encodeURI(en["effect.minecraft." + k].replace(/ /g, "_")).replace(/'/g, "%27");
let waiting = [];
for (const k of keys) { const p = POTION.has(k);
  POST.push("CREATE", `LAST|Len|${JSON.stringify(en["effect.minecraft." + k])}`, `LAST|Den|"${p ? "potion effect" : "status effect"} in Minecraft"`, `LAST|Dde|"${p ? "Trankeffekt" : "Statuseffekt"} in Minecraft"`);
  for (const [loc, lg] of Object.entries(LANG)) { const v = files[loc]["effect.minecraft." + k]; if (v) POST.push(`LAST|L${lg}|${JSON.stringify(v)}`); }
  POST.push(`LAST|P31|${p ? "CLS_POTION" + W("Potion") : "CLS_EFFECT" + W("Effect")}`, `LAST|P1441|Q49740${W("Effect")}`, `LAST|P8345|Q25445348${W("Effect")}`);
  if (FIRST[k] && ver[FIRST[k]]) POST.push(`LAST|P4584|${ver[FIRST[k]]}${W("Effect")}`); else waiting.push(k); }
// Bedrock Edition's own effect, not in the Java files
POST.push("CREATE", `LAST|Len|"Fatal Poison"`, `LAST|Den|"status effect in Minecraft: Bedrock Edition"`, `LAST|Dde|"Statuseffekt in Minecraft: Bedrock Edition"`,
  `LAST|P31|CLS_EFFECT${W("Fatal_Poison")}`, `LAST|P1441|Q49740${W("Fatal_Poison")}`, `LAST|P8345|Q25445348${W("Fatal_Poison")}`);
const dir = new URL("../_data/QuickStatements/", import.meta.url);
fs.writeFileSync(new URL(`${T}_minecraft-effect-classes_PRE4.txt`, dir), PRE.join("\n") + "\n");
fs.writeFileSync(new URL(`backlog/${T}_POST4_minecraft-effects-create.txt`, dir), POST.join("\n") + "\n");
console.log("effects", keys.length + 1, "| potion", keys.filter(k => POTION.has(k)).length, "| first appearance waits:", waiting.join(", "));
