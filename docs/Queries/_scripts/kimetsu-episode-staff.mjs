// Episode staff from kimetsu.com's story pages (one page per episode, every arc) => P3275 / P57 / P6942 on the episode items,
// sourced to the page. Roles as in madb-episode-staff.mjs. Episodes by season item + ordinal (P4908 + P1545), checked against
// the ja label. Persons by a ja label or alias (with or without the space) of exactly one human whose description or occupation
// speaks of animation or directing. Unmatched names go to the report.
//   node kimetsu-episode-staff.mjs [--dry]
import "./ua.mjs";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { sparql } from "./wd.mjs";
const DRY = process.argv.includes("--dry"), UA = "wordlists-analysis/1.0", T = new Date().toLocaleDateString("sv-SE");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const get = u => { for (let i = 0; i < 3; i++) { try { return execFileSync("curl", ["-s", "-f", "-A", UA, u], { encoding: "utf8", maxBuffer: 1 << 26 }); } catch {} } return ""; };
const ROLE = { "絵コンテ": "P3275", "演出": "P57", "作画監督": "P6942/Q779815", "総作画監督": "P6942/Q136445335" };
// Mugen Train (TV) and the Entertainment District are one season on Wikidata: episodes 1–7 and 8–18
const ARCS = [
  ["risshihen", "Q105847391", 0, n => `?story=${n}`, 26],
  ["mugenresshahen_tv", "Q105847067", 0, n => `?id=ep${n}`, 7],
  ["yukakuhen", "Q105847067", 7, n => `?id=ep${n}`, 11],
  ["katanakajinosatohen", "Q117113126", 0, n => `?id=ep${String(n).padStart(2, "0")}`, 11],
  ["hashirageikohen", "Q124624636", 0, n => `?id=ep${n <= 3 ? String(n).padStart(2, "0") : n}`, 8],
];
const norm = s => (s || "").normalize("NFKC").replace(/[\s・]/g, "");
const KANJI = "〇一二三四五六七八九十";
const toNum = s => { const m = /第(.+?)話/.exec(s); if (!m) return 0; const t = m[1]; if (/^\d+$/.test(t)) return +t;
  const i = t.indexOf("十"); return i < 0 ? KANJI.indexOf(t) : (i === 0 ? 10 : KANJI.indexOf(t[0]) * 10) + (t[i + 1] ? KANJI.indexOf(t[i + 1]) : 0); };
const out = ["Demon Slayer episodes: storyboard, episode direction and animation direction from the official episode pages"], report = [], seen = new Set();
const eps = [];
for (const [arc, S, off, id, n] of ARCS) for (let k = 1; k <= n; k++) {
  const url = `https://kimetsu.com/anime/${arc}/story/${id(k)}`, h = get(url); await sleep(700);
  const P = h.replace(/<(script|style)[\s\S]*?<\/\1>/g, "").replace(/<[^>]+>/g, "¦").replace(/&amp;/g, "&").split("¦").map(x => x.replace(/\s+/g, " ").trim()).filter(Boolean);
  // the page's own heading: the last "第N話" before the title (the menu lists them all first)
  let at = -1; for (let i = 0; i < P.length; i++) if (/^第.+話$/.test(P[i]) && toNum(P[i]) === k) at = i;
  if (at < 0) { report.push(`- ${url}: no heading for episode ${k}`); continue; }
  const staff = {};
  for (let i = at + 2; i < P.length && i < at + 60; i++) {
    const m = /^(絵コンテ|演出|作画監督|総作画監督)[：:](.+)$/.exec(P[i]);
    const [role, names] = m ? [m[1], m[2]] : ROLE[P[i]] ? [P[i], P[i + 1]] : [null, null];
    if (role && names) staff[role] = names.split(/[・、,，]/).map(x => x.trim()).filter(Boolean);
  }
  eps.push({ url, S, no: off + k, title: P[at + 1], staff });
}
// episode items
const items = {};
for (const S of [...new Set(ARCS.map(a => a[1]))]) for (const b of await sparql(`SELECT ?e ?o ?ja WHERE { ?e p:P4908 [ ps:P4908 wd:${S} ; pq:P1545 ?o ] . OPTIONAL { ?e rdfs:label ?ja FILTER(LANG(?ja) = "ja") } }`, { fresh: true }))
  (items[S + "#" + b.o] ||= { q: b.e.split("/").pop(), ja: [] }).ja.push(b.ja || "");
// persons
const names = [...new Set(eps.flatMap(e => Object.values(e.staff).flat()))], cand = [...new Set(names.flatMap(n => [n, n.replace(/\s+/g, "")]))];
const P = {};
for (let k = 0; k < cand.length; k += 60) { for (const b of await sparql(`SELECT ?p ?n (GROUP_CONCAT(DISTINCT ?x; separator=" ") AS ?d) WHERE { VALUES ?n { ${cand.slice(k, k + 60).map(n => `"${n.replace(/"/g, '\\"')}"@ja`).join(" ")} } ?p rdfs:label|skos:altLabel ?n ; wdt:P31 wd:Q5 .
    OPTIONAL { { ?p schema:description ?x FILTER(LANG(?x) IN ("en", "ja")) } UNION { ?p wdt:P106/rdfs:label ?x FILTER(LANG(?x) = "en") } } } GROUP BY ?p ?n`))
  (P[norm(b.n)] ||= {})[b.p.split("/").pop()] = b.d || ""; await sleep(300); }
// en/ja description and occupations must speak of animation or directing: one name alone matched a jockey (宇田明彦), a model
// and a curler
const FIT = /anim|director|storyboard|screenwriter|illustrator|character design|アニメ|演出|監督|作画/i;
const person = n => { const c = P[norm(n)]; if (!c) return null; const fit = Object.keys(c).filter(q => FIT.test(c[q])); return fit.length === 1 ? fit[0] : fit.length ? undefined : null; };
const missing = {}; const credits = {}; // every credit of a name without item, for ann-staff-match.mjs
for (const e of eps) {
  const it = items[e.S + "#" + e.no]; if (!it) { report.push(`- ${e.url}: no item for ${e.S} #${e.no}`); continue; }
  if (it.ja[0] && !norm(it.ja[0]).includes(norm(e.title)) && !norm(e.title).includes(norm(it.ja[0]))) report.push(`- ${e.url}: title 「${e.title}」 vs ${it.q} 「${it.ja[0]}」 (kept)`);
  for (const [role, list] of Object.entries(e.staff)) for (const n of list) {
    const p = person(n); if (!p) { (credits[n] ||= []).push({ q: it.q, S: e.S, no: e.no, role, url: e.url }); (missing[n] ||= []).push(`${it.q} ${role}${p === undefined ? " (several)" : ""}`); continue; }
    const [prop, qual] = ROLE[role].split("/"), key = `${it.q}|${prop}|${p}|${qual || ""}`; if (seen.has(key)) continue; seen.add(key);
    out.push(`${it.q}|${prop}|${p}${qual ? `|P3831|${qual}` : ""}|S854|"${e.url}"|S813|+${T}T00:00:00Z/11`);
  }
}
for (const [n, w] of Object.entries(missing)) report.push(`- no person: ${n} (${w.length}×: ${w.slice(0, 3).join(", ")})`);
fs.writeFileSync("../_data/characters/kimetsu-episode-staff-missing.json", JSON.stringify(credits, null, 1));
console.log(`episodes read ${eps.length} | lines ${out.length - 1} | names unmatched ${Object.keys(missing).length}`);
const rep = `# kimetsu.com episode staff (${T})\n\n${report.join("\n")}\n`;
if (DRY) console.log(rep.slice(0, 4000));
else { fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_demon-slayer-episode-staff.txt`, import.meta.url), out.join("\n") + "\n");
  fs.writeFileSync(new URL("../_data/characters/kimetsu-episode-staff.md", import.meta.url), rep); }
