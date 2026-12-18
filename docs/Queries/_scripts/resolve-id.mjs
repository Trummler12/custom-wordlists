// Replaces placeholders for items a CREATE batch made, by an identifier they carry: ID:<property>:<value> (ID:P6262:pokemon:
// DP002:_Two_Degrees_of_Separation!) and GCD:<issue id> (= ID:P11308:<id>). A value held by no item or by several stays, and its
// lines go to <batch>.unresolved.txt. Resolves in place; the batch is in backlog/ (release after its own checks).
//   node resolve-id.mjs <batch>
import fs from "node:fs"; import { sparql } from "./wd.mjs";
const f = process.argv[2], L = fs.readFileSync(f, "utf8").split(/\r?\n/);
// DESC:<text>: the item whose en description is that text (a CREATE's unique description, "season 11 of the Pokémon anime")
// LD:<label>~<description>: the item with that en label and en description (a pair Wikidata keeps unique), for CREATEs
// whose descriptions repeat ("character in the 1999 film The Matrix" for Apoc and Switch)
const tok = l => [...l.matchAll(/ID:(P\d+):([^|]+)|GCD:(\d+)|LD:([^|~]+~[^|]+)|DESC:([^|]+)/g)].map(m => m[3] ? ["P11308", m[3], m[0]] : m[4] ? ["LD", m[4], m[0]] : m[5] ? ["DESC", m[5], m[0]] : [m[1], m[2], m[0]]);
const want = {}; for (const l of L) for (const [p, v] of tok(l)) (want[p] ||= new Set()).add(v);
const Q = {}, n = {};
for (const [p, vs] of Object.entries(want)) { const a = [...vs];
  for (let k = 0; k < a.length; k += 80) for (const b of await sparql(p === "LD" ? `SELECT ?v ?i WHERE { VALUES (?l ?d ?v) { ${a.slice(k, k + 80).map(v => { const [l, d] = v.split("~"); return `(${JSON.stringify(l)}@en ${JSON.stringify(d)}@en ${JSON.stringify(v)})`; }).join(" ")} } ?i rdfs:label ?l ; schema:description ?d }`
      : p === "DESC" ? `SELECT ?v ?i WHERE { VALUES ?d { ${a.slice(k, k + 80).map(v => JSON.stringify(v) + "@en").join(" ")} } ?i schema:description ?d BIND(STR(?d) AS ?v) }`
      : `SELECT ?v ?i WHERE { VALUES ?v { ${a.slice(k, k + 80).map(v => JSON.stringify(v)).join(" ")} } ?i wdt:${p} ?v }`, { fresh: true })) {
    const key = p + "|" + b.v; n[key] = (n[key] || 0) + 1; Q[key] = b.i.split("/").pop(); } }
// items made in the last hours are missing from the query service while it lags (Sesame Street's seasons, 2026-12-08): the
// search index (haswbstatement) catches up sooner
const UA = { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" };
for (const [p, vs] of Object.entries(want)) if (p !== "DESC" && p !== "LD") for (const v of vs) { const key = p + "|" + v; if (n[key]) continue;
  const j = await (await fetch(`https://www.wikidata.org/w/api.php?action=query&list=search&srlimit=5&format=json&srsearch=${encodeURIComponent(`haswbstatement:"${p}=${v}"`)}`, { headers: UA })).json();
  const hits = (j.query?.search || []).map(s => s.title); if (hits.length) { n[key] = hits.length; Q[key] = hits[0]; } await new Promise(r => setTimeout(r, 200)); }
const ok = [], bad = [];
for (const l of L) { const t = tok(l); if (t.some(([p, v]) => n[p + "|" + v] !== 1)) { bad.push(l); continue; }
  let x = l; for (const [p, v, raw] of t) x = x.split(raw).join(Q[p + "|" + v]); ok.push(x); }
// a held-back LAST line would leave its CREATE without it (or fasten it to the block before): then the batch stays as it is
if (bad.some(l => /^LAST\|/.test(l))) { console.log(`not written: ${bad.filter(l => /^LAST\|/.test(l)).length} LAST lines unresolved, e.g. ${bad.find(l => /^LAST\|/.test(l)).slice(0, 120)}`); process.exit(0); }
fs.writeFileSync(f, ok.join("\n")); if (bad.length) fs.writeFileSync(f.replace(/\.txt$/, ".unresolved.txt"), bad.join("\n") + "\n");
const all = Object.entries(want).flatMap(([p, vs]) => [...vs].map(v => p + "|" + v));
console.log("values", all.length, "| resolved", all.filter(k => n[k] === 1).length, "| none", all.filter(k => !n[k]).length, "| several", all.filter(k => n[k] > 1).length, "| lines held back", bad.length);
