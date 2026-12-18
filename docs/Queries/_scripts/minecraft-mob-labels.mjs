// Minecraft mobs: their official names from the game's own language files (Mojang's assets for the current release; the mobs are
// the entities that have a spawn egg), as labels on the Minecraft mob items (Q113904998, and Villager, Piglin, Ender Dragon) where
// the item has no label in that language. Matched by the English name; names that map to several items are left out.
//   node minecraft-mob-labels.mjs <dir with en_us.json and lang/*.json>
import fs from "node:fs"; import { sparql } from "./wd.mjs";
const D = process.argv[2].replace(/\/?$/, "/"), en = JSON.parse(fs.readFileSync(D + "en_us.json", "utf8"));
// Minecraft locale => Wikidata language code
const LANG = { de_de: "de", es_es: "es", fr_fr: "fr", it_it: "it", ja_jp: "ja", ko_kr: "ko", zh_cn: "zh-hans", zh_tw: "zh-hant", ru_ru: "ru", pt_pt: "pt", pt_br: "pt-br",
  pl_pl: "pl", nl_nl: "nl", tr_tr: "tr", cs_cz: "cs", sv_se: "sv", da_dk: "da", fi_fi: "fi", hu_hu: "hu", uk_ua: "uk", el_gr: "el", he_il: "he", ro_ro: "ro", bg_bg: "bg",
  no_no: "nb", sk_sk: "sk", hr_hr: "hr", lt_lt: "lt", lv_lv: "lv", et_ee: "et", sl_si: "sl", sr_sp: "sr", id_id: "id", vi_vn: "vi", th_th: "th", ar_sa: "ar", ca_es: "ca", eu_es: "eu", gl_es: "gl" };
const mobs = Object.keys(en).filter(k => /^item\.minecraft\.[a-z_]+_spawn_egg$/.test(k)).map(k => k.replace(/^item\.minecraft\.|_spawn_egg$/g, "")).filter(m => en["entity.minecraft." + m]);
const EXTRA = "wd:Q111515116 wd:Q114351858 wd:Q98962795";   // Villager, Piglin, Ender Dragon: Minecraft's, typed otherwise
const rows = await sparql(`SELECT ?i ?l ?ll WHERE { { ?i wdt:P31 wd:Q113904998 } UNION { VALUES ?i { ${EXTRA} } } ?i rdfs:label ?l FILTER(LANG(?l)="en") OPTIONAL { ?i rdfs:label ?ll } }`, { fresh: true });
const byEn = {}, has = {}; for (const b of rows) { const q = b.i.split("/").pop(); (byEn[b.l.toLowerCase()] ||= new Set()).add(q); if (b.ll) (has[q] ||= new Set()).add(b["ll@lang"] || ""); }
// language tags of existing labels: one query per item set, as the helper flattens tags away
const tag = await sparql(`SELECT ?i (GROUP_CONCAT(LANG(?ll); separator=",") AS ?langs) WHERE { { ?i wdt:P31 wd:Q113904998 } UNION { VALUES ?i { ${EXTRA} } } ?i rdfs:label ?ll } GROUP BY ?i`, { fresh: true });
const langsOf = Object.fromEntries(tag.map(b => [b.i.split("/").pop(), new Set(b.langs.split(","))]));
const files = Object.fromEntries(Object.keys(LANG).filter(l => fs.existsSync(D + "lang/" + l + ".json")).map(l => [l, JSON.parse(fs.readFileSync(D + "lang/" + l + ".json", "utf8"))]));
// a description where the item has none, so that "Biene" the mob stays apart from the bee (only languages the wording is sure in)
const DESC = { de: "Kreatur in Minecraft", es: "criatura de Minecraft", fr: "créature de Minecraft", it: "creatura di Minecraft", pt: "criatura de Minecraft", "pt-br": "criatura de Minecraft",
  nl: "wezen in Minecraft", pl: "stworzenie w grze Minecraft", ru: "существо в Minecraft", ja: "Minecraftに登場するモブ", "zh-hans": "《我的世界》中的生物", "zh-hant": "《當個創世神》中的生物" };
const dTag = await sparql(`SELECT ?i (GROUP_CONCAT(LANG(?d); separator=",") AS ?langs) WHERE { { ?i wdt:P31 wd:Q113904998 } UNION { VALUES ?i { ${EXTRA} } } ?i schema:description ?d } GROUP BY ?i`, { fresh: true });
const descOf = Object.fromEntries(dTag.map(b => [b.i.split("/").pop(), new Set(b.langs.split(","))]));
const L = ["Minecraft mobs: their official names in the game's own languages as labels, with a short description where the item had none"], amb = [], none = [];
for (const m of mobs) { const set = byEn[en["entity.minecraft." + m].toLowerCase()]; if (!set) { none.push(en["entity.minecraft." + m]); continue; } if (set.size > 1) { amb.push(en["entity.minecraft." + m]); continue; }
  const q = [...set][0];
  for (const [loc, lg] of Object.entries(LANG)) { const name = files[loc]?.["entity.minecraft." + m]; if (!name || langsOf[q]?.has(lg)) continue; if (DESC[lg] && !descOf[q]?.has(lg)) L.push(`${q}|D${lg}|${JSON.stringify(DESC[lg])}`); L.push(`${q}|L${lg}|${JSON.stringify(name)}`); } }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${new Date().toLocaleDateString("sv-SE")}_minecraft-mob-labels.txt`, import.meta.url), L.join("\n") + "\n");
console.log("mobs", mobs.length, "| labels", L.length - 1, "| no item:", none.join(", "), "| several items:", amb.join(", "));
