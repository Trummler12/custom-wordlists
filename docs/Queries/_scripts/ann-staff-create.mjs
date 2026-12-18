// Person CREATEs for the staff that ann-staff-match.mjs confirmed (official episode credit + ANN person with the same credit and
// kanji name), and a POST with their episode credits (resolved later by resolve-id.mjs via the ANN person ID P1982).
// Held back, with the reason in the report: an item that already has the ANN ID, or a person item with the same ja or en name.
//   node ann-staff-create.mjs <PREn> [--in=<match.json>] [--dry]   => backlog/<today>_anime-staff-create_PREn.txt, backlog/<today>_POSTn_anime-staff-credits.txt
import "./ua.mjs";
import fs from "fs";
import { sparql } from "./wd.mjs";
const pre = process.argv[2] || "PRE1", n = pre.replace(/\D/g, ""), dry = process.argv.includes("--dry"), day = new Date().toISOString().slice(0, 10);
const raw = JSON.parse(fs.readFileSync(process.argv.find(x => x.startsWith("--in="))?.slice(5) || "../_data/characters/ann-staff-match.json", "utf8").replace(/[\u200B-\u200D\uFEFF]/g, "")); // ANN pages carry stray zero-width signs
// one entry per ANN person: the official name forms of one person (冨岡 寛 / 冨岡寛, 山崎 / 山﨑) share the credits
const M = {}; for (const [k, v] of Object.entries(raw).sort()) { const h = Object.keys(M).find(x => M[x].ann === v.ann); if (h) { M[h].cr.push(...v.cr); (M[h].forms ||= []).push(k); } else M[k] = { ...v, cr: [...v.cr] }; }
// ANN joins the animator 桜井正明 with the screenwriter of that name (Q11537840), so his credits cannot vouch for a new item
const HOLD = { "桜井正明": "ANN person may be the screenwriter Q11537840 as well",
  "高田昌宏": "ANN 31229 also credits the director of the live-action Honey and Clover (Q114101391, mul label only); same person unclear" };
const FIT = /anim|storyboard|director|illustrat|character design|manga|アニメ|演出|作画|監督|漫画|イラスト/i;
const FOREIGN = /^(Park|Kim|Lee|Jung|Jeong|Choi|Cho|Kang|Yoon|Jang|Lim|Shin|Kwon|Hwang|Ahn|Yoo|Hong|Moon|Baek|Bae|Nam|Seo|Chen|Lai|Wang|Li|Zhang|Liu|Yang|Huang|Zhao|Wu|Zhou|Xu|Sun|Zhu|Hu|Guo|Lin|Luo|Zheng|Liang|Xie|Tang|Feng|Deng|Cao|Peng|Zeng|Xiao|Dong|Pan|Yuan|Cai|Jiang|Du|Ye|Cheng|Wei|Su|Lu|Ding|Shen|Yao|Fang|Qiu|Gao|Bai)$/;
const OCC = { 脚本: ["Q28389", "screenwriter", "脚本家"], 絵コンテ: ["Q5762300", "storyboard artist", "絵コンテ作家"], 演出: ["Q11284414", "anime director", "アニメ演出家"], 作画監督: ["Q266569", "animator", "アニメーター"], 総作画監督: ["Q266569", "animator", "アニメーター"] };
const ROLE = { 脚本: "P58", 絵コンテ: "P3275", 演出: "P57", 作画監督: "P6942|P3831|Q779815", 総作画監督: "P6942|P3831|Q136445335" };
const names = Object.keys(M), sp = s => s.replace(/\s/g, "");
const vals = names.flatMap(k => [...new Set([k, sp(k), M[k].kanji, sp(M[k].kanji)])].map(v => JSON.stringify(v) + "@ja")).concat(names.map(k => JSON.stringify(M[k].en) + "@en", ...[]));
const dup = {};
for (const b of await sparql(`SELECT ?p ?id WHERE { VALUES ?id { ${names.map(k => JSON.stringify(M[k].ann)).join(" ")} } ?p wdt:P1982 ?id }`)) dup[b.id] = `ANN ID on ${b.p}`;
const byName = {};
// a namesake only holds a name back when it looks like the same trade (scientists and athletes of the same name do not)
for (let k = 0; k < vals.length; k += 60) for (const b of await sparql(`SELECT ?p ?n (GROUP_CONCAT(DISTINCT ?x; separator=" ") AS ?d) (SAMPLE(?j) AS ?ja) WHERE { VALUES ?n { ${vals.slice(k, k + 60).join(" ")} } { ?p rdfs:label ?n } UNION { ?p skos:altLabel ?n } ?p wdt:P31 wd:Q5 . OPTIONAL { { ?p schema:description ?x } UNION { ?p wdt:P106/rdfs:label ?x FILTER(LANG(?x) IN ("en", "ja")) } } OPTIONAL { ?p rdfs:label ?j FILTER(LANG(?j) = "ja") } } GROUP BY ?p ?n`)) if (FIT.test(b.d || "")) (byName[sp(b.n)] ||= new Map()).set(b.p, b.ja);
const out = [`Japanese anime staff from official episode credits, confirmed by the Anime News Network encyclopedia`], now = [`Anime episodes: storyboard, direction, screenplay and animation direction from the official episode pages`], post = [`Anime episodes: storyboard, direction, screenplay and animation direction from the official episode pages`], rep = [];
for (const k of names.sort()) {
  // a hit by the romanized name only counts when the item has no ja label or the same kanji (伊藤有希 is not 伊藤祐毅)
  const m = M[k], viaEn = [...(byName[sp(m.en)] || [])].filter(([, ja]) => !ja || sp(ja) === sp(m.kanji)).map(([p]) => p);
  const held = dup[m.ann] || HOLD[k] || [...new Set([...(byName[sp(k)]?.keys() || []), ...(byName[sp(m.kanji)]?.keys() || []), ...viaEn])].join(" ");
  // a person already on Wikidata with this ANN ID gets the credits straight away, no CREATE
  const have = dup[m.ann]?.split(" ").pop();
  if (have) { const seen = new Set(); for (const c of m.cr) { const [prop, ...q] = ROLE[c.role].split("|"), key = c.q + prop + q.join(); if (seen.has(key)) continue; seen.add(key);
    now.push(`${c.q}|${prop}|${have}${q.length ? "|" + q.join("|") : ""}|S854|"${c.url}"|S813|+${day}T00:00:00Z/11`); } }
  if (held) { rep.push(`- held: ${k} (${m.en}, ANN ${m.ann}): ${dup[m.ann] || HOLD[k] ? held : "same-trade person item with this name: " + held}`); continue; }
  const roles = {}; for (const c of m.cr) roles[c.role] = (roles[c.role] || 0) + 1;
  const main = Object.entries(roles).sort((a, b) => b[1] - a[1])[0][0], [, en, ja] = OCC[main], ref = `|S854|"${m.cr[0].url}"|S813|+${day}T00:00:00Z/11`;
  const ann = `|S248|Q220509|S1982|"${m.ann}"|S813|+${day}T00:00:00Z/11`;
  // a credit in Latin letters ("Cindy H. Yamauchi") keeps its spaces and is an alias; the kanji from ANN is the label.
  // Korean and Chinese staff (ANN romanizes them with the family name last) get no nationality and no Japanese native name
  const latin = /[A-Za-z]/.test(k), lab = latin && m.kanji ? sp(m.kanji) : sp(k), foreign = latin || FOREIGN.test(m.en.split(" ").pop()); // a credit in Latin letters says nothing sure about nationality
  out.push("CREATE", `LAST|Lja|"${lab}"`, `LAST|Dja|"${foreign ? "" : "日本の"}${ja}"`, `LAST|Len|"${m.en}"`, `LAST|Den|"${foreign ? en : "Japanese " + en}"`);
  for (const a of new Set([latin ? k : null, m.kanji, ...(m.forms || [])].filter(a => a && a !== lab))) out.push(`LAST|Aja|"${a}"`);
  out.push(`LAST|P31|Q5`, `LAST|P1982|"${m.ann}"`, ...(foreign ? [] : [`LAST|P1559|ja:"${lab}"${ref}`]));
  // each occupation cites a page that credits the person in that role
  for (const occ of new Set(Object.keys(roles).map(r => OCC[r][0]))) { const u = m.cr.find(c => OCC[c.role][0] === occ).url;
    out.push(`LAST|P106|${occ}|S854|"${u}"|S813|+${day}T00:00:00Z/11`, `LAST|P106|${occ}${ann}`); }
  const seen = new Set();
  for (const c of m.cr) { const [prop, ...q] = ROLE[c.role].split("|"), key = c.q + prop + q.join(); if (seen.has(key)) continue; seen.add(key);
    post.push(`${c.q}|${prop}|ID:P1982:${m.ann}${q.length ? "|" + q.join("|") : ""}|S854|"${c.url}"|S813|+${day}T00:00:00Z/11`); }
  rep.push(`- ${sp(k)} / ${m.en} (ANN ${m.ann}): ${Object.entries(roles).map(([r, c]) => `${r} ×${c}`).join(", ")}`);
}
const md = [`# Anime staff CREATE (${day})`, "", ...rep, ""].join("\n");
console.log(`confirmed ${names.length} | create ${out.filter(l => l === "CREATE").length} | held ${rep.filter(r => r.startsWith("- held")).length} | credit lines ${post.length - 1}`);
// the report is named after the match file it reads, so a second run does not overwrite the first
const IN = process.argv.find(x => x.startsWith("--in="))?.slice(5) || "../_data/characters/ann-staff-match.json";
if (dry) console.log(md); else { fs.writeFileSync(IN.replace(/ann-staff-match(-?\w*)\.json$/, "ann-staff-create$1.md"), md);
  if (now.length > 1) fs.writeFileSync(`../_data/QuickStatements/backlog/${day}_anime-staff-credits-known.txt`, now.join("\n") + "\n");
  fs.writeFileSync(`../_data/QuickStatements/backlog/${day}_anime-staff-create_${pre}.txt`, out.join("\n") + "\n");
  fs.writeFileSync(`../_data/QuickStatements/backlog/${day}_POST${n}_anime-staff-credits.txt`, post.join("\n") + "\n"); }
