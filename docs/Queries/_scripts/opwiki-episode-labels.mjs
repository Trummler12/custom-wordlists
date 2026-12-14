// German labels for One Piece episodes from opwiki.org's "Episodenübersicht" pages (saved HTML: its API fails with a
// PHP error and action=raw serves an error page; the server times out often, so the pages are fetched beforehand).
// Each arc table row: number | German title | Japanese title (+ romaji) | German / Japanese first broadcast | debuts.
// Matched by number = series ordinal, checked against the Japanese title (bigram Dice, both sides have typos);
// only items without a de label. Also writes the arc headings ("Buggy Arc (5 bis 8)") to _data/one-piece/opwiki-arcs.json.
//   node opwiki-episode-labels.mjs <page.html> … [--dry]
import fs from "fs";
import { sparql } from "./wd.mjs";
const S = "Q710324", DRY = process.argv.includes("--dry"), files = process.argv.slice(2).filter(a => !a.startsWith("--"));
const text = s => s.replace(/<br\s*\/?>/g, "\n").replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&nbsp;/g, " ").replace(/[ \t]+/g, " ").trim();
const eps = new Map(), arcs = [];
for (const f of files) {
  const h = fs.readFileSync(f, "utf8").replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "");
  // a heading, then its table
  for (const m of h.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>([\s\S]*?)(?=<h2|$)/g)) {
    const head = text(m[1]), r = head.match(/^(.+?)\s*\((\d+) bis (\d+)\)$/); if (!r) continue;
    arcs.push({ de: r[1], from: +r[2], to: +r[3], page: f.replace(/.*[\\/]/, "") });
    for (const tr of m[2].matchAll(/<tr[\s\S]*?<\/tr>/g)) {
      const cells = [...tr[0].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(c => text(c[1]));
      if (cells.length < 4 || !/^\d+$/.test(cells[0])) continue;
      const de = cells[1].split("\n")[0].trim(), ja = cells[2].split("\n")[0].trim();
      eps.set(cells[0], { no: cells[0], de, ja });
    }
  }
}
fs.writeFileSync("../_data/one-piece/opwiki-arcs.json", JSON.stringify(arcs, null, 1));
const big = s => { const a = [...(s || "").normalize("NFKC").replace(/[\s「」『』()（）・·.!！?？、。～〜…-]/g, "").toLowerCase()]; const b = new Set(); for (let i = 0; i < a.length - 1; i++) b.add(a[i] + a[i + 1]); return b; };
const dice = (x, y) => { const a = big(x), b = big(y); if (!a.size || !b.size) return 0; let n = 0; for (const g of a) if (b.has(g)) n++; return 2 * n / (a.size + b.size); };
const items = await sparql(`SELECT ?e ?o ?ja ?dd WHERE { ?e p:P179 [ ps:P179 wd:${S} ; pq:P1545 ?o ] . FILTER NOT EXISTS { ?e wdt:P31 ?sc VALUES ?sc { wd:Q100269041 wd:Q3464665 } } FILTER NOT EXISTS { ?e rdfs:label ?de FILTER(LANG(?de) = "de") }
  OPTIONAL { ?e rdfs:label ?ja FILTER(LANG(?ja) = "ja") } OPTIONAL { ?e schema:description ?dd FILTER(LANG(?dd) = "de") } }`, { fresh: true });
const byNo = {}; for (const b of items) (byNo[b.o] ||= new Map()).set(b.e.split("/").pop(), b);
const out = [], skipped = [];
// opwiki numbers 274–312 four higher than Toei and the One Piece Wiki (its rows stay consistent): there the title decides
const byTitle = (ja, avoid) => { const hits = [...new Map(items.filter(b => b.ja && dice(b.ja, ja) >= 0.8).map(b => [b.e, b])).values()]; return hits.length === 1 && !avoid.has(hits[0].e) ? hits[0] : null; };
const used = new Set();
for (const [no, ep] of eps) {
  let c = byNo[no]; if (!c) continue;
  if (c.size !== 1) { skipped.push(`${no} (${c.size} items)`); continue; }
  let [q, it] = [...c][0];
  if (it.ja && ep.ja && dice(it.ja, ep.ja) < 0.5) { const t = byTitle(ep.ja, used); if (t) { it = t; q = t.e.split("/").pop(); } }
  if (used.has(it.e)) { skipped.push(`${no} item taken`); continue; }
  // not dubbed: the German cell repeats the Japanese title, is empty, or says "keine Ausstrahlung" (not aired in Germany)
  if (/^keine Ausstrahlung/i.test(ep.de)) { skipped.push(`${no} not aired in Germany`); continue; }
  if (!/\p{Script=Latin}/u.test(ep.de) || /\p{Script=Han}|\p{Script=Hiragana}|\p{Script=Katakana}/u.test(ep.de)) { skipped.push(`${no} no German title`); continue; }
  if (it.ja && ep.ja && dice(it.ja, ep.ja) < 0.5) { skipped.push(`${no} ja differs: ${it.ja} / ${ep.ja}`); continue; }
  used.add(it.e); out.push(`${q}|Lde|${JSON.stringify(ep.de)}`);
  if (!it.dd) out.push(`${q}|Dde|"Folge ${no} von One Piece"`);
}
console.log(`rows ${eps.size} | arcs ${arcs.length} | items without de ${items.length} | labels ${out.filter(l => l.includes("|Lde|")).length} | skipped ${skipped.length}${skipped.length ? ": " + skipped.slice(0, +(process.env.NSKIP || 10)).join("\n  ") : ""}`);
if (DRY) console.log(out.slice(0, 20).join("\n"));
else if (out.length) { const f = `../_data/QuickStatements/backlog/${new Date().toISOString().slice(0, 10)}_one-piece-episode-labels-de.txt`;
  fs.writeFileSync(f, ["One Piece: German episode titles as the OPwiki episode overview gives them", ...out].join("\n") + "\n"); console.log(`written to ${f}`); }
