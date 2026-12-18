// Minecraft mobs the game has and Wikidata lacks (the spawn-egg mobs without an item, see minecraft-mob-labels.mjs): one CREATE each,
// modelled like the recent mob items (Sniffer, Bogged): P31 Minecraft mob, P1441 the game and its Java Edition, P8345 the franchise,
// P1080 the universe, P170 Mojang Studios, P12473 the minecraft.wiki page. Names from the game's language files, so each statement
// cites the Java Edition itself. Also P31 Minecraft mob on Villager, Piglin and Ender Dragon, which are typed only as species.
//   node minecraft-mob-create.mjs <dir with en_us.json and lang/*.json> <release, e.g. 26.3>
import fs from "node:fs";
const D = process.argv[2].replace(/\/?$/, "/"), REL = process.argv[3], en = JSON.parse(fs.readFileSync(D + "en_us.json", "utf8"));
const LANG = { de_de: "de", es_es: "es", fr_fr: "fr", it_it: "it", ja_jp: "ja", ko_kr: "ko", zh_cn: "zh-hans", zh_tw: "zh-hant", ru_ru: "ru", pt_pt: "pt", pt_br: "pt-br",
  pl_pl: "pl", nl_nl: "nl", tr_tr: "tr", cs_cz: "cs", sv_se: "sv", da_dk: "da", fi_fi: "fi", hu_hu: "hu", uk_ua: "uk", el_gr: "el", he_il: "he", ro_ro: "ro", bg_bg: "bg",
  no_no: "nb", sk_sk: "sk", hr_hr: "hr", lt_lt: "lt", lv_lv: "lv", et_ee: "et", sl_si: "sl", sr_sp: "sr", id_id: "id", vi_vn: "vi", th_th: "th", ar_sa: "ar", ca_es: "ca", eu_es: "eu", gl_es: "gl" };
const DESC = { en: "fictional species in Minecraft", de: "Kreatur in Minecraft", es: "criatura de Minecraft", fr: "créature de Minecraft", it: "creatura di Minecraft", pt: "criatura de Minecraft", "pt-br": "criatura de Minecraft",
  nl: "wezen in Minecraft", pl: "stworzenie w grze Minecraft", ru: "существо в Minecraft", ja: "Minecraftに登場するモブ", "zh-hans": "《我的世界》中的生物", "zh-hant": "《當個創世神》中的生物" };
const NEW = ["breeze", "camel_husk", "copper_golem", "happy_ghast", "nautilus", "parched", "zombie_nautilus"];
const REF = `|S248|Q105729297|S813|+${new Date().toLocaleDateString("sv-SE")}T00:00:00Z/11`;   // stated in: Minecraft: Java Edition
const files = Object.fromEntries(Object.keys(LANG).map(l => [l, JSON.parse(fs.readFileSync(D + "lang/" + l + ".json", "utf8"))]));
const L = [`Minecraft: the mobs of Java Edition ${REL} that had no item, created with their names in the game's own languages; Villager, Piglin and Ender Dragon typed as Minecraft mob`];
for (const m of NEW) { const name = en["entity.minecraft." + m]; if (!name) throw new Error(m);
  L.push("CREATE", `LAST|Len|${JSON.stringify(name)}`, `LAST|Den|${JSON.stringify(DESC.en)}`);
  for (const [loc, lg] of Object.entries(LANG)) { const v = files[loc]["entity.minecraft." + m]; if (!v) continue; L.push(`LAST|L${lg}|${JSON.stringify(v)}`); if (DESC[lg]) L.push(`LAST|D${lg}|${JSON.stringify(DESC[lg])}`); }
  for (const s of ["P31|Q113904998", "P1441|Q49740", "P1441|Q105729297", "P8345|Q25445348", "P1080|Q26945014", "P170|Q1129295"]) L.push(`LAST|${s}${REF}`);
  L.push(`LAST|P12473|"enmcw:${name.replace(/ /g, "_")}"`); }
for (const q of ["Q111515116", "Q114351858", "Q98962795"]) L.push(`${q}|P31|Q113904998${REF}`);
const out = new URL(`../_data/QuickStatements/backlog/${new Date().toLocaleDateString("sv-SE")}_minecraft-mobs-create.txt`, import.meta.url);
fs.writeFileSync(out, L.join("\n") + "\n"); console.log("lines", L.length - 1, "| items", NEW.length);
