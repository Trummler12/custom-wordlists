// Re-builds an episode CREATE batch after a partly failed import: a block whose item exists (found by its key, P6262 or P4845)
// shrinks to what it lacks of the ja description; a block without an item stays a CREATE, now with Dja. The ja descriptions come
// from episode-desc.mjs (series from P179, number from its P1545). The original goes to <file>.orig beside it.
//   node reconcile-creates.mjs <file> [...]
import fs from "node:fs"; import { sparql } from "./wd.mjs"; import { seriesJa, jaEpisode } from "./episode-desc.mjs";
const sleep = ms => new Promise(r => setTimeout(r, ms));
// one search a second; on throttling ("too many requests", no JSON) wait and try again
const search = async url => { for (let a = 0; ; a++) { await sleep(1000); const t = await (await fetch(url, { headers: { "User-Agent": "custom-wordlists-analysis/1.0 (User:Trummler12)" } })).text();
  try { return JSON.parse(t); } catch { if (a >= 5) throw new Error("search throttled: " + t.slice(0, 80)); await sleep(30000 * (a + 1)); } } };
const KEYS = ["P6262", "P4845"], cache = {};
const existing = async (p, pre) => cache[p + pre] ||= Object.fromEntries((await sparql(`SELECT ?i ?v (SAMPLE(?d) AS ?dja) WHERE { ?i wdt:${p} ?v .
  ${pre ? `FILTER(STRSTARTS(?v, "${pre}"))` : ""} OPTIONAL { ?i schema:description ?d FILTER(LANG(?d) = "ja") } } GROUP BY ?i ?v`, { fresh: true })).map(b => [b.v, b]));
for (const file of process.argv.slice(2)) {
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/).filter(Boolean), head = lines[0], blocks = [], loose = [];
  for (const l of lines.slice(1)) if (l === "CREATE") blocks.push([]); else if (l.startsWith("LAST|") && blocks.length) blocks.at(-1).push(l); else loose.push(l);
  const key = b => { for (const l of b) { const m = l.match(/^LAST\|(P\d+)\|"([^"]+)"$/); if (m && KEYS.includes(m[1])) return [m[1], m[2]]; } return null; };
  const SJ = await seriesJa(blocks.flatMap(b => b.map(l => l.match(/^LAST\|P179\|(Q\d+)\|/)?.[1]).filter(Boolean)));
  const out = [head, ...loose], kept = [], gaps = [];
  for (const b of blocks) {
    const k = key(b); if (!k) throw new Error(`${file}: a block without a key`);
    let have = (await existing(k[0], k[0] === "P6262" ? k[1].split(":")[0] + ":" : ""))[k[1]];
    // WDQS may lag behind yesterday's import: a second look in Wikidata's own search before a block stays a CREATE
    if (!have) { const r = await search(`https://www.wikidata.org/w/api.php?action=query&list=search&format=json&srsearch=${encodeURIComponent(`haswbstatement:"${k[0]}=${k[1]}"`)}`);
      const t = r.query?.search?.[0]?.title; if (t) { have = { i: t, dja: null }; console.log(`  found by search only: ${k[1]} => ${t} (Dja added; check it has none)`); } }
    const s = b.map(l => l.match(/^LAST\|P179\|(Q\d+)\|(?:P1545\|"([^"]+)")?/)).find(Boolean);
    const dja = s && SJ[s[1]] ? jaEpisode(SJ[s[1]], s[2]) : null, hasJa = b.some(l => l.startsWith("LAST|Lja|"));
    if (have) { if (hasJa && dja && !have.dja) gaps.push(`${have.i}|Dja|"${dja}"`); continue; }
    const at = b.findIndex(l => l.startsWith("LAST|Lja|"));
    kept.push(["CREATE", ...(at >= 0 && dja && !b.some(l => l.startsWith("LAST|Dja|")) ? [...b.slice(0, at + 1), `LAST|Dja|"${dja}"`, ...b.slice(at + 1)] : b)]);
  }
  if (!fs.existsSync(file + ".orig")) fs.copyFileSync(file, file + ".orig");
  fs.writeFileSync(file, [...out, ...kept.flat(), ...gaps].join("\n") + "\n");
  console.log(file.split(/[\\/]/).pop(), "| blocks", blocks.length, "| CREATE kept", kept.length, "| Dja on existing", gaps.length);
}
