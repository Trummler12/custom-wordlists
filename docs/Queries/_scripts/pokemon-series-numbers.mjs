// The Pokémon anime's episodes and seasons carry every count that holds (Trummler, 2026-12-04: as the Pokédex numbers by region):
// P179 the whole anime (Q239937) with the overall number, and P179 their generation series with the number within it. The
// episode build had put the overall number on the Original Series (Q846649, 1997–2002) for all of them: kept there only for the
// Original Series' own episodes and seasons, removed from the rest. Generation by Bulbapedia code (EP, AG, DP, BW, XY, SM, JN, HZ),
// the number within it the code's; seasons by their overall number. Counts an item already has are not added again.
//   node pokemon-series-numbers.mjs
import fs from "node:fs"; import { sparql } from "./wd.mjs";
const ANIME = "Q239937", OS = "Q846649";
const GEN = { EP: OS, AG: "Q3008253", DP: "Q556918", BW: "Q48967002", XY: "Q14880799", SM: "Q12971613", JN: "Q67955198", HZ: "Q115733264" };
// seasons: overall number => [generation, number within it]
const SEASON = n => n <= 5 ? [OS, n] : n <= 9 ? [GEN.AG, n - 5] : n <= 13 ? [GEN.DP, n - 9] : n <= 16 ? [GEN.BW, n - 13] : n <= 19 ? [GEN.XY, n - 16]
  : n <= 22 ? [GEN.SM, n - 19] : n <= 25 ? [GEN.JN, n - 22] : [GEN.HZ, n - 25];
const rows = await sparql(`SELECT ?i ?n ?k (SAMPLE(?c) AS ?code) WHERE { ?i p:P179 ?st . ?st ps:P179 wd:${OS} ; pq:P1545 ?n . ?i wdt:P31 ?k
  OPTIONAL { ?i wdt:P4845 ?c } } GROUP BY ?i ?n ?k`, { fresh: true });
const items = {}; for (const b of rows) { const q = b.i.split("/").pop(); const it = items[q] ||= { n: new Set(), kinds: new Set(), code: b.code };
  it.n.add(b.n); it.kinds.add(b.k.split("/").pop()); }
const Q = Object.keys(items), have = new Set();
for (let k = 0; k < Q.length; k += 200) for (const b of await sparql(`SELECT ?i ?s ?n WHERE { VALUES ?i { ${Q.slice(k, k + 200).map(q => "wd:" + q).join(" ")} }
  ?i p:P179 ?st . ?st ps:P179 ?s . OPTIONAL { ?st pq:P1545 ?n } }`, { fresh: true })) have.add(`${b.i.split("/").pop()}|${b.s.split("/").pop()}|${b.n || ""}`);
const has = (q, s, n) => have.has(`${q}|${s}|${n}`), bare = (q, s) => have.has(`${q}|${s}|`);
const T = new Date().toLocaleDateString("sv-SE"), REF = u => `|S854|"${u}"|S813|+${T}T00:00:00Z/11`;
const L = ["Pokémon anime: every count of the episodes and seasons, overall (Pokémon anime) and within their series; the Original Series' own only for its episodes"];
const odd = []; let ep = 0, se = 0;
for (const q of Q) { const it = items[q], ns = [...it.n];
  if (ns.length !== 1) { odd.push(`${q}: numbers ${ns.join("/")} on ${OS}`); continue; }
  const n = ns[0];
  if (it.kinds.has("Q100269041")) { // a season
    const [g, m] = SEASON(+n), u = `https://bulbapedia.bulbagarden.net/wiki/S${String(n).padStart(2, "0")}`; se++;
    if (!has(q, ANIME, n)) L.push(`${q}|P179|${ANIME}|P1545|"${n}"${REF(u)}`);
    if (g !== OS) { if (!has(q, g, String(m))) { if (bare(q, g)) L.push(`-${q}|P179|${g}`); L.push(`${q}|P179|${g}|P1545|"${m}"${REF(u)}`); } L.push(`-${q}|P179|${OS}`); }
    continue; }
  const m = /^([A-Z]{2})(\d+)$/.exec(it.code || "");
  if (!m || !GEN[m[1]]) { odd.push(`${q}: code ${it.code || "none"} (n ${n})`); continue; }
  const g = GEN[m[1]], within = String(+m[2]), u = `https://bulbapedia.bulbagarden.net/wiki/${it.code}`; ep++;
  if (g === OS && within !== n) { odd.push(`${q}: ${it.code} but number ${n} on ${OS} (left out)`); continue; }
  if (!has(q, ANIME, n)) L.push(`${q}|P179|${ANIME}|P1545|"${n}"${REF(u)}`);
  if (g === OS) continue;
  if (!has(q, g, within)) { if (bare(q, g)) L.push(`-${q}|P179|${g}`); L.push(`${q}|P179|${g}|P1545|"${within}"${REF(u)}`); }
  L.push(`-${q}|P179|${OS}`); }
// specials hang on the Original Series without a number (Mega Evolution Special I, an XY special): the whole anime and the
// generation, both without a number; the generation from the code's prefix ("XY022" is the special's slot on Bulbapedia)
const SPECIAL = { Q142366483: [GEN.XY, "XY022:_Pok%C3%A9mon:_Mega_Evolution_Special_I"] };
for (const [q, [g, page]] of Object.entries(SPECIAL)) { const u = `https://bulbapedia.bulbagarden.net/wiki/${page}`;
  if (Q.includes(q)) continue; // still numbered: the links batch is not in yet
  L.push(`${q}|P179|${ANIME}${REF(u)}`, `${q}|P179|${g}${REF(u)}`, `-${q}|P179|${OS}`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_pokemon-series-numbers.txt`, import.meta.url), L.join("\n") + "\n");
console.log("items", Q.length, "| episodes", ep, "| seasons", se, "| lines", L.length - 1, "\nleft out / to look at:\n" + odd.join("\n"));
