// German labels for Detective Conan episodes from German Wikipedia's "Detektiv Conan/Episodenliste", which gives the
// Japanese (J) and German (D) number per row. fernsehserien.de can't be matched (the German dub counts and splits
// otherwise), conanwiki.org sits behind a Cloudflare check. Matched by J number = series ordinal (P179 + P1545), checked
// against the Japanese title where Wikidata has one; only items without a de label.
//   node dewiki-conan-episode-labels.mjs [--dry]
import fs from "fs";
import "./ua.mjs";
import { sparql } from "./wd.mjs";
const H = { headers: { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" } };
const S = "Q5363072", PAGE = "Detektiv_Conan/Episodenliste", DRY = process.argv.includes("--dry");
const j = await (await fetch(`https://de.wikipedia.org/w/api.php?action=parse&page=${PAGE}&prop=wikitext|revid&format=json`, H)).json();
const w = j.parse.wikitext["*"], url = `https://de.wikipedia.org/w/index.php?title=${PAGE}&oldid=${j.parse.revid}`;
const clean = s => s.replace(/<ref[^>]*\/>|<ref[^>]*>[\s\S]*?<\/ref>/g, "").replace(/&nbsp;/g, " ").replace(/\{\{[^{}]*\}\}/g, "").replace(/'''?/g, "").replace(/\s+/g, " ").trim();
// a Japanese episode the German dub splits: the J cell and the original title span two rows, the second row holds D and title only
const eps = new Map(); let cur = null;
for (const sec of w.split(/\n== Staffel \d+ ==\n/).slice(1)) {
  for (const row of sec.split(/\n\|-[^\n]*\n/).slice(1)) {
    const cells = row.split("\n").filter(l => /^\|(?!\})/.test(l)).map(l => l.replace(/^\|\s*(?:[^|[{]*?=\s*"[^"]*"\s*)*\|?\s*/, ""));
    // "—": not dubbed (yet)
    const title = (row.match(/'''([^']+?)'''/) || [])[1]; if (!title || !/\p{L}/u.test(title)) { if (cur && row.split("\n").filter(l => /^\|(?!\})/.test(l)).length >= 5) cur = null; continue; }
    if (cells.length >= 5) { const J = cells[0].replace(/\D/g, ""); if (!J) { cur = null; continue; }
      const ja = (row.match(/\{\{lang\|ja\|([^}]*)\}\}/) || [])[1] || "";
      cur = { J, ja, titles: [] }; eps.set(J, cur); }
    if (cur) cur.titles.push(clean(title));
  }
}
const normJ = s => (s || "").normalize("NFKC").replace(/[\s「」『』()（）・·.]/g, "").toLowerCase();
const items = await sparql(`SELECT ?e ?o ?ja WHERE { ?e p:P179 [ ps:P179 wd:${S} ; pq:P1545 ?o ] . FILTER NOT EXISTS { ?e rdfs:label ?de FILTER(LANG(?de) = "de") }
  OPTIONAL { ?e rdfs:label ?ja FILTER(LANG(?ja) = "ja") } }`, { fresh: true });
const byJ = {}; for (const b of items) (byJ[b.o] ||= []).push(b);
const out = [], skipped = [];
for (const [J, ep] of eps) {
  const c = byJ[J]; if (!c) continue;
  if (c.length !== 1) { skipped.push(`${J} (${c.length} items)`); continue; }
  const it = c[0], q = it.e.split("/").pop();
  // one character apart is the same title: the list writes 潮千狩り for 潮干狩り (episodes 443/444)
  const near = (a, b) => a === b || (a.length === b.length && a.length >= 5 && [...a].filter((x, i) => x !== [...b][i]).length === 1);
  if (it.ja && ep.ja && !near(normJ(it.ja), normJ(ep.ja))) { skipped.push(`${J} ja differs: ${it.ja} / ${ep.ja}`); continue; }
  // one Japanese episode, several German ones: "Titel – Teil 1", "Titel – Teil 2" => "Titel"; parts with titles of their own
  // => the first, the others as aliases. A Japanese part of its own (前編) keeps "– Teil 1", as on the items labelled so far
  const base = [...new Set(ep.titles.map(t => t.replace(/\s*[–-]\s*Teil\s*\d+$/, "")))];
  const label = ep.titles.length > 1 && base.length === 1 ? base[0] : ep.titles[0];
  out.push(`${q}|Lde|${JSON.stringify(label)}`);
  for (const a of ep.titles.filter(t => t !== label)) out.push(`${q}|Ade|${JSON.stringify(a)}`);
}
console.log(`rows ${eps.size} | items without de ${items.length} | labels ${out.filter(l => l.includes("|Lde|")).length} | skipped ${skipped.length}${skipped.length ? ": " + skipped.slice(0, 8).join("; ") : ""}`);
if (DRY) console.log(out.join("\n"));
else if (out.length) { const f = `../_data/QuickStatements/backlog/${new Date().toISOString().slice(0, 10)}_conan-episode-labels-de.txt`;
  fs.writeFileSync(f, ["Detective Conan: German episode titles from the German Wikipedia episode list", ...out].join("\n") + "\n"); console.log(`written to ${f} (source ${url})`); }
