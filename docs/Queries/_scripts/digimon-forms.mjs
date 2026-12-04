// Digimon: the forms the official Digimon Reference Book lists as entries of their own that have no item yet (Trummler,
// 2026-11-29: every explicitly named form gets an item, without brackets in the label). Matched first by name with "(X Antibody)"
// read as " X" and ": … Mode" as " … Mode", the patterns Wikidata's form items use (Agumon X, Gallantmon Crimson Mode); what
// remains gets an item like the species: the label without brackets, the book's own spelling as alias, its five languages,
// P31 the level class, P1080 the Digimon universe, P8345 the franchise, the detail page as source.
//   node digimon-forms.mjs <dir with reference*.json>
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const D = process.argv[2].replace(/\/?$/, "/"), T = new Date().toLocaleDateString("sv-SE");
const LG = { "": "ja", _en: "en", _ko: "ko", "_zh-CHS": "zh-hans", "_zh-CHT": "zh-hant" };
const book = Object.fromEntries(Object.entries(LG).map(([f, l]) => [l, Object.fromEntries(JSON.parse(fs.readFileSync(D + `reference${f}.json`, "utf8")).map(o => [o.directory_name, o]))]));
const norm = s => s.normalize("NFKC").toLowerCase().replace(/x[- ]?antibody|x抗体/g, "x").replace(/[^\p{L}\p{N}]/gu, "");
const r = await sparql(`SELECT ?i ?l WHERE { ?i wdt:P31/wdt:P279* wd:Q1608017 . { ?i rdfs:label ?l } UNION { ?i skos:altLabel ?l } FILTER(LANG(?l) IN ("en", "ja", "mul")) }`, { fresh: true });
const have = new Set(r.map(b => norm(b.l)));
const cls = Object.fromEntries((await sparql(`SELECT ?c ?l WHERE { ?c wdt:P279 wd:Q1608017 ; rdfs:label ?l FILTER(LANG(?l)="en") }`, { fresh: true })).map(b => [b.l.replace(/ Digimon$/, ""), b.c.split("/").pop()]));
const LEVEL = { "In-TrainingⅠ": "Fresh", "In-TrainingⅡ": "In-Training", Rookie: "Rookie", Champion: "Champion", Ultimate: "Ultimate", Mega: "Mega", Armor: "Armor", Hybrid: "Hybrid" };
const plain = s => s.replace(/\s*[（(]\s*/g, " ").replace(/\s*[）)]\s*/g, " ").replace(/:\s*/g, " ").replace(/\s+/g, " ").trim();
// entries the book names by a form that Wikidata's item carries as the plain name (the original MetalGreymon is the book's Vaccine one)
const SAME = { "metalgreymon-v": "Q3221418" };
const L = ["Digimon: the forms the official Digimon Reference Book lists as entries of their own that had no item, with their names in its five languages and their level"];
const out = [];
for (const [dir, o] of Object.entries(book.en)) {
  if (SAME[dir]) { L.push(`${SAME[dir]}|Aen|${JSON.stringify(o.name)}`); continue; }
  if (!/[(（]/.test(o.name) || have.has(norm(o.name)) || have.has(norm(book.ja[dir]?.name || ""))) continue;
  const c = cls[LEVEL[o.level] || o.level]; if (!c) { console.error("no class for", o.name, o.level); continue; }
  const src = `|S854|"https://digimon.net/reference_en/detail.php?directory_name=${dir}"|S813|+${T}T00:00:00Z/11`;
  L.push("CREATE", `LAST|Len|${JSON.stringify(plain(o.name))}`, `LAST|Den|"Digimon species"`, `LAST|Aen|${JSON.stringify(o.name)}`);
  for (const lg of ["ja", "ko", "zh-hans", "zh-hant"]) { const n = book[lg][dir]?.name; if (n) { L.push(`LAST|L${lg}|${JSON.stringify(plain(n))}`); if (plain(n) !== n) L.push(`LAST|A${lg}|${JSON.stringify(n)}`); } }
  L.push(`LAST|P31|${c}${src}`, `LAST|P1080|Q108461595${src}`, `LAST|P8345|Q193884${src}`); out.push(o.name); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_digimon-forms-create.txt`, import.meta.url), L.join("\n") + "\n");
console.log("forms created", out.length, ":", out.join(" | "));
