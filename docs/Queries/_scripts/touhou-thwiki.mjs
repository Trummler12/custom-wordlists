// Touhou characters' first appearances from THBWiki's official character list (官方角色列表; research answer
// _data/Prompts/done/First_Appearance_Sources_TOUHOU.md, 2026-12-04): its data page 官方角色列表/角色数据 files each character
// under the work it first appeared in (=== <work> ===, the list's 初登场作品 filter), or names it in the row's 角色初登场 column.
// Characters matched by their THBWiki page's 日文名 (spaces dropped) to the Wikidata ja label, else by 英文名 (name order free).
// Works by their zh label. Held: Aya Shameimaru and Yuuka Kazami (sources disagree; the research answer).
//   node touhou-thwiki.mjs
import fs from "node:fs"; import { sparql } from "./wd.mjs";
const H = { "User-Agent": "wordlists-analysis/1.0 (research script)" }, sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async q => { await sleep(1000); return (await fetch(`https://thwiki.cc/api.php?format=json&${q}`, { headers: H, signal: AbortSignal.timeout(90000) })).json(); };
const HOLD = new Set(["射命丸文", "风见幽香"]);
const data = Object.values((await api(`action=query&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent("官方角色列表/角色数据")}`)).query.pages)[0].revisions[0].slots.main["*"];
const secs = data.split(/^===\s*(.+?)\s*===\s*$/m), rows = [];
for (let i = 1; i < secs.length; i += 2) for (const l of secs[i + 1].split("\n")) { if (!l.includes(",") || l.startsWith("<!--")) continue;
  const f = l.split(","); rows.push({ entry: f[0].trim(), work: (f[6] || "").trim() || secs[i] }); }
// {{帕秋莉}}: a name template; expand them all at once
const tpl = rows.filter(r => /^\{\{/.test(r.entry));
if (tpl.length) { const ex = (await api(`action=expandtemplates&prop=wikitext&text=${encodeURIComponent(tpl.map(r => r.entry).join("\n"))}`)).expandtemplates.wikitext.split("\n");
  tpl.forEach((r, k) => { r.entry = ex[k].trim(); }); }
for (const r of rows) r.entry = r.entry.replace(/#.*$/, "");
const P = {}; for (let k = 0; k < rows.length; k += 40) { const j = await api(`action=query&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(rows.slice(k, k + 40).map(r => r.entry).join("|"))}`);
  const red = Object.fromEntries([...(j.query.normalized || []), ...(j.query.redirects || [])].map(x => [x.from, x.to]));
  for (const p of Object.values(j.query.pages)) P[p.title] = p.revisions?.[0]?.slots?.main?.["*"] || ""; for (const [a, b] of Object.entries(red)) P["→" + a] = b; }
const page = t => { let x = t; for (let k = 0; k < 3 && P["→" + x]; k++) x = P["→" + x]; return x; };
const field = (w, k) => (w.match(new RegExp(`^\\|\\s*${k}\\s*=(.*)$`, "m")) || [])[1]?.trim() || "";
const nj = s => s.replace(/[\s　・･·]/g, ""), ne = s => s.toLowerCase().split(/[\s,，]+/).filter(Boolean).sort().join(" ");
for (const r of rows) { r.page = page(r.entry); const w = P[r.page] || ""; r.ja = nj(field(w, "日文名")); r.en = field(w, "英文名").split(/[,，]/).map(ne); }
// Wikidata: the characters as the prompt chose them, and the works by zh label
const QS = new URL("../_data/QuickStatements/", import.meta.url), pending = new Set();
for (const d of ["", "checking/", "importing/"]) for (const f of fs.readdirSync(new URL(d, QS)).filter(f => f.endsWith(".txt")))
  for (const m of fs.readFileSync(new URL(d + f, QS), "utf8").matchAll(/^(Q\d+)\|P4584\|/gm)) pending.add(m[1]);
const C = (await sparql(`SELECT ?i ?l (SAMPLE(?j) AS ?ja) WHERE { ?i wdt:P31/wdt:P279* wd:Q95074 . ?i schema:description ?de FILTER(LANG(?de) = "en" && CONTAINS(?de, "Touhou"))
  FILTER NOT EXISTS { ?i wdt:P4584 [] } ?i rdfs:label ?l FILTER(LANG(?l) = "en") OPTIONAL { ?i rdfs:label ?j FILTER(LANG(?j) = "ja") } } GROUP BY ?i ?l`, { fresh: true }))
  .filter(b => !pending.has(b.i));
const works = [...new Set(rows.map(r => r.work))];
// zh-hans labels carry the subtitle ("东方红魔乡 ～ the Embodiment of Scarlet Devil."): a label that is the name, or starts with it
// and a space or ～; "（书籍）" in a section name is THBWiki's own disambiguation
const W = {}; for (const w of works) { const name = w.replace(/（[^）]*）$/, ""); await sleep(800);
  const s = await (await fetch(`https://www.wikidata.org/w/api.php?action=wbsearchentities&search=${encodeURIComponent(name)}&language=zh-hans&uselang=zh-hans&limit=20&format=json`, { headers: { "User-Agent": "custom-wordlists-analysis/1.0 (User:Trummler12)" } })).json();
  for (const x of s.search || []) if (x.label === name || new RegExp(`^${name}\\s*[ ～~]`).test(x.label || "")) (W[w] ||= new Set()).add(`${x.id}`); }
// a book and its game share a title (东方文花帖): keep only the candidates of the right kind, checked by hand below
const kinds = Object.values(W).flatMap(s => [...s]); const K = {};
for (let k = 0; k < kinds.length; k += 100) for (const b of await sparql(`SELECT ?w (GROUP_CONCAT(?cl; separator="/") AS ?c) WHERE { VALUES ?w { ${kinds.slice(k, k + 100).map(q => "wd:" + q).join(" ")} } ?w wdt:P31 ?x . ?x rdfs:label ?cl FILTER(LANG(?cl) = "en") } GROUP BY ?w`, { fresh: true })) K[b.w] = b.c;
// works the zh label search misses (no zh-hans label): by their en title, looked up by hand
for (const [w, q] of Object.entries({ "东方绀珠传": "Q19891042" })) W[w] ||= new Set([q]);
for (const w of works) console.log("work", w, "=>", [...(W[w] || [])].map(q => `${q} (${K[q] || "?"})`).join(", ") || "none");
const T = new Date().toLocaleDateString("sv-SE"), URL_ = "https://thwiki.cc/" + encodeURIComponent("官方角色列表");
const L = ["Touhou Project: the characters' first appearances, as THBWiki's list of official characters files them"], held = [], none = [], amb = [];
for (const c of C) { const hit = rows.filter(r => (c.ja && r.ja === nj(c.ja)) || r.en.includes(ne(c.l)));
  if (hit.length !== 1) { (hit.length ? amb : none).push(`${c.l}${hit.length ? " (" + hit.map(h => h.page).join("/") + ")" : ""}`); continue; }
  const r = hit[0]; if (HOLD.has(r.page)) { held.push(`${c.l} (${r.work})`); continue; }
  const w = [...(W[r.work] || [])]; if (w.length !== 1) { none.push(`${c.l}: work ${r.work} ${w.length ? "ambiguous " + w.join("/") : "not on Wikidata"}`); continue; }
  L.push(`${c.i}|P4584|${w[0]}|S854|"${URL_}"|S813|+${T}T00:00:00Z/11`); }
fs.writeFileSync(new URL(`backlog/${T}_touhou-thwiki-debuts.txt`, QS), L.join("\n") + "\n");
console.log("rows", rows.length, "| characters", C.length, "| P4584", L.length - 1, "\nheld:", held.join("; "), "\nunmatched:", none.join("; "), "\nambiguous:", amb.join("; "));
