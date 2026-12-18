// The animated works of a franchise as the Media Arts Database (MADB) records them: TV series, TV specials, films and video
// packages (OVAs, but also the home video of a TV series) whose name contains one of the keywords. Each is checked against
// Wikidata by its MADB ID (P7886), so the list shows what has no item yet.
//   node madb-anime-works.mjs <out.json> "<keyword>[|<keyword>…]" [more franchises…]
// A keyword is the Japanese title as MADB writes it (HUNTER×HUNTER, 鋼の錬金術師); a franchise's keywords are joined by "|".
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const MADB = "https://mediaarts-db.artmuseums.go.jp/";
// MADB answers 429 after some thirty queries in a row: a minute's pause per refusal, and every franchise cached in <out>.madb.json
const madb = async q => { for (let i = 0; i < 6; i++) { try {
  const r = await fetch(MADB + "sparql", { method: "POST", headers: { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)", Accept: "application/sparql-results+json",
    "Content-Type": "application/x-www-form-urlencoded" }, body: "query=" + encodeURIComponent(q) });
  if (r.ok) return (await r.json()).results.bindings; console.error("MADB", r.status, (await r.text()).slice(0, 300)); } catch (e) { console.error("MADB", e.message); } await new Promise(r => setTimeout(r, 60000 * (i + 1))); } throw new Error("MADB unreachable"); };
const KIND = { AnimationTVRegularSeries: "TV series", AnimationTVSpecialSeries: "TV special", AnimationMovieSeries: "film", AnimationVideoPackageSeries: "video" };
const [out, ...groups] = process.argv.slice(2), all = {}, CACHE = out.replace(/\.json$/, "") + ".madb.json";
const cache = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE, "utf8")) : {};
for (const g of groups) {
  const keys = g.split("|"); if (cache[g]) { all[keys[0]] = cache[g]; continue; }
  const rows = await madb(`PREFIX schema: <https://schema.org/> SELECT ?s ?name ?type (SAMPLE(?d) AS ?date) (SAMPLE(?up) AS ?part) WHERE {
    VALUES ?type { ${Object.keys(KIND).map(k => `<${MADB}data/class#${k}>`).join(" ")} } ?s a ?type ; schema:name ?name .
    FILTER(${keys.map(k => `CONTAINS(LCASE(STR(?name)), LCASE(${JSON.stringify(k)}))`).join(" || ")})
    OPTIONAL { ?s schema:datePublished|schema:startDate ?d } OPTIONAL { ?s schema:isPartOf ?up } }
    GROUP BY ?s ?name ?type`);
  const seen = new Map(); for (const b of rows) { const id = b.s.value.split("/").pop(); if (/^[゠-ヿ\s・ー]+$/.test(b.name.value) && rows.some(x => x.s.value === b.s.value && x.name.value !== b.name.value)) continue;
    seen.set(id, { id, name: b.name.value, kind: KIND[b.type.value.split("#")[1]], date: b.date?.value || "", kana: b.kana?.value || "" }); }
  all[keys[0]] = [...seen.values()].sort((a, b) => a.date.localeCompare(b.date) || a.kind.localeCompare(b.kind));
  cache[g] = all[keys[0]]; fs.writeFileSync(CACHE, JSON.stringify(cache)); await new Promise(r => setTimeout(r, 5000));
}
const ids = Object.values(all).flat().map(w => w.id), have = {};
for (let k = 0; k < ids.length; k += 100) for (const b of await sparql(`SELECT ?v ?i WHERE { VALUES ?v { ${ids.slice(k, k + 100).map(x => `"${x}"`).join(" ")} } ?i wdt:P7886 ?v }`, { fresh: true })) have[b.v] = b.i.split("/").pop();
// most anime items carry no MADB ID: the Japanese label or alias, as MADB writes it or normalized (NFKC, no spaces)
const forms = n => [...new Set([n, n.normalize("NFKC"), n.normalize("NFKC").replace(/\s+/g, "")])], byName = {};
const names = [...new Set(Object.values(all).flat().filter(w => !have[w.id]).flatMap(w => forms(w.name)))];
for (let k = 0; k < names.length; k += 12) for (const b of await sparql(`SELECT ?v ?i WHERE { VALUES ?v { ${names.slice(k, k + 12).map(x => JSON.stringify(x) + "@ja").join(" ")} } ?i rdfs:label|skos:altLabel ?v }`)) (byName[b.v] ||= new Set()).add(b.i.split("/").pop());
for (const [k, ws] of Object.entries(all)) { for (const w of ws) { w.item = have[w.id] || ""; if (!w.item) w.byName = [...new Set(forms(w.name).flatMap(x => [...(byName[x] || [])]))].join(" "); }
  const c = {}; for (const w of ws) c[w.kind] = (c[w.kind] || 0) + 1;
  console.log(`${k}: ${ws.length} (${Object.entries(c).map(([a, n]) => `${a} ${n}`).join(", ")}), on Wikidata by MADB ID ${ws.filter(w => w.item).length}, by name ${ws.filter(w => w.byName).length}`); }
fs.writeFileSync(out, JSON.stringify(all, null, 1));
