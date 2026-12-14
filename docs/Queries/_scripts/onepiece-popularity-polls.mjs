// One Piece official character popularity polls (8 so far) from the One Piece Wiki's "Popularity_Polls" results table
// => _data/one-piece/popularity-polls.json: per row the character, its item (by One Piece Wiki ID, P6262 "onepiece:",
// redirects followed), rank and votes per poll, best rank. Basis for the fame tiers; the Wikidata model waits for
// Project chat (draft _data/Wikidata/_new/Character_Popularity_Polls.md).
//   node onepiece-popularity-polls.mjs
import fs from "fs";
import { sparql } from "./wd.mjs";
const H = { headers: { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" } };
const api = "https://onepiece.fandom.com/api.php";
const j = await (await fetch(`${api}?action=parse&page=Popularity_Polls&prop=wikitext|revid&format=json`, H)).json();
const all = j.parse.wikitext["*"];
// the overall table only: the region tables and the attack poll below use the same template
const w = all.slice(all.indexOf("===Results Table==="), all.indexOf("====", all.indexOf("===Results Table===") + 20));
const rows = [];
for (const m of w.matchAll(/^\{\{PopularityTable\|(.*)\}\}\s*$/gm)) {
  // pipes inside [[link|text]] are not cell borders
  const cells = m[1].replace(/\[\[[^\]]*\]\]/g, x => x.replace(/\|/g, "\u0001")).split("|").map(c => c.replace(/\u0001/g, "|")); const name = cells.shift();
  const link = (name.match(/^\[\[([^\]|]+)/) || [])[1] || null;
  // "001 (8,055)", "006 (2,621) (and [[Sogeking]])", "100 (3) [Krieg], 122 (1) [Don Krieg]": the first rank counts
  const polls = cells.slice(0, 8).map(c => { const r = c.match(/^\s*0*(\d+)(?:\s*\(([\d,]+)\))?/); return r ? { rank: +r[1], votes: r[2] ? +r[2].replace(/,/g, "") : null } : null; });
  while (polls.length < 8) polls.push(null);
  rows.push({ name: name.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1"), page: link, polls, best: Math.min(...polls.filter(Boolean).map(p => p.rank)) });
}
// both sides to the page's current title: the table links "Kuro", items often hold a renamed page ("Kozuki_Oden" for
// today's "Kouzuki Oden"); a link with "#" points into another page and is no character of its own
const key = t => t.replace(/_/g, " ").trim(), canon = {};
const resolve = async list => { list = [...new Set(list.map(key))].filter(t => !(t in canon));
  for (let i = 0; i < list.length; i += 50) {
    const q = await (await fetch(`${api}?action=query&redirects=1&titles=${encodeURIComponent(list.slice(i, i + 50).join("|"))}&format=json`, H)).json();
    const norm = {}, red = {}; for (const n of q.query?.normalized || []) norm[n.from] = n.to; for (const r of q.query?.redirects || []) red[r.from] = r.to.split("#")[0];
    const missing = new Set(Object.values(q.query?.pages || {}).filter(p => "missing" in p).map(p => p.title));
    for (const t of list.slice(i, i + 50)) { const a = norm[t] || t, b = red[a] || a; canon[t] = missing.has(a) ? null : b; } } };
const ids = (await sparql(`SELECT ?c ?id WHERE { ?c wdt:P6262 ?id FILTER(STRSTARTS(?id, "onepiece:")) }`)).map(b => ({ q: b.c.split("/").pop(), id: b.id.slice(9) }));
await resolve([...rows.map(r => r.page).filter(p => p && !p.includes("#")), ...ids.map(x => x.id)]);
const byId = {}, fix = [];
for (const x of ids) { const c = canon[key(x.id)]; if (!c) continue; (byId[c] ||= new Set()).add(x.q);
  // a renamed page: the current title as the ID (the old one redirects)
  if (c !== key(x.id)) fix.push(`-${x.q}|P6262|"onepiece:${x.id}"`, `${x.q}|P6262|"onepiece:${c.replace(/ /g, "_")}"`); }
let hit = 0; for (const r of rows) { const s = r.page && !r.page.includes("#") && byId[canon[key(r.page)]]; r.item = s?.size === 1 ? [...s][0] : null; if (r.item) hit++; }
const ff = `../_data/QuickStatements/backlog/${new Date().toISOString().slice(0, 10)}_one-piece-wiki-ids-renamed.txt`;
fs.writeFileSync(ff, ["One Piece Wiki article IDs: the current page title where the page was renamed (the old title redirects)", ...fix].join("\n") + "\n");
console.log(`renamed IDs ${fix.length / 2} => ${ff}`);
fs.writeFileSync("../_data/one-piece/popularity-polls.json", JSON.stringify({ source: `https://onepiece.fandom.com/wiki/Popularity_Polls?oldid=${j.parse.revid}`, polls: 8, rows }, null, 0).replace(/\},\{"name"/g, '},\n{"name"'));
console.log(`rows ${rows.length} | linked ${rows.filter(r => r.page).length} | with item ${hit} | best rank ≤ 10: ${rows.filter(r => r.best <= 10).length}, ≤ 100: ${rows.filter(r => r.best <= 100).length}`);
