// Kingdom series 1 and 2 (2012–2013): Japanese episode titles from kingdom-anime.com's Blu-ray page, the only official page
// that still lists them (the NHK sites are gone, the story pages start at series 3). P1476 ja with the page as reference,
// the ja label where it differs, a ja description where none is set. Series 2 counts from 1 again on the page.
//   node kingdom-bd-titles.mjs [--dry]   => QuickStatements/backlog/<today>_kingdom-bd-titles.txt
import "./ua.mjs";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { sparql } from "./wd.mjs";
const DRY = process.argv.includes("--dry"), T = new Date().toLocaleDateString("sv-SE"), URL_ = "https://kingdom-anime.com/bd_recommend/story/";
const h = execFileSync("curl", ["-s", "-f", "-L", "-A", "wordlists-analysis/1.0", URL_], { encoding: "utf8", maxBuffer: 1 << 26 });
const text = h.replace(/<(script|style)[\s\S]*?<\/\1>/g, "").replace(/<[^>]+>/g, "¦").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ");
const titles = [...text.matchAll(/第\s*(\d+)\s*話\s*[「｢]([^」｣]*)[」｣]/g)].map(m => ({ no: +m[1], title: m[2].replace(/[（(][ぁ-ゖー]+[）)]/g, "").trim() }));
// the page runs series 1 (1–38), then series 2 from 1 again
const SEASONS = [["Q104870251", 1], ["Q104870253", 39]];
let s = 0; const eps = titles.map((t, i) => { if (i && t.no === 1) s++; return { ...t, S: SEASONS[s][0], first: SEASONS[s][1] }; });
const items = {};
for (const [S] of SEASONS) for (const b of await sparql(`SELECT ?e ?o ?ja ?dja WHERE { ?e p:P4908 [ ps:P4908 wd:${S} ; pq:P1545 ?o ] . OPTIONAL { ?e rdfs:label ?ja FILTER(LANG(?ja) = "ja") } OPTIONAL { ?e schema:description ?dja FILTER(LANG(?dja) = "ja") } OPTIONAL { ?e wdt:P1476 ?t FILTER(LANG(?t) = "ja") } }`, { fresh: true }))
  items[S + "#" + b.o] = { q: b.e.split("/").pop(), ja: b.ja || "", dja: b.dja || "" };
// the page drops the 玄 of the strategist 玄峰 in series 2 #19 (「峰の奇策」): a typo, not the title
const HOLD = { Q142418628: "the page writes 「峰の奇策」 for 「玄峰の奇策」" };
const norm = s => (s || "").normalize("NFKC").replace(/[\s・…!！]/g, "");
const out = ["Kingdom (2012–2013) episodes: Japanese titles from the official Blu-ray page"], rep = [];
for (const e of eps) {
  const it = items[e.S + "#" + e.no]; if (!it) { rep.push(`- no item: ${e.S} #${e.no} 「${e.title}」`); continue; }
  if (HOLD[it.q]) { rep.push(`- ${it.q} #${e.no}: held, ${HOLD[it.q]}`); continue; }
  if (norm(it.ja) !== norm(e.title)) { out.push(`${it.q}|Lja|"${e.title}"`); rep.push(`- ${it.q} #${e.no}: ja label 「${it.ja || "–"}」 => 「${e.title}」`); }
  if (!it.dja) out.push(`${it.q}|Dja|"テレビアニメ『キングダム』の第${e.first + e.no - 1}話"`);
  out.push(`${it.q}|P1476|ja:"${e.title}"|S854|"${URL_}"|S813|+${T}T00:00:00Z/11`);
}
console.log(`titles ${titles.length} | lines ${out.length - 1}\n${rep.join("\n")}`);
if (!DRY) fs.writeFileSync(`../_data/QuickStatements/backlog/${T}_kingdom-bd-titles.txt`, out.join("\n") + "\n");
