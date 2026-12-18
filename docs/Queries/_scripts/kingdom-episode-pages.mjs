// Kingdom episodes from kingdom-anime.com's story pages (series 3–6; series 1–2 are not on the site): the Japanese title
// (P1476, and the ja label where it differs or is missing) and the staff (脚本 / 絵コンテ / 演出 / 作画監督 / 総作画監督), sourced
// to the page. The site's season parameter is no series number (season=1 is the 6th series): each is mapped below.
// Episodes by season item + ordinal (P4908 + P1545). Persons as in kimetsu-episode-staff.mjs: one human with that ja name
// whose description or occupation speaks of animation, directing or writing.
//   node kingdom-episode-pages.mjs [--dry]
import "./ua.mjs";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { sparql } from "./wd.mjs";
const DRY = process.argv.includes("--dry"), UA = "wordlists-analysis/1.0", T = new Date().toLocaleDateString("sv-SE");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const get = u => { for (let i = 0; i < 3; i++) { try { return execFileSync("curl", ["-s", "-f", "-A", UA, u], { encoding: "utf8", maxBuffer: 1 << 26 }); } catch {} } return ""; };
const ROLE = { "脚本": "P58", "絵コンテ": "P3275", "演出": "P57", "作画監督": "P6942/Q779815", "総作画監督": "P6942/Q136445335" };
// site season => Wikidata season item, first overall episode number (for the ja description)
const SEASONS = [[3, "Q104870254", 78], [4, "Q111949415", 104], [5, "Q123018535", 130], [1, "Q136442641", 143]];
const norm = s => (s || "").normalize("NFKC").replace(/[\s・]/g, "");
const ent = s => s.replace(/&ldquo;|&rdquo;/g, "\"").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n));
const out = ["Kingdom episodes: Japanese titles and staff from the official episode pages"], report = [], eps = [];
for (const [site, S, first] of SEASONS) {
  const idx = get(`https://kingdom-anime.com/story/?season=${site}`); await sleep(700);
  const ids = [...new Set((idx.match(new RegExp(`detail\\.php\\?id=\\d+&(?:amp;)?season=${site}(?=")`, "g")) || []).map(x => x.replace("&amp;", "&")))];
  for (const id of ids) {
    const url = "https://kingdom-anime.com/story/" + id, h = get(url); await sleep(700);
    const text = ent(h.replace(/<(script|style)[\s\S]*?<\/\1>/g, "").replace(/<br\s*\/?>/gi, "¦").replace(/<[^>]+>/g, "¦"));
    const m = /第([0-9０-９]+)話[「｢]([^」｣]*)[」｣]/.exec(text); // series 3 writes ｢…｣ if (!m) { report.push(`- ${url}: no heading`); continue; }
    const no = +m[1].normalize("NFKC"), staff = {};
    for (const [, role, names] of text.matchAll(/(総作画監督|作画監督|絵コンテ|演出|脚本)：([^¦\n]+)/g))
      if (!staff[role]) staff[role] = names.split(/[\/／・、,，]/).map(x => x.trim()).filter(Boolean);
    eps.push({ url, S, first, no, title: m[2].replace(/¦/g, "").replace(/[（(][ぁ-ゖー]+[）)]/g, "").trim() /* readings in brackets are ruby, not title */, staff });
  }
}
const items = {};
for (const [, S] of SEASONS) for (const b of await sparql(`SELECT ?e ?o ?ja ?dja WHERE { ?e p:P4908 [ ps:P4908 wd:${S} ; pq:P1545 ?o ] . OPTIONAL { ?e rdfs:label ?ja FILTER(LANG(?ja) = "ja") } OPTIONAL { ?e schema:description ?dja FILTER(LANG(?dja) = "ja") } }`, { fresh: true }))
  items[S + "#" + b.o] = { q: b.e.split("/").pop(), ja: b.ja || "", dja: b.dja || "" };
const names = [...new Set(eps.flatMap(e => Object.values(e.staff).flat()))], cand = [...new Set(names.flatMap(n => [n, n.replace(/\s+/g, "")]))].filter(n => !/"/.test(n));
const P = {};
for (let k = 0; k < cand.length; k += 20) { for (const b of await sparql(`SELECT ?p ?n (GROUP_CONCAT(DISTINCT ?x; separator=" ") AS ?d) WHERE { VALUES ?n { ${cand.slice(k, k + 20).map(n => `"${n}"@ja`).join(" ")} } ?p rdfs:label|skos:altLabel ?n ; wdt:P31 wd:Q5 .
    OPTIONAL { { ?p schema:description ?x FILTER(LANG(?x) IN ("en", "ja")) } UNION { ?p wdt:P106/rdfs:label ?x FILTER(LANG(?x) = "en") } } } GROUP BY ?p ?n`))
  (P[norm(b.n)] ||= {})[b.p.split("/").pop()] = b.d || ""; await sleep(300); }
// one name alone matched a jockey, a model and a curler for ufotable's staff: the person must fit the role
// fit per role: a screenwriter namesake once took a 作画監督 credit (2026-12-15)
const FIT = { 脚本: /writer|脚本|作家|novelist/i, other: /anim|storyboard|illustrator|character design|アニメ|演出|監督|作画|(?<!music |art )director/i };
const person = (n, role) => { const c = P[norm(n)]; if (!c) return null; const re = FIT[role] || FIT.other, fit = Object.keys(c).filter(q => re.test(c[q])); return fit.length === 1 ? fit[0] : fit.length ? undefined : null; };
const missing = {}, seen = new Set(); const credits = {}; // every credit of a name without item, for ann-staff-match.mjs
for (const e of eps.sort((a, b) => a.first - b.first || a.no - b.no)) {
  const it = items[e.S + "#" + e.no]; if (!it) { report.push(`- ${e.url}: no item for ${e.S} #${e.no}`); continue; }
  const ref = `|S854|"${e.url}"|S813|+${T}T00:00:00Z/11`;
  if (norm(it.ja) !== norm(e.title)) { out.push(`${it.q}|Lja|"${e.title}"`); report.push(`- ${it.q} #${e.no}: ja label 「${it.ja || "–"}」 => 「${e.title}」`); }
  if (!it.dja) out.push(`${it.q}|Dja|"テレビアニメ『キングダム』の第${e.first + e.no - 1}話"`);
  out.push(`${it.q}|P1476|ja:"${e.title}"${ref}`);
  for (const [role, list] of Object.entries(e.staff)) for (const n of list) {
    const p = person(n, role); if (!p) { (credits[n] ||= []).push({ q: it.q, S: e.S, no: e.no, role, url: e.url }); (missing[n] ||= []).push(`${it.q} ${role}${p === undefined ? " (several)" : ""}`); continue; }
    const [prop, qual] = ROLE[role].split("/"), key = `${it.q}|${prop}|${p}|${qual || ""}`; if (seen.has(key)) continue; seen.add(key);
    out.push(`${it.q}|${prop}|${p}${qual ? `|P3831|${qual}` : ""}${ref}`);
  }
}
for (const [n, w] of Object.entries(missing)) report.push(`- no person: ${n} (${w.length}×: ${w.slice(0, 3).join(", ")})`);
fs.writeFileSync("../_data/characters/kingdom-episode-pages-missing.json", JSON.stringify(credits, null, 1));
console.log(`episodes read ${eps.length} | lines ${out.length - 1} | names unmatched ${Object.keys(missing).length}`);
const rep = `# kingdom-anime.com episode pages (${T})\n\n${report.join("\n")}\n`;
if (DRY) console.log(rep.slice(0, 5000));
else { fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_kingdom-episode-pages.txt`, import.meta.url), out.join("\n") + "\n");
  fs.writeFileSync(new URL("../_data/characters/kingdom-episode-pages.md", import.meta.url), rep); }
