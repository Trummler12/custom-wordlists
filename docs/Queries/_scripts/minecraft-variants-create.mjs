// Minecraft mob variants that the game names itself: the 22 predefined tropical fish and the 14 villager professions, one item
// each, modelled like Minecraft Earth's variants (P31 Minecraft mob, P279 the mob), labels from the game's language files.
//   node minecraft-variants-create.mjs <dir with en_us.json and lang/*.json>
import fs from "node:fs";
const D = process.argv[2].replace(/\/?$/, "/"), en = JSON.parse(fs.readFileSync(D + "en_us.json", "utf8"));
const LANG = { de_de: "de", es_es: "es", fr_fr: "fr", it_it: "it", ja_jp: "ja", ko_kr: "ko", zh_cn: "zh-hans", zh_tw: "zh-hant", ru_ru: "ru", pt_pt: "pt", pt_br: "pt-br",
  pl_pl: "pl", nl_nl: "nl", tr_tr: "tr", cs_cz: "cs", sv_se: "sv", da_dk: "da", fi_fi: "fi", hu_hu: "hu", uk_ua: "uk", el_gr: "el", he_il: "he", ro_ro: "ro", bg_bg: "bg",
  no_no: "nb", sk_sk: "sk", hr_hr: "hr", lt_lt: "lt", lv_lv: "lv", et_ee: "et", sl_si: "sl", sr_sp: "sr", id_id: "id", vi_vn: "vi", th_th: "th", ar_sa: "ar", ca_es: "ca", eu_es: "eu", gl_es: "gl" };
const files = Object.fromEntries(Object.keys(LANG).map(l => [l, JSON.parse(fs.readFileSync(D + "lang/" + l + ".json", "utf8"))]));
const T = new Date().toLocaleDateString("sv-SE"), REF = `|S248|Q105729297|S813|+${T}T00:00:00Z/11`;
const GROUPS = [
  { prefix: "entity.minecraft.tropical_fish.predefined.", parent: "Q114353585", den: "tropical fish variant in Minecraft", dde: "Tropenfisch-Variante in Minecraft", skip: [] },
  { prefix: "entity.minecraft.villager.", parent: "Q111515116", den: "villager profession in Minecraft", dde: "Dorfbewohner-Beruf in Minecraft", skip: ["entity.minecraft.villager.none"] } ];
const L = ["Minecraft: the mob variants the game names itself (the predefined tropical fish, the villager professions), with their names in the game's languages"];
let n = 0;
for (const g of GROUPS) for (const k of Object.keys(en).filter(k => k.startsWith(g.prefix) && k.split(".").length === g.prefix.split(".").length && !g.skip.includes(k))) {
  if (en[k] === "Villager") continue;
  L.push("CREATE", `LAST|Len|${JSON.stringify(en[k])}`, `LAST|Den|${JSON.stringify(g.den)}`, `LAST|Dde|${JSON.stringify(g.dde)}`);
  for (const [loc, lg] of Object.entries(LANG)) { const v = files[loc][k]; if (v) L.push(`LAST|L${lg}|${JSON.stringify(v)}`); }
  for (const s of ["P31|Q113904998", `P279|${g.parent}`, "P1441|Q49740", "P1441|Q105729297", "P8345|Q25445348", "P1080|Q26945014", "P170|Q1129295"]) L.push(`LAST|${s}${REF}`);
  n++; }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_minecraft-variants-create.txt`, import.meta.url), L.join("\n") + "\n");
console.log("items", n, "| lines", L.length - 1);
