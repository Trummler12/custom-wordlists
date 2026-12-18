// USK ratings from usk.de's title pages for games that carry a USK ID (P11063) but no P914 or an unreferenced one.
// A missing P914 is added; an unreferenced P914 with the page's value gets the page as reference; a different value is only
// reported (games have several USK ratings for different releases, and one page speaks for one release).
//   node usk-ratings.mjs [--limit=N] [--dry]   => _data/imdb/usk-ratings.md, backlog/<today>_usk-ratings.txt
import "./ua.mjs";
import fs from "fs";
import { sparql } from "./wd.mjs";
const dry = process.argv.includes("--dry"), limit = +(process.argv.find(x => x.startsWith("--limit="))?.slice(8) || 1e9), day = new Date().toISOString().slice(0, 10);
const RATING = { 0: "Q14920387", 6: "Q14920391", 12: "Q14920392", 16: "Q14920393", 18: "Q14920394" };
const rows = await sparql(`SELECT ?g ?id ?r ?ref WHERE { ?g wdt:P11063 ?id . OPTIONAL { ?g p:P914 ?st . ?st ps:P914 ?r . OPTIONAL { ?st prov:wasDerivedFrom ?ref } } }`);
const G = {};
for (const b of rows) { const g = (G[b.g] ||= { ids: new Set(), r: {} }); g.ids.add(b.id); if (b.r) g.r[b.r] ||= !!b.ref; }
// only games where something is to do: no rating, or a rating without a reference; one USK ID only, so the page is the game's
const todo = Object.entries(G).filter(([, g]) => g.ids.size === 1 && (!Object.keys(g.r).length || Object.values(g.r).some(v => !v))).slice(0, limit);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const out = ["USK ratings from the USK title database"], rep = [], miss = [];
for (const [q, g] of todo) {
  const id = [...g.ids][0], url = `https://usk.de/usktitle/${id}/`;
  let html = ""; try { const res = await fetch(url, { headers: { "User-Agent": "wordlists-analysis/1.0" } }); if (res.ok) html = await res.text(); else { miss.push(`${q} ${id}: HTTP ${res.status}`); await sleep(1000); continue; } } catch (e) { miss.push(`${q} ${id}: ${e.message}`); continue; }
  await sleep(1000);
  const t = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, "").replace(/<[^>]+>/g, "¦").replace(/\s+/g, " ");
  const a = /Altersfreigabe¦[ ¦]*([^¦]+)/.exec(t)?.[1] || "", d = /Prüfdatum¦[ ¦]*(\d\d)\.(\d\d)\.(\d{4})/.exec(t);
  const age = /ohne Altersbeschränkung/i.test(a) ? 0 : /Keine Jugendfreigabe/i.test(a) ? 18 : +(/ab (\d+) Jahren/.exec(a)?.[1] ?? NaN);
  const r = RATING[age]; if (!r) { miss.push(`${q} ${id}: rating not read ("${a.trim()}")`); continue; }
  const R = `|S854|"${url}"|S813|+${day}T00:00:00Z/11`;
  if (!Object.keys(g.r).length) { out.push(`${q}|P914|${r}${R}`); rep.push(`${q} ${id}: added USK ${age}${d ? ` (${d[3]}-${d[2]}-${d[1]})` : ""}`); }
  else if (g.r[r] === false) { out.push(`${q}|P914|${r}${R}`); rep.push(`${q} ${id}: reference for USK ${age}`); }
  else if (!(r in g.r)) miss.push(`${q} ${id}: page says USK ${age}, the item has ${Object.keys(g.r).join(" ")} (other release?)`);
}
const md = [`# USK ratings (${day})`, "", `games read ${todo.length} | lines ${out.length - 1} | open ${miss.length}`, "", "## Lines", "", ...rep.map(x => "- " + x), "", "## Open", "", ...miss.map(x => "- " + x), ""].join("\n");
console.log(`games ${todo.length} | lines ${out.length - 1} | open ${miss.length}`);
if (dry) console.log(md.slice(0, 3000)); else { fs.writeFileSync("../_data/imdb/usk-ratings.md", md); fs.writeFileSync(`../_data/QuickStatements/backlog/${day}_usk-ratings.txt`, out.join("\n") + "\n"); }
