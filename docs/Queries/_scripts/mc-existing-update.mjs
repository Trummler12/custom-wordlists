// The Minecraft blocks and items that already have a Wikidata item (_data/minecraft/existing-blocks-items.txt, from
// mc-blocks-items-create.mjs): only what they lack, never replacing: labels in the game's languages where the item has none, the
// resource ID as a mul alias, P31 block / item type, P279 the kind class, the editions. Same model as the CREATE.
//   node mc-existing-update.mjs <dir: en_us.json, lang/*.json, bitems.json, ic.json>
import fs from "node:fs"; import { sparql } from "./wd.mjs";
const D = process.argv[2].replace(/\/?$/, "/"), J = f => JSON.parse(fs.readFileSync(f, "utf8"));
const en = J(D + "en_us.json"), CL = J(new URL("../_data/minecraft/classification.json", import.meta.url)), IC = J(D + "ic.json");
const K = J(new URL("../_data/minecraft/kind-classes.json", import.meta.url)).classes, bedrock = new Set(J(D + "bitems.json").data_items.map(x => x.name.replace("minecraft:", "")));
const LANG = { de_de: "de", es_es: "es", fr_fr: "fr", it_it: "it", ja_jp: "ja", ko_kr: "ko", zh_cn: "zh-hans", zh_tw: "zh-hant", ru_ru: "ru", pt_pt: "pt", pt_br: "pt-br",
  pl_pl: "pl", nl_nl: "nl", tr_tr: "tr", cs_cz: "cs", sv_se: "sv", da_dk: "da", fi_fi: "fi", hu_hu: "hu", uk_ua: "uk", el_gr: "el", he_il: "he", ro_ro: "ro", bg_bg: "bg",
  no_no: "nb", sk_sk: "sk", hr_hr: "hr", lt_lt: "lt", lv_lv: "lv", et_ee: "et", sl_si: "sl", sr_sp: "sr", id_id: "id", vi_vn: "vi", th_th: "th", ar_sa: "ar", ca_es: "ca", eu_es: "eu", gl_es: "gl" };
const files = Object.fromEntries(Object.keys(LANG).map(l => [l, J(D + "lang/" + l + ".json")]));
const tidy = v => v == null ? v : v.replace(/\s+/g, " ").trim().normalize("NFC");
const JAVA = "Q105729297", BEDROCK = "Q6016926", GAME = "Q49740", REF = `|S248|${JAVA}`;
const rows = fs.readFileSync(new URL("../_data/minecraft/existing-blocks-items.txt", import.meta.url), "utf8").trim().split(/\r?\n/).map(l => { const m = l.match(/^(\S+) ".*?": (Q\d+)/); return { id: m[1], q: m[2] }; });
const Q = rows.map(r => "wd:" + r.q).join(" ");
const have = {}; for (const b of await sparql(`SELECT ?i ?lang WHERE { VALUES ?i { ${Q} } ?i rdfs:label ?l BIND(LANG(?l) AS ?lang) }`, { fresh: true })) (have[b.i.split("/").pop()] ||= new Set()).add(b.lang);
const st = {}; for (const b of await sparql(`SELECT ?i ?p ?o WHERE { VALUES ?i { ${Q} } VALUES ?p { wdt:P31 wdt:P279 wdt:P1441 } ?i ?p ?o }`, { fresh: true })) (st[b.i.split("/").pop()] ||= new Set()).add(b.p.split("/").pop() + "|" + b.o.split("/").pop());
const kinds = (id, isBlock) => K.filter(c => !c.drop?.includes(id) && (c.add?.includes(id) || c.tags?.some(t => { const [k, n] = t.split("/"); return k === (isBlock ? "block" : "item") && ((isBlock ? CL.blocks[id] : CL.items[id])?.kinds || []).includes(n); }) || (c.match && new RegExp(c.match).test(id)) || (c.component && IC[id]?.["minecraft:" + c.component])));
const narrow = cs => cs.filter(c => !cs.some(o => o !== c && o.parent === c.key));
const L = ["Minecraft: blocks and items that already had an item, completed with their names in the game's languages, their kinds and editions"];
for (const { id, q } of rows) {
  const isBlock = !!CL.blocks[id], key = (isBlock ? "block" : "item") + ".minecraft." + id, s = st[q] || new Set(), add = x => { if (!s.has(x.split("|").slice(0, 2).join("|"))) L.push(`${q}|${x}`); };
  if (!have[q]?.has("en")) L.push(`${q}|Len|${JSON.stringify(tidy(en[key]))}`);
  for (const [loc, lg] of Object.entries(LANG)) { const v = tidy(files[loc][key]); if (v && !have[q]?.has(lg)) L.push(`${q}|L${lg}|${JSON.stringify(v)}`); }
  L.push(`${q}|Amul|"minecraft:${id}"`);
  add(`P31|${isBlock ? "Q118274151" : "Q141551099"}${REF}`);
  const ks = narrow(kinds(id, isBlock));
  for (const c of ks) { if (c.key === "planks" && id === "bamboo_planks") continue; add(`P279|${c.key === "planks" ? "Q141550540" : c.qid || "CLS:" + c.key}${REF}`); }
  if (!ks.length && ![...s].some(x => x.startsWith("P279|"))) add(`P279|${isBlock ? "Q141550198" : "Q134932436"}${REF}`);
  for (const e of [GAME, JAVA, ...(bedrock.has(id) ? [BEDROCK] : [])]) add(`P1441|${e}${REF}`); }
const T = new Date().toLocaleDateString("sv-SE");
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_POST7_minecraft-existing-blocks-items.txt`, import.meta.url), L.join("\n") + "\n");
console.log("items", rows.length, "| lines", L.length - 1);
