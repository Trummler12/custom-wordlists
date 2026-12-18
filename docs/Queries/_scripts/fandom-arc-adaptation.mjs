// Which manga arcs an anime arc adapts, from the wiki's own episode and chapter boxes (usage: node fandom-arc-adaptation.mjs <wiki>)
// anime arc page {{Episode|Page=…}} => episode box "Manga chapters" => chapter box "Number (overall)" against the manga arcs' ranges.
// Needs the arcs on Wikidata (manga arcs = those with an item). => _data/arcs/<wiki>-adaptation.json and backlog/<date>_<wiki>-arcs-adaptation.txt (anime arc P144 manga arc)
import fs from "fs";
import { sparql } from "./wd.mjs";
const wiki = process.argv[2], api = `https://${wiki}.fandom.com/api.php`, today = new Date().toISOString().slice(0, 10);
const H = { headers: { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" } };
const get = async u => { for (let i = 0; i < 5; i++) { try { const r = await fetch(u, H); if (r.ok) return await r.json(); } catch {} await new Promise(r => setTimeout(r, 2000 * (i + 1))); } throw new Error(u); };
const pages = async titles => { const o = {};
  for (let i = 0; i < titles.length; i += 40) {
    const j = await get(`${api}?action=query&prop=revisions&rvprop=content|ids&rvslots=main&redirects=1&format=json&titles=${encodeURIComponent(titles.slice(i, i + 40).join("|"))}`);
    const red = Object.fromEntries([...(j.query.normalized || []), ...(j.query.redirects || [])].map(r => [r.to, r.from]));
    for (const p of Object.values(j.query.pages)) { const t = p.revisions?.[0]?.slots.main["*"]; if (!t) continue;
      o[p.title] = { text: t, revid: p.revisions[0].revid }; let f = p.title; while (red[f]) { f = red[f]; o[f] = o[p.title]; } } }
  return o; };
const field = (t, k) => t.match(new RegExp(`\\|\\s*${k.replace(/[().]/g, "\\$&")}\\s*=([^\\n]*)`))?.[1] || "";
const links = s => [...s.matchAll(/\[\[([^\]|#]+)/g)].map(m => m[1].trim());
const A = JSON.parse(fs.readFileSync(`../_data/arcs/${wiki}.json`, "utf8")).arcs;
// the anime's own arcs: those with episodes but no chapters (AoT: "… arc (Anime)" and the season-1 subtitle arcs)
// arcs on Wikidata by this wiki's ID
const ids = await sparql(`SELECT ?i ?id WHERE { ?i wdt:P6262 ?id FILTER(STRSTARTS(?id, "${wiki}:")) }`, { fresh: true });
const Q = {}; for (const b of ids) Q[b.id.slice(wiki.length + 1).replace(/_/g, " ")] = b.i.split("/").pop();
// manga arcs: those with an item, which leaves out the spin-offs' arcs the wiki lists beside the manga's (Before the Fall, …)
const anime = A.filter(a => a.episodes && !a.chapters).map(a => a.title), manga = A.filter(a => a.chapters && Q[a.title]);
if (!manga.length) throw new Error("no manga arc on Wikidata yet");
const AP = await pages(anime), res = {}, dropped = [];
for (const a of anime) {
  const eps = [...(AP[a]?.text || "").matchAll(/\|\s*Page\s*=\s*([^\n|}]+)/g)].map(m => m[1].trim());
  const EP = await pages(eps), chs = [...new Set(eps.flatMap(e => links(field(EP[e]?.text || "", "Manga chapters"))))];
  const CH = await pages(chs), by = {};
  // by the chapter's number against the manga arcs' ranges (the chapter boxes' own Arc field is not kept consistent)
  for (const c of chs) { const n = +field(CH[c]?.text || "", "Number (overall)").replace(/\D/g, "") || null; if (!n) continue;
    const arc = manga.find(m => n >= m.chapters[0] && (m.chapters[1] == null || n <= m.chapters[1]))?.title; if (arc) (by[arc] ||= []).push(n); }
  // chapters borrowed for flashbacks or a preview do not make the arc an adaptation of theirs: an arc counts with a third of
  // all the episodes' chapters or more (all, not only those of arcs with an item: a held arc's chapters must not lift the rest)
  const all = chs.length;
  for (const k of Object.keys(by)) if (by[k].length * 3 < all) { dropped.push(`${a} / ${k} (${by[k].join(", ")})`); delete by[k]; }
  res[a] = { episodes: eps.length, chapters: chs.length, adapts: Object.fromEntries(Object.entries(by).map(([k, v]) => [k, v.filter(Boolean).sort((x, y) => x - y)])) };
  console.log(`${a}: ${eps.length} episodes, ${chs.length} chapters =>`, Object.entries(res[a].adapts).map(([k, v]) => `${k} (${v.length}: ${v[0]}–${v[v.length - 1]})`).join("; "));
}
fs.writeFileSync(`../_data/arcs/${wiki}-adaptation.json`, JSON.stringify(res, null, 1));
const out = [], miss = new Set();
for (const [a, r] of Object.entries(res)) for (const m of Object.keys(r.adapts)) {
  const qa = Q[a], qm = Q[m]; if (!qa || !qm) { miss.add(!qa ? a : m); continue; }
  const url = `https://${wiki}.fandom.com/wiki/${encodeURIComponent(a.replace(/ /g, "_"))}?oldid=${AP[a].revid}`;
  out.push(`${qa}|P144|${qm}|S854|"${url}"|S813|+${today}T00:00:00Z/11`); }
if (out.length) { const f = `../_data/QuickStatements/backlog/${today}_${wiki}-arcs-adaptation.txt`;
  fs.writeFileSync(f, ["Story arcs of the anime: the manga arcs they adapt, from the chapters each episode adapts", ...out].join("\n") + "\n"); console.log(`${out.length} lines => ${f}`); }
if (dropped.length) console.log("chapters left out (under a third):", dropped.join("; "));
if (miss.size) console.log("not on Wikidata yet:", [...miss].join("; "));
