// Episode staff from a fan wiki's episode box, for anime whose Japanese Wikipedia article has no staff table (One Piece).
// Episodes by their Fandom article ID (P6262); persons by ja label, held by exactly one human whose occupation fits.
//   node fandom-episode-staff.mjs onepiece <series QID> [--dry]
import fs from "fs";
import "./ua.mjs";
import { sparql } from "./wd.mjs";
const H = { headers: { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const get = async url => { for (let i = 0; i < 6; i++) { const t = await (await fetch(url, H)).text(); try { return JSON.parse(t); } catch { await sleep(20000 * (i + 1)); } } throw new Error(`no JSON from ${url}`); };
// per wiki: the box fields and what they are. One Piece Wiki: Screen "Screenplay" (脚本), Ed "Direction" (演出), Ad "Animation"
// (作画監督); Art (美術, background art) has no clean property and stays out. A name is a template named after the person
// ("{{菅良幸}}" expands to "菅良幸 - Yoshiyuki Suga")
const CFG = { onepiece: { box: "Episode Box", fields: { Screen: "P58", Ed: "P57", Ad: "P6942/Q779815" } } };
const [wiki, S] = process.argv.slice(2).filter(a => !a.startsWith("--")), DRY = process.argv.includes("--dry"), C = CFG[wiki];
if (!C || !S) { console.error("usage: node fandom-episode-staff.mjs <" + Object.keys(CFG).join("|") + "> <series QID> [--dry]"); process.exit(1); }
const OCC = "anim|director|screenwriter|storyboard|illustrator|mangaka|manga artist|character design";

const eps = await sparql(`SELECT ?e ?w WHERE { ?e wdt:P179 wd:${S} ; wdt:P6262 ?w FILTER(STRSTARTS(?w, "${wiki}:")) }`, { fresh: true });
const byPage = {}; for (const b of eps) byPage[b.w.slice(wiki.length + 1).replace(/_/g, " ")] = b.e.split("/").pop();
const pages = Object.keys(byPage), rows = [];
for (let k = 0; k < pages.length; k += 50) {
  const j = await get(`https://${wiki}.fandom.com/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&format=json&titles=${encodeURIComponent(pages.slice(k, k + 50).join("|"))}`);
  for (const p of Object.values(j.query?.pages || {})) {
    const t = p.revisions?.[0]?.slots?.main?.["*"] || ""; const i = t.indexOf("{{" + C.box); if (i < 0) continue;
    const staff = {};
    for (const [f, prop] of Object.entries(C.fields)) {
      const m = t.slice(i, i + 4000).match(new RegExp(`\\|\\s*${f}\\s*=\\s*([^\\n]*)`)); if (!m) continue;
      // "{{菅良幸}}", "{{A}}<br>{{B}}", "{{A}}, {{B}}", plain "A、B"
      const names = [...m[1].matchAll(/\{\{\s*([^{}|]+?)\s*\}\}/g)].map(x => x[1]);
      const plain = m[1].replace(/\{\{[^{}]*\}\}|<[^>]*>|\[\[|\]\]/g, "|").split(/[|,、，\/]/).map(x => x.trim()).filter(x => /\p{Script=Han}|\p{Script=Katakana}|\p{Script=Hiragana}/u.test(x));
      staff[prop] = [...new Set([...names, ...plain])];
    }
    rows.push({ page: p.title, e: byPage[p.title], staff });
  }
  await sleep(300);
}
// persons
const names = [...new Set(rows.flatMap(r => Object.values(r.staff).flat()))], byName = {};
const esc = s => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
for (let k = 0; k < names.length; k += 40) for (const b of await sparql(`SELECT DISTINCT ?h ?n WHERE { VALUES ?n { ${names.slice(k, k + 40).map(n => `"${esc(n)}"@ja`).join(" ")} }
    ?h rdfs:label|skos:altLabel ?n ; wdt:P31 wd:Q5 ; wdt:P106 ?o . ?o rdfs:label ?ol FILTER(LANG(?ol) = "en" && REGEX(?ol, "${OCC}"))
    # the name is all the box gives: a namesake from an older generation (鈴木伸一 of Studio Zero, born 1933) is no staff of a 1999+ series
    # only a date to the year or finer: "20th century" is stored as 1901
    OPTIONAL { ?h p:P569/psv:P569 [ wikibase:timeValue ?born ; wikibase:timePrecision ?pr ] FILTER(?pr >= 9) } FILTER(!BOUND(?born) || YEAR(?born) >= 1940) }`))
  (byName[b.n] ||= new Set()).add(b.h.split("/").pop());
// existing statements, so only gaps are written
const have = new Set(), ids = rows.map(r => r.e);
for (let k = 0; k < ids.length; k += 200) for (const b of await sparql(`SELECT ?e ?p ?v ?r WHERE { VALUES ?e { ${ids.slice(k, k + 200).map(q => "wd:" + q).join(" ")} }
    VALUES (?p ?ps) { (p:P58 ps:P58) (p:P57 ps:P57) (p:P6942 ps:P6942) } ?e ?p ?st . ?st ?ps ?v OPTIONAL { ?st pq:P3831 ?r } }`))
  have.add(`${b.e.split("/").pop()}|${b.p.split("/").pop()}${b.r ? "/" + b.r.split("/").pop() : ""}|${b.v.split("/").pop()}`);
const today = new Date().toISOString().slice(0, 10), out = [], missing = {};
for (const r of rows) for (const [p, ns] of Object.entries(r.staff)) for (const n of ns) {
  const h = byName[n]?.size === 1 ? [...byName[n]][0] : null; if (!h) { missing[n] = (missing[n] || 0) + 1; continue; }
  if (have.has(`${r.e}|${p}|${h}`)) continue; have.add(`${r.e}|${p}|${h}`);
  const [pp, role] = p.split("/");
  out.push(`${r.e}|${pp}|${h}${role ? `|P3831|${role}` : ""}|S854|"https://${wiki}.fandom.com/wiki/${encodeURIComponent(r.page.replace(/ /g, "_"))}"|S813|+${today}T00:00:00Z/11`);
}
const top = Object.entries(missing).sort((a, b) => b[1] - a[1]);
console.log(`${wiki} (${S}): episode items with wiki ID ${pages.length} | boxes read ${rows.length} | names ${names.length}, with an item ${Object.values(byName).filter(s => s.size === 1).length} | statements ${out.length}`);
console.log(`  without an item, most credited: ${top.slice(0, 40).map(([n, c]) => `${n} ${c}`).join(", ")}`);
if (DRY) console.log(out.slice(0, 15).join("\n"));
else if (out.length) { const f = `../_data/QuickStatements/backlog/${today}_${wiki}-episode-staff.txt`;
  fs.writeFileSync(f, [`Anime episodes: screenwriter, episode director and animation directors from the ${wiki === "onepiece" ? "One Piece Wiki" : wiki} episode boxes`, ...out].join("\n") + "\n"); console.log(`written ${out.length} to ${f}`); }
