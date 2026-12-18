// Person CREATEs for credited anime staff without an item: the names madb-episode-staff.mjs could not resolve
// (_data/cache/madb-missing-staff.json) are looked up in AniList's staff list of the same anime (GraphQL, no key; the series'
// AniList IDs from P8729). A match needs exactly one AniList person of that name on those anime; it is skipped when Wikidata
// already holds the AniList ID (=> report) or a human with that ja label (=> namesake or the same person: report).
//   node anilist-staff-creates.mjs [--dry]
import fs from "fs";
import "./ua.mjs";
import { sparql } from "./wd.mjs";
// --namesakes Q1,Q2: items checked by hand as other people with the same name; only names whose every same-label human is
// in the list get a CREATE, into a file of their own (the earlier creates are not repeated)
const NS = new Set((process.argv[process.argv.indexOf("--namesakes") + 1] || "").split(",").filter(q => process.argv.includes("--namesakes") && /^Q\d+$/.test(q)));
const DRY = process.argv.includes("--dry"), today = new Date().toISOString().slice(0, 10);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const n = s => (s || "").normalize("NFKC").replace(/\s+/g, "");
const missing = JSON.parse(fs.readFileSync("../_data/cache/madb-missing-staff.json", "utf8"));
async function gql(query, variables) {
  for (let i = 0; i < 8; i++) {
    const r = await fetch("https://graphql.anilist.co", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json", "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" }, body: JSON.stringify({ query, variables }) });
    if (r.status === 429) { await sleep((+r.headers.get("retry-after") || 60) * 1000 + 1000); continue; }
    const j = await r.json(); if (j.data) { await sleep(2100); return j.data; } await sleep(10000 * (i + 1));
  } throw new Error("AniList unreachable");
}
const Q = `query($id:Int,$p:Int){Media(id:$id){staff(page:$p,perPage:25){pageInfo{hasNextPage} edges{role node{id name{full native} gender primaryOccupations homeTown}}}}}`;
async function staffOf(id) {
  const f = `../_data/cache/anilist-staff-${id}.json`; if (fs.existsSync(f)) return JSON.parse(fs.readFileSync(f, "utf8"));
  const all = []; for (let p = 1; p < 60; p++) { const d = await gql(Q, { id: +id, p }); if (!d.Media) break; all.push(...d.Media.staff.edges); if (!d.Media.staff.pageInfo.hasNextPage) break; }
  fs.writeFileSync(f, JSON.stringify(all)); return all;
}
// the series' AniList IDs: on the series item or on its parts and seasons
const series = [...new Set(Object.values(missing).flat().map(c => c.series))];
const ani = {}; for (const b of await sparql(`SELECT DISTINCT ?s ?a WHERE { VALUES ?s { ${series.map(s => "wd:" + s).join(" ")} } { ?s wdt:P8729 ?a } UNION { ?x wdt:P179 ?s ; wdt:P8729 ?a } }`))
  (ani[b.s.split("/").pop()] ||= new Set()).add(b.a);
const people = {}; // series => native name => Map(id => node)
for (const s of series) for (const a of ani[s] || []) { const st = await staffOf(a); console.error(`${s} AniList ${a}: ${st.length} credits`);
  for (const e of st) if (e.node.name.native) ((people[s] ||= {})[n(e.node.name.native)] ||= new Map()).set(e.node.id, e.node); }
const found = {}; let ambiguous = 0, none = 0;
for (const [name, cr] of Object.entries(missing)) {
  const ids = new Map(); for (const s of new Set(cr.map(c => c.series))) for (const [id, node] of people[s]?.[name] || []) ids.set(id, node);
  if (ids.size === 1) found[name] = { node: [...ids.values()][0], cr }; else if (ids.size > 1) ambiguous++; else none++;
}
// already on Wikidata: by AniList ID, or a human with that ja label (with or without the space)
const fid = Object.values(found).map(f => String(f.node.id)), byId = {};
for (let k = 0; k < fid.length; k += 150) for (const b of await sparql(`SELECT ?h ?v WHERE { VALUES ?v { ${fid.slice(k, k + 150).map(v => `"${v}"`).join(" ")} } ?h wdt:P11227 ?v }`)) byId[b.v] = b.h.split("/").pop();
const names = Object.keys(found), byLabel = {};
for (let k = 0; k < names.length; k += 40) { const vals = names.slice(k, k + 40).flatMap(x => [x, found[x].node.name.native]).map(x => `"${x.replace(/"/g, '\\"')}"@ja`).join(" ");
  for (const b of await sparql(`SELECT DISTINCT ?h ?l WHERE { VALUES ?l { ${vals} } ?h rdfs:label|skos:altLabel ?l ; wdt:P31 wd:Q5 }`)) (byLabel[n(b.l)] ||= new Set()).add(b.h.split("/").pop()); }
const ROLE = { P6942: ["animator", "アニメーター", "Animator", "Animatorin", "Q266569"], P57: ["anime director", "アニメ演出家", "Anime-Regisseur", "Anime-Regisseurin", "Q11284414"],
  P3275: ["storyboard artist", "絵コンテ作家", "Storyboarder", "Storyboarderin", "Q5762300"], P58: ["screenwriter", "脚本家", "Drehbuchautor", "Drehbuchautorin", "Q28389"] };
const out = [], report = [], gaps = [];
for (const [name, { node, cr }] of Object.entries(found).sort((a, b) => b[1].cr.length - a[1].cr.length)) {
  const id = String(node.id);
  // AniList leaves stray spaces ("出口としお ", "Naoyasu  Habu")
  node.name.native = node.name.native.trim(); node.name.full = (node.name.full || "").replace(/\s+/g, " ").trim();
  if (byId[id]) { // the item exists with the AniList ID: its ja label or the occupation kept the readers from matching
    const q = byId[id], e = (await (await fetch(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${q}&props=labels|aliases|claims&languages=ja&format=json`, { headers: { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" } })).json()).entities[q];
    const jaNow = [e.labels.ja?.value, ...(e.aliases.ja || []).map(a => a.value)].filter(Boolean).map(n);
    if (!jaNow.includes(name)) gaps.push(e.labels.ja ? `${q}|Aja|"${node.name.native}"` : `${q}|Lja|"${node.name.native}"`);
    const occ = new Set((e.claims.P106 || []).map(c => c.mainsnak.datavalue?.value.id)), roles = {};
    for (const c of cr) { const p = c.p.split("/")[0]; if (ROLE[p] && !occ.has(ROLE[p][4])) roles[p] ||= c; }
    for (const [p, c] of Object.entries(roles)) gaps.push(`${q}|P106|${ROLE[p][4]}|S248|Q54760023|S7886|"${c.madb}"|S813|+${today}T00:00:00Z/11`);
    report.push(`${name}\t${id}\talready ${q}: ${gaps.filter(g => g.startsWith(q + "|")).length} gap lines`); continue; }
  if (NS.size && !(byLabel[name] && [...byLabel[name]].every(q => NS.has(q)))) continue;
  if (byLabel[name] && !NS.size) { report.push(`${name}\t${id}\thuman with this ja label: ${[...byLabel[name]].join(" ")}`); continue; }
  const roles = {}; for (const c of cr) { const p = c.p.split("/")[0]; (roles[p] ||= []).push(c); }
  const order = Object.keys(roles).filter(p => ROLE[p]).sort((a, b) => roles[b].length - roles[a].length); if (!order.length) continue;
  const top = order.slice(0, 2), jp = /Japan/.test(node.homeTown || ""), g = node.gender === "Male" ? "m" : node.gender === "Female" ? "f" : null;
  const ref = `S248|Q86470198|S11227|"${id}"|S813|+${today}T00:00:00Z/11`;
  const L = ["CREATE", `LAST|Lja|"${node.name.native}"`, `LAST|Dja|"${jp ? "日本の" : ""}${top.map(p => ROLE[p][1]).join("、")}"`];
  if (node.name.full && /^[\x20-\x7EÀ-ſ]+$/.test(node.name.full)) {
    L.push(`LAST|Len|"${node.name.full}"`, `LAST|Den|"${jp ? "Japanese " : ""}${top.map(p => ROLE[p][0]).join(" and ")}"`);
    if (g) L.push(`LAST|Lde|"${node.name.full}"`, `LAST|Dde|"${jp ? (g === "m" ? "japanischer " : "japanische ") : ""}${top.map(p => ROLE[p][g === "m" ? 2 : 3]).join(" und ")}"`); }
  L.push(`LAST|P31|Q5|${ref}`);
  if (g) L.push(`LAST|P21|${g === "m" ? "Q6581097" : "Q6581072"}|${ref}`);
  for (const p of order) L.push(`LAST|P106|${ROLE[p][4]}|S248|Q54760023|S7886|"${roles[p][0].madb}"|S813|+${today}T00:00:00Z/11`);
  L.push(`LAST|P11227|"${id}"`);
  out.push(...L);
}
console.log(`missing names ${names.length + ambiguous + none} | found on AniList ${names.length} (ambiguous ${ambiguous}, not there ${none}) | CREATE ${out.filter(l => l === "CREATE").length} | reported ${report.length}`);
if (!NS.size) fs.writeFileSync("../_data/cache/anilist-staff-report.tsv", report.join("\n") + "\n");
if (DRY) console.log(out.slice(0, 40).join("\n") + "\n--- report\n" + report.slice(0, 15).join("\n"));
else { const f = `../_data/QuickStatements/backlog/${today}_anime-staff-creates${NS.size ? "-namesakes" : ""}.txt`;
  fs.writeFileSync(f, ["Anime staff: new items for animators, directors and writers credited in the Media Arts Database", ...out].join("\n") + "\n"); console.log(`written to ${f}`); }
if (gaps.length && !NS.size) { const f = `../_data/QuickStatements/backlog/${today}_anime-staff-gaps.txt`;
  if (DRY) console.log("--- gaps\n" + gaps.join("\n")); else { fs.writeFileSync(f, ["Anime staff: Japanese names and occupations for people already on Wikidata with their AniList ID", ...gaps].join("\n") + "\n"); console.log(`written ${gaps.length} to ${f}`); } }
