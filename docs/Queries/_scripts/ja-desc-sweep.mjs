// Episodes with a ja label and no ja description get one (Trummler, 2026-12-04: every label with a description in its language),
// numbered from the series' P179 + P1545 (episode-desc.mjs). Not those a batch in checking/ or the root already describes.
//   node ja-desc-sweep.mjs
import fs from "node:fs"; import { sparql } from "./wd.mjs"; import { seriesJa, jaEpisode } from "./episode-desc.mjs";
const SERIES = ["Q22126305", "Q63350570", "Q239506", "Q477916", "Q735669", "Q19839121", "Q25929253", "Q12500134", "Q100774832", "Q710324", "Q846649",
  "Q689114", "Q715731", "Q696346", "Q311940", "Q666569", "Q275676", "Q24862800", "Q83133117", "Q107746042", "Q133443442"];
const QS = new URL("../_data/QuickStatements/", import.meta.url), done = new Set();
for (const d of ["", "checking/"]) for (const f of fs.readdirSync(new URL(d, QS)).filter(f => f.endsWith(".txt")))
  for (const m of fs.readFileSync(new URL(d + f, QS), "utf8").matchAll(/^(Q\d+)\|Dja\|/gm)) done.add(m[1]);
const SJ = await seriesJa(SERIES), L = ["Japanese descriptions for anime episodes with a Japanese title, numbered by the series"], none = [];
for (const s of SERIES) {
  const r = await sparql(`SELECT ?i (SAMPLE(?n) AS ?num) WHERE { ?i p:P179 [ ps:P179 wd:${s} ; pq:P1545 ?n ] ; rdfs:label ?j FILTER(LANG(?j) = "ja")
    FILTER NOT EXISTS { ?i schema:description ?d FILTER(LANG(?d) = "ja") } ?i wdt:P31 ?c VALUES ?c { wd:Q102364578 wd:Q21191270 wd:Q1983062 } } GROUP BY ?i`, { fresh: true });
  const seen = {}; for (const b of r) { if (done.has(b.i)) continue; if (seen[b.num]) { none.push(`${s} ${b.num}: ${seen[b.num]} and ${b.i}`); continue; } seen[b.num] = b.i;
    L.push(`${b.i}|Dja|"${jaEpisode(SJ[s], b.num)}"`); }
  console.log(s, SJ[s], r.length);
}
const T = new Date().toLocaleDateString("sv-SE");
fs.writeFileSync(new URL(`backlog/${T}_anime-episodes-ja-descriptions.txt`, QS), L.join("\n") + "\n");
console.log("Dja", L.length - 1, "| number twice (left out):", none.join("; ") || "none");
