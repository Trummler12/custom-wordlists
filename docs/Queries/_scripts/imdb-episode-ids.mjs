// IMDb IDs (P345) for episode items, from IMDb's datasets (title.episode: episode => series + season/number; title.basics: titles,
// year). IMDb counts per season, often by the English dub's seasons, so the number alone is never trusted: the overall order
// (season, episode) is laid beside our ordinals (P1545 on P179) and taken only where the titles agree on most pairs; otherwise a
// unique title match alone. IDs already on an item, or held by another item, are left out.
//   node imdb-episode-ids.mjs <series QID> … [--dry]   => QuickStatements/backlog/<today>_imdb-episode-ids.txt
import "./ua.mjs";
import fs from "node:fs"; import zlib from "node:zlib"; import readline from "node:readline";
import { sparql } from "./wd.mjs";
const DRY = process.argv.includes("--dry"), series = process.argv.slice(2).filter(a => /^Q\d+$/.test(a));
const C = "../_data/cache/imdb/", today = new Date().toISOString().slice(0, 10);
const lines = async function* (f) { yield* readline.createInterface({ input: fs.createReadStream(C + f).pipe(zlib.createGunzip()), crlfDelay: Infinity }); };
const norm = s => (s || "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const bigr = s => { const a = new Map(); for (let i = 0; i < s.length - 1; i++) { const b = s.slice(i, i + 2); a.set(b, (a.get(b) || 0) + 1); } return a; };
const dice = (x, y) => { x = norm(x); y = norm(y); if (!x || !y) return 0; if (x === y) return 1; const A = bigr(x), B = bigr(y); let n = 0; for (const [b, c] of A) n += Math.min(c, B.get(b) || 0); return 2 * n / (x.length + y.length - 2 || 1); };
const generic = t => !t || /^episode\s*#?\s*\d+(\.\d+)?$/i.test(t.trim()) || /^episode \d+$/i.test(t.trim());

const meta = {};
for (const r of await sparql(`SELECT ?s ?t WHERE { VALUES ?s { ${series.map(q => "wd:" + q).join(" ")} } ?s wdt:P345 ?t }`)) (meta[r.s] ||= []).push(r.t);
const parent = new Map(); for (const [q, ts] of Object.entries(meta)) for (const t of ts) parent.set(t, q);
const imdb = {}; // IMDb series ID => [{t, s, e}]
for await (const l of lines("title.episode.tsv.gz")) { const [t, p, s, e] = l.split("\t"); if (parent.has(p)) (imdb[p] ||= []).push({ t, s: +s || 0, e: +e || 0 }); }
const want = new Set(Object.values(imdb).flat().map(x => x.t)), basics = {};
for await (const l of lines("title.basics.tsv.gz")) { const [t, , prim, orig, , year] = l.split("\t"); if (want.has(t)) basics[t] = { prim, orig, year: +year || 0 }; }
// an episode whose P345 differs from the one IMDb's order and title point to: a dead ID (IMDb moved the title) or a wrong one
const conflicts = [];
const used = new Set(); for (let a = [...want], k = 0; k < a.length; k += 300) for (const r of await sparql(`SELECT ?t WHERE { VALUES ?t { ${a.slice(k, k + 300).map(t => `"${t}"`).join(" ")} } ?i wdt:P345 ?t }`)) used.add(r.t);

const out = [];
for (const S of series) {
  if (!meta[S]) { console.log(`${S}: no IMDb ID on the series`); continue; }
  for (const T of meta[S]) {
  const eps = (imdb[T] || []).filter(x => x.s && x.e).sort((a, b) => a.s - b.s || a.e - b.e).map((x, k) => ({ ...x, k: k + 1, ...basics[x.t] }));
  const ours = {}; for (const r of await sparql(`SELECT ?i ?n ?en ?ja ?d ?have WHERE { ?i p:P179 ?st . ?st ps:P179 wd:${S} ; pq:P1545 ?n .
      OPTIONAL { ?i rdfs:label ?en FILTER(LANG(?en)="en") } OPTIONAL { ?i rdfs:label ?ja FILTER(LANG(?ja)="ja") } OPTIONAL { ?i wdt:P577 ?d } OPTIONAL { ?i wdt:P345 ?have } }`)) {
    const n = +r.n; if (!Number.isInteger(n)) continue; const o = (ours[n] ||= { i: r.i, n, en: r.en, ja: r.ja, y: r.d ? +r.d.slice(0, 4) : 0, have: r.have }); if (o.i !== r.i) o.dup = true; }
  const sim = (x, o) => Math.max(dice(x.prim, o.en), dice(x.orig, o.en), dice(x.orig, o.ja), dice(x.prim, o.ja));
  // the overall order: trusted when the pairs with titles on both sides agree
  let both = 0, agree = 0;
  for (const x of eps) { const o = ours[x.k]; if (!o || generic(x.prim) || !(o.en || o.ja)) continue; both++; if (sim(x, o) >= 0.5) agree++; }
  const orderOk = both >= 5 && agree / both >= 0.9;
  const byTitle = {}; for (const o of Object.values(ours)) for (const t of [o.en, o.ja].filter(Boolean)) (byTitle[norm(t)] ||= new Set()).add(o.n);
  const pick = new Map(); // ordinal => tconst
  for (const x of eps) {
    let o = null;
    if (!generic(x.prim)) { const s = byTitle[norm(x.prim)] || byTitle[norm(x.orig)]; if (s?.size === 1) o = ours[[...s][0]]; }
    // the same place in the order with an agreeing title is enough on its own
    if (!o) { const c = ours[x.k]; if (c && !generic(x.prim) && sim(x, c) >= 0.6) o = c; }
    if (!o && orderOk) { const c = ours[x.k]; if (c && (generic(x.prim) || !(c.en || c.ja) || sim(x, c) >= 0.5) && (!x.year || !c.y || Math.abs(x.year - c.y) <= 1)) o = c; }
    if (!o || o.dup) continue;
    if (pick.has(o.n) && pick.get(o.n) !== x.t) { pick.set(o.n, null); continue; } // two IMDb episodes for one item: leave it
    if (process.env.DBG && sim(x, o) < 0.8) console.log("  ", x.s + "x" + x.e, "#" + x.k, JSON.stringify(x.prim), "=>", o.n, JSON.stringify(o.en || o.ja), sim(x, o).toFixed(2));
    pick.set(o.n, x.t);
  }
  let n = 0, had = 0, taken = 0;
  for (const [k, t] of pick) { const o = ours[k]; if (!t) continue; if (o.have) { had++; if (o.have !== t) conflicts.push(`| ${S} | ${o.i} | ${o.have} | ${t} | ${JSON.stringify(o.en || o.ja || "")} |`); continue; } if (used.has(t)) { taken++; continue; }
    out.push(`${o.i}|P345|"${t}"|S854|"https://www.imdb.com/title/${t}/"|S813|+${today}T00:00:00Z/11`); n++; }
  console.log(`${S} ${T}: IMDb episodes ${eps.length} | ours ${Object.keys(ours).length} | titles both ${both}, agree ${agree}${orderOk ? "" : " (order not trusted, titles only)"} | matched ${[...pick.values()].filter(Boolean).length} | new ${n} | had ${had} | ID on another item ${taken}`);
  }
}
if (conflicts.length) { fs.writeFileSync("../_data/imdb/episode-id-conflicts.md", ["# Episode items whose IMDb ID differs from the match", "", `\`imdb-episode-ids.mjs\`, ${today}. Check each: is the ID on Wikidata still in IMDb's dataset (dead => replace), or does it belong to another episode?`, "", "| Series | Item | P345 on Wikidata | Match from IMDb | Label |", "| --- | --- | --- | --- | --- |", ...conflicts].join("\n") + "\n"); console.log(`conflicts ${conflicts.length} => _data/imdb/episode-id-conflicts.md`); }
if (!DRY && out.length) { const f = `../_data/QuickStatements/backlog/${today}_imdb-episode-ids.txt`; fs.writeFileSync(f, ["Anime and TV episodes: IMDb IDs (matched by series, order and title)", ...out].join("\n") + "\n"); console.log(`written ${out.length} to ${f}`); }
