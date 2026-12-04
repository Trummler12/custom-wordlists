// Marvel characters' first issues (the Marvel Database's "First" field, via fandom-game-debuts.mjs marvel => _data/sweeps/
// marvel-missing-works.json): find the issue on Wikidata, or prepare its CREATE from the Grand Comics Database (memory
// "exhaust-each-source": a missing target is a CREATE). Model as Wikidata's issues have it (Amazing Fantasy #15, Q118419196):
// P31 comic book issue, P179 the series, P123 Marvel Comics, P407 English, P495 USA, P577 the on-sale date and the cover date
// (qualifier P1013 cover date), P11308 the GCD issue ID, P6262 the Marvel Database page; label "<GCD series name> #<n>",
// description "<year> comic book issue".
// The way in is the series: "Avengers Vol 1" => the Wikidata series item with that Marvel Database page (P6262) => its GCD series
// ID (P3589) => the GCD series' issue list => the issue numbered so (its regular edition) => on Wikidata by P11308, else a CREATE.
// Series without an item, or without P3589, are listed for a later pass.
// Writes backlog/<date>_<key>-first-issues-create_PRE<n>.txt and <date>_POST<n>_<key>-character-debuts.txt (subjects of new
// issues as GCD:<id> placeholders, resolved by P11308 after the import) plus the debuts on existing issues directly.
// DC the same way, from the DC Database (dc.fandom.com) and DC Comics as publisher.
//   node marvel-issues.mjs <n (the PRE/POST index)> [marvel|dc]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const N = process.argv[2]; if (!/^\d$/.test(N || "")) throw new Error("PRE/POST index?");
const KEY = process.argv[3] || "marvel", PUB = { marvel: { q: "Q173496", name: "Marvel", db: "the Marvel Database" }, dc: { q: "Q2924461", name: "DC", db: "the DC Database" } }[KEY];   // DC Comics: wbsearchentities, 2026-12-03
const ISSUE = "Q140727568", MARVEL = PUB.q, EN = "Q1860", USA = "Q30", GCD = "Q3775045", COVER = "Q5179194";   // from Q118419196 and WDQS, 2026-12-02
const sleep = ms => new Promise(r => setTimeout(r, ms));
// GCD throttles anonymous reads ("429: Request was throttled. Expected available in 188 seconds", 2026-12-03): wait as long as
// it says, and keep every answer on disk (_data/cache/gcd/), so a rerun asks only for what it hasn't got
const CACHE = new URL("../_data/cache/gcd/", import.meta.url); fs.mkdirSync(CACHE, { recursive: true });
const gcd = async u => { const key = u.replace(/^https:\/\/www\.comics\.org\/api\//, "").replace(/\?.*$/, "").replace(/\W+/g, "_"), file = new URL(key + ".json", CACHE);
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, "utf8"));
  for (let a = 0; a < 12; a++) { try { const r = await fetch(u.replace(/\?format=json$/, "") + "?format=json", { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" }, signal: AbortSignal.timeout(60000) });
    if (r.ok) { const j = await r.json(); fs.writeFileSync(file, JSON.stringify(j)); await sleep(2000); return j; }
    if (r.status === 429) { const s = +((await r.text()).match(/available in (\d+) second/) || [])[1] || 60; console.error(`GCD throttled, waiting ${s} s`); await sleep((s + 3) * 1000); continue; }
    if (r.status === 404) return null; } catch { } await sleep(5000 * (a + 1)); } return null; };
const miss = JSON.parse(fs.readFileSync(new URL(`../_data/sweeps/${KEY}-missing-works.json`, import.meta.url), "utf8"));
const rows = miss.map(m => { const x = m.work.match(/^(.+ Vol \d+) (\d+)$/); return x && { ...m, series: x[1], num: x[2] }; }).filter(Boolean);
const series = [...new Set(rows.map(r => r.series))], S = {};
for (let k = 0; k < series.length; k += 80) for (const b of await sparql(`SELECT ?v ?i (SAMPLE(?g) AS ?gcd) WHERE { VALUES ?v { ${series.slice(k, k + 80).map(s => JSON.stringify(KEY + ":" + s.replace(/ /g, "_"))).join(" ")} } ?i wdt:P6262 ?v . OPTIONAL { ?i wdt:P3589 ?g } } GROUP BY ?v ?i`, { fresh: true }))
  S[b.v.slice(KEY.length + 1).replace(/_/g, " ")] = { q: b.i.split("/").pop(), gcd: b.gcd };
const later = [], existing = [], create = [], c = { rows: rows.length };
const gser = {};
for (const r of rows) { const s = S[r.series]; if (!s?.gcd) { later.push(`${r.label}: ${r.work}${s ? " (series " + s.q + " has no GCD ID)" : " (no series item)"}`); continue; }
  const g = gser[s.gcd] ||= await gcd(`https://www.comics.org/api/series/${s.gcd}/`); if (!g) { later.push(`${r.label}: ${r.work} (GCD series ${s.gcd} unreadable)`); continue; }
  // the regular edition of that number: its descriptor is "4" or "4 [Regular Edition]"
  const i = g.issue_descriptors.findIndex(d => d === r.num || d.startsWith(r.num + " [") && /regular|direct/i.test(d)) ;
  const j = i >= 0 ? i : g.issue_descriptors.findIndex(d => d.split(" ")[0] === r.num);
  if (j < 0) { later.push(`${r.label}: ${r.work} (no issue ${r.num} in GCD series ${s.gcd})`); continue; }
  r.gid = g.active_issues[j].match(/issue\/(\d+)/)[1]; r.sq = s.q; r.gname = g.name; }
const gids = [...new Set(rows.filter(r => r.gid).map(r => r.gid))], have = {};
for (let k = 0; k < gids.length; k += 150) for (const b of await sparql(`SELECT ?g ?i WHERE { VALUES ?g { ${gids.slice(k, k + 150).map(g => JSON.stringify(g)).join(" ")} } ?i wdt:P11308 ?g }`, { fresh: true })) have[b.g] = b.i.split("/").pop();
const T = new Date().toLocaleDateString("sv-SE"), made = {};
const C = [`${PUB.name}: the comic book issues its characters first appeared in, from the Grand Comics Database`];
const P = [`${PUB.name}: the comic book issue each character first appeared in, as ${PUB.db} states it`];
const D = [`${PUB.name}: the comic book issue each character first appeared in, as ${PUB.db} states it`];
const url = p => `"https://${KEY}.fandom.com/wiki/${encodeURI(p.replace(/ /g, "_"))}"`, tm = (d, p) => `+${d}T00:00:00Z/${p}`;
for (const r of rows.filter(r => r.gid)) {
  const ref = `|S854|${url(r.page)}|S813|+${T}T00:00:00Z/11`;
  if (have[r.gid]) { D.push(`${r.q}|P4584|${have[r.gid]}${ref}`); existing.push(r.work); continue; }
  if (!made[r.gid]) { const g = await gcd(`https://www.comics.org/api/issue/${r.gid}/`); if (!g) { later.push(`${r.label}: ${r.work} (GCD issue ${r.gid} unreadable)`); continue; }
    const name = r.gname.replace(/\s*\(\d{4} series\)$/, ""), sref = `|S248|${GCD}|S11308|"${r.gid}"`;
    const onSale = /^\d{4}-\d\d-\d\d$/.test(g.on_sale_date || "") ? g.on_sale_date : null, key = (g.key_date || "").match(/^(\d{4})-(\d\d)/);
    const year = (onSale || g.key_date || "").slice(0, 4);
    if (!year) { later.push(`${r.label}: ${r.work} (GCD issue ${r.gid} has no date)`); continue; }
    C.push("CREATE", `LAST|Len|"${name} #${r.num}"`, `LAST|Den|"${year} comic book issue"`, `LAST|P31|${ISSUE}${sref}`, `LAST|P179|${r.sq}${sref}`, `LAST|P123|${MARVEL}${sref}`,
      `LAST|P407|${EN}${sref}`, `LAST|P495|${USA}${sref}`, `LAST|P11308|"${r.gid}"`, `LAST|P6262|"${KEY}:${r.work.replace(/ /g, "_")}"`);
    if (onSale) C.push(`LAST|P577|${tm(onSale, 11)}${sref}`);
    if (key && key[2] !== "00") C.push(`LAST|P577|${tm(`${key[1]}-${key[2]}-00`, 10)}|P1013|${COVER}${sref}`);
    made[r.gid] = true; create.push(r.work); }
  P.push(`${r.q}|P4584|GCD:${r.gid}${ref}`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_${KEY}-first-issues-create_PRE${N}.txt`, import.meta.url), C.join("\n") + "\n");
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_POST${N}_${KEY}-character-debuts.txt`, import.meta.url), P.join("\n") + "\n");
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_${KEY}-character-debuts-existing-issues.txt`, import.meta.url), D.join("\n") + "\n");
fs.writeFileSync(new URL(`../_data/sweeps/${KEY}-issues-later.txt`, import.meta.url), later.join("\n") + "\n");
console.log(JSON.stringify({ ...c, onExisting: D.length - 1, newIssues: create.length, debutsOnNew: P.length - 1, later: later.length }));
