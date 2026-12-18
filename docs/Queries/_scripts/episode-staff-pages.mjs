// Episode staff (脚本 / 絵コンテ / 演出 / 作画監督 / 総作画監督) from official per-episode story pages, sourced to the page.
// One reader for many sites: each SITE lists its pages as (URL, episode item key). The staff block comes in two shapes,
// "脚本¦name¦絵コンテ¦name" (dt/dd) and "脚本：name / 絵コンテ：name"; both are read as a token stream. Persons as in
// kingdom-episode-pages.mjs: one human with that ja name whose description or occupation fits the role. Names without an
// item go to _data/characters/episode-staff-pages-missing.json for ann-staff-match.mjs.
//   node episode-staff-pages.mjs <site slug>… [--dry]   => QuickStatements/backlog/<today>_episode-staff-<slugs>.txt
import "./ua.mjs";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { sparql } from "./wd.mjs";
const DRY = process.argv.includes("--dry"), UA = "wordlists-analysis/1.0", T = new Date().toLocaleDateString("sv-SE");
const sleep = ms => new Promise(r => setTimeout(r, ms));
const get = u => { for (let i = 0; i < 2; i++) { try { return execFileSync("curl", ["-s", "-f", "-L", "--max-time", "30", "-A", UA, u], { encoding: "utf8", maxBuffer: 1 << 26 }); } catch {} } return ""; };
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i), pad = n => String(n).padStart(2, "0");
// key: "<season item>#<ordinal>" (P4908 + P1545) or "<series item>@<ordinal>" (P179 + P1545)
const SITES = {
  "bleach-tybw": { label: "Bleach: Thousand-Year Blood War", pages: [["1st", 1, 13], ["2nd", 14, 26], ["3rd", 27, 39], ["4th", 40, 52]]
    .flatMap(([c, a, b]) => range(a, b).map(n => [`https://bleach-anime.com/story/${c}/?id=${n}`, `Q112631839@${n}`])) },
  "oshi-no-ko": { label: "Oshi no Ko", pages: [...range(1, 11).map(n => [`https://ichigoproduction.com/Season1/story/${pad(n)}.html`, `Q120055455#${n}`]),
    ...range(12, 24).map(n => [`https://ichigoproduction.com/Season2/story/${pad(n)}.html`, `Q120122299#${n - 11}`])] },
  "aot-1": { label: "Attack on Titan", pages: range(1, 25).map(n => [`https://shingeki.tv/season1/story/episode_${pad(n)}.php`, `Q47388290#${n}`]) },
  // heroaca.com counts over all seasons (season 6 = 114–138, 7 = 139–159, the final season = 160–170)
  "mha": { label: "My Hero Academia", pages: [...range(114, 138).map(n => [`https://heroaca.com/episodes/6th/ep${n}/`, `Q113468556#${n - 113}`]),
    ...range(139, 159).map(n => [`https://heroaca.com/episodes/7th/ep${n}/`, `Q124053993#${n - 138}`]),
    ...range(160, 170).map(n => [`https://heroaca.com/episodes/final/ep${n}/`, `Q135497547#${n - 159}`])] },
  "chainsaw-man": { label: "Chainsaw Man", pages: range(1, 12).map(n => [`https://www.chainsawman.dog/tvseries/episodes/${n}.html`, `Q114562342#${n}`]) },
};
const ROLE = { 脚本: "P58", 絵コンテ: "P3275", コンテ: "P3275", 演出: "P57", 作画監督: "P6942/Q779815", 作監: "P6942/Q779815", 総作画監督: "P6942/Q136445335" };
// labels of roles not taken, so that a name list stops at them
const OTHER = /^(絵コンテ協力|演出協力|演出補佐|総作画監督協力|総作画監督補佐|作画監督補佐|作画監督協力|アクション作画監督|メカ作画監督|エフェクト作画監督|キャラクター作画監修|カラースクリプト|原画|第二原画|動画|色彩設計|美術|撮影|編集|音響)$/;
const norm = s => (s || "").normalize("NFKC").replace(/[\s・]/g, "");
const ent = s => s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
// a katakana name keeps its ・ (ノ・スンウ); between kanji names it separates two people (内田直人・小嶋慶祐)
const split = s => s.replace(/[（(][^）)]*[）)]/g, "").split(/[、，,／\/]|(?<![ァ-ヺー])・|・(?![ァ-ヺー])/).map(x => x.trim()).filter(x => x.length > 1 && !/^(他|ほか)$/.test(x) && !COMPANY.test(x));
// subcontracting studios stand in the 作画監督 lists beside the people
const COMPANY = /動画$|アニメーション$|スタジオ|studio|company|limited|co\.,? ?ltd|inc\.?$|corporation/i;
const staffOf = h => {
  let t = ent(h.replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, "").replace(/<br\s*\/?>/gi, "¦").replace(/<[^>]+>/g, "¦"));
  t = t.replace(/(総作画監督|作画監督|作監|絵コンテ|コンテ|演出|脚本)\s*[：:]\s*/g, "¦$1¦").replace(/\s+\/\s+/g, "¦");
  const tok = t.split("¦").map(x => x.trim()).filter(Boolean), staff = {};
  for (let i = 0; i < tok.length - 1; i++) {
    const role = tok[i]; if (!ROLE[role] || staff[role] || ROLE[tok[i + 1]] || OTHER.test(tok[i + 1])) continue;
    let v = tok[i + 1], j = i + 1;
    while (/[、，,]$/.test(v) && tok[j + 1] && !ROLE[tok[j + 1]] && !OTHER.test(tok[j + 1])) v += tok[++j]; // one name per line, comma-joined
    staff[role] = split(v);
  }
  return staff;
};
// --parse <saved page>…: print the staff block read from each page (to try a new site)
const pi = process.argv.indexOf("--parse"); if (pi > 0) { for (const f of process.argv.slice(pi + 1)) console.log(f, JSON.stringify(staffOf(fs.readFileSync(f, "utf8")))); process.exit(0); }
const slugs = process.argv.slice(2).filter(a => !a.startsWith("--"));
const out = [`Anime episodes: storyboard, direction, screenplay and animation direction from the official episode pages`], report = [], eps = [];
for (const slug of slugs) for (const [url, key] of SITES[slug].pages) {
  const h = get(url); await sleep(1000);
  if (!h) { report.push(`- ${slug} ${url}: no page`); continue; }
  const staff = staffOf(h); if (!Object.keys(staff).length) { report.push(`- ${slug} ${url}: no staff block`); continue; }
  eps.push({ slug, url, key, staff });
}
const items = {};
for (const k of new Set(eps.map(e => e.key.split(/[#@]/)[0] + (e.key.includes("@") ? "@" : "#")))) {
  const q = k.slice(0, -1), p = k.endsWith("@") ? "P179" : "P4908";
  for (const b of await sparql(`SELECT ?e ?o WHERE { ?e p:${p} [ ps:${p} wd:${q} ; pq:P1545 ?o ] }`, { fresh: true })) items[q + k.slice(-1) + b.o] = b.e.split("/").pop();
}
const names = [...new Set(eps.flatMap(e => Object.values(e.staff).flat()))], cand = [...new Set(names.flatMap(n => [n, n.replace(/\s+/g, "")]))].filter(n => !/"/.test(n));
const P = {};
for (let k = 0; k < cand.length; k += 20) { for (const b of await sparql(`SELECT ?p ?n (GROUP_CONCAT(DISTINCT ?x; separator=" ") AS ?d) WHERE { VALUES ?n { ${cand.slice(k, k + 20).map(n => `"${n}"@ja`).join(" ")} } ?p rdfs:label|skos:altLabel ?n ; wdt:P31 wd:Q5 .
    OPTIONAL { { ?p schema:description ?x FILTER(LANG(?x) IN ("en", "ja")) } UNION { ?p wdt:P106/rdfs:label ?x FILTER(LANG(?x) = "en") }
    UNION { FILTER EXISTS { ?w wdt:P57|wdt:P3275|wdt:P6942 ?p ; wdt:P31 wd:Q21191270 } BIND("anime episode credit" AS ?x) } } } GROUP BY ?p ?n`))
  (P[norm(b.n)] ||= {})[b.p.split("/").pop()] = b.d || ""; await sleep(300); }
// an earlier anime episode credit counts as fitting (anime directors described only as "film director");
// "監督" and "director" alone also take film directors: 上田慎一郎 of One Cut of the Dead matched a Bleach episode director (2026-12-16)
const FIT = { 脚本: /writer|脚本|作家|novelist/i, other: /anim|storyboard|illustrator|character design|アニメ|演出|作画|絵コンテ/i };
const person = (n, role) => { const c = P[norm(n)]; if (!c) return null; const re = FIT[role] || FIT.other, fit = Object.keys(c).filter(q => re.test(c[q])); return fit.length === 1 ? fit[0] : fit.length ? undefined : null; };
const missing = {}, credits = {}, seen = new Set();
for (const e of eps) {
  const it = items[e.key]; if (!it) { report.push(`- ${e.url}: no episode item ${e.key}`); continue; }
  const ref = `|S854|"${e.url}"|S813|+${T}T00:00:00Z/11`, [S, no] = e.key.split(/[#@]/);
  for (const [role, list] of Object.entries(e.staff)) for (const n of list) {
    const r = role === "作監" ? "作画監督" : role === "コンテ" ? "絵コンテ" : role, p = person(n, r);
    if (!p) { (credits[n] ||= []).push({ q: it, S, no: +no, role: r, url: e.url }); (missing[n] ||= []).push(`${it} ${r}${p === undefined ? " (several)" : ""}`); continue; }
    const [prop, qual] = ROLE[role].split("/"), key = `${it}|${prop}|${p}|${qual || ""}`; if (seen.has(key)) continue; seen.add(key);
    out.push(`${it}|${prop}|${p}${qual ? `|P3831|${qual}` : ""}${ref}`);
  }
}
for (const [n, w] of Object.entries(missing)) report.push(`- no person: ${n} (${w.length}×: ${w.slice(0, 3).join(", ")})`);
console.log(`pages with staff ${eps.length} | lines ${out.length - 1} | names unmatched ${Object.keys(missing).length}`);
const rep = `# Official episode pages: staff (${T}, ${slugs.join(", ")})\n\n${report.join("\n")}\n`;
if (DRY) console.log(rep.slice(0, 6000));
else { const tag = slugs.join("-");
  fs.writeFileSync(`../_data/QuickStatements/backlog/${T}_episode-staff-${tag}.txt`, out.join("\n") + "\n");
  fs.writeFileSync(`../_data/characters/episode-staff-${tag}.md`, rep);
  fs.writeFileSync(`../_data/characters/episode-staff-${tag}-missing.json`, JSON.stringify(credits, null, 1)); }
