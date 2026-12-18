// Digimon: the official names from the Digimon Reference Book on digimon.net (ja, en, ko, zh-CHS, zh-CHT; one directory_name per
// Digimon) as labels on the Wikidata items (P31/P279* Q1608017) that lack one in that language. Matched by the English name
// (label or alias), only where it points to exactly one item.
//   node digimon-labels.mjs <dir with reference*.json and wd.json>
import fs from "node:fs";
const D = process.argv[2].replace(/\/?$/, "/");
const L = { reference_en: "en", reference: "ja", reference_ko: "ko", "reference_zh-CHS": "zh-hans", "reference_zh-CHT": "zh-hant" };
const off = Object.fromEntries(Object.entries(L).map(([f, lg]) => [lg, Object.fromEntries(JSON.parse(fs.readFileSync(D + f + ".json", "utf8")).map(r => [r.directory_name, r.name]))]));
const { r, al } = JSON.parse(fs.readFileSync(D + "wd.json", "utf8"));
const norm = s => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const byName = {}; for (const b of r) if (b.en) (byName[norm(b.en)] ||= new Set()).add(b.i.split("/").pop()); for (const b of al) (byName[norm(b.a)] ||= new Set()).add(b.i.split("/").pop());
const has = {}; const KEY = { en: "en", ja: "ja", ko: "ko", "zh-hans": "zhs", "zh-hant": "zht" };
for (const b of r) { const q = b.i.split("/").pop(); for (const [lg, k] of Object.entries(KEY)) if (b[k]) (has[q] ||= new Set()).add(lg); }
const out = ["Digimon: their official names in Japanese, Korean and Chinese (simplified and traditional) from the Digimon Reference Book, as labels where an item had none"];
const used = new Set(); let amb = 0;
for (const [dir, en] of Object.entries(off.en)) { const set = byName[norm(en)]; if (!set) continue; if (set.size > 1) { amb++; continue; }
  const q = [...set][0]; if (used.has(q)) continue; used.add(q);
  for (const lg of ["ja", "ko", "zh-hans", "zh-hant"]) { const v = off[lg][dir]; if (v && !has[q]?.has(lg)) out.push(`${q}|L${lg}|${JSON.stringify(v)}`); } }
const T = new Date().toLocaleDateString("sv-SE"); fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_digimon-labels.txt`, import.meta.url), out.join("\n") + "\n");
console.log("items", used.size, "| ambiguous names", amb, "| labels", out.length - 1);
