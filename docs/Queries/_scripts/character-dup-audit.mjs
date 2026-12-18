// Characters a CREATE batch made, against the characters that were there before: the batch searched only for the full credit
// ("Lt. Tom 'Iceman' Kazansky"), so an item named "Iceman" or "Tom Kazansky" went unseen (Top Gun, 2026-12-18). Candidates are
// fictional characters (a) played by the same actor (P175, or P453 on another work's cast statement) that share a name word,
// (b) found by the name without ranks and nickname, by the nickname, by the name's last word + the film, all tied to the film's world.
//   node character-dup-audit.mjs <resolved roles batch: work|P161|actor|P453|character|…> … --out <report.md>
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const args = process.argv.slice(2), out = args[args.indexOf("--out") + 1], files = args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--out");
const rows = []; for (const f of files) for (const l of fs.readFileSync(f, "utf8").split(/\r?\n/)) { const c = l.split("|"); if (/^Q\d+$/.test(c[0]) && c[3] === "P453" && /^Q\d+$/.test(c[4])) rows.push({ w: c[0], a: c[2], c: c[4] }); }
const V = a => a.map(x => "wd:" + x).join(" "), chunk = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, k) => a.slice(k * n, k * n + n));
const uniq = a => [...new Set(a)], chars = uniq(rows.map(r => r.c)), works = uniq(rows.map(r => r.w)), acts = uniq(rows.map(r => r.a));
const lab = {}, made = {}; for (const p of chunk(chars, 150)) for (const b of await sparql(`SELECT ?c ?l ?d WHERE { VALUES ?c { ${V(p)} } ?c rdfs:label ?l FILTER(LANG(?l) = "en") OPTIONAL { ?c schema:description ?d FILTER(LANG(?d) = "en") } }`, { fresh: true })) { lab[b.c] = b.l; made[b.c] = b.d; }
const num = q => +q.slice(1), NEW = 142680000;   // yesterday's items start above; older characters are the candidates
const RANK = /^(lt|ltjg|cmdr|capt|captain|col|colonel|gen|general|sgt|sergeant|maj|major|cpl|pvt|private|adm|admiral|dr|doctor|prof|professor|mr|mrs|ms|miss|sir|lord|lady|king|queen|prince|princess|father|sister|brother|uncle|aunt|aunty|detective|det|inspector|officer|agent|special|senator|president|judge|rev|reverend|lieutenant|commander|chief|councillor|commissioner|the|jr|sr)\.?$/i;
const STOP = new Set(["film", "character", "fictional", "from", "with", "that", "this", "part", "story", "movie"]);
const words = t => (t || "").normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter(x => x && !RANK.test(x));
const core = n => n.replace(/["'“‘][^"'”’]+["'”’]/g, " ").split(/\s+/).filter(x => x && !RANK.test(x)).join(" "), nick = n => (n.match(/(?:^|\s)["'“‘]([^"'”’]+)["'”’](?=\s|$)/) || [])[1];
const cand = {}, add = (c, q, why) => { if (q !== c && num(q) < NEW) ((cand[c] ||= {})[q] ||= new Set()).add(why); };
// (a) the actor's other characters
const byAct = {}; for (const p of chunk(acts, 60)) for (const b of await sparql(`SELECT DISTINCT ?a ?x ?l WHERE { VALUES ?a { ${V(p)} } { ?x wdt:P175 ?a } UNION { ?s ps:P161|ps:P725 ?a ; pq:P453 ?x } ?x rdfs:label|skos:altLabel ?l FILTER(LANG(?l) IN ("en","mul")) FILTER NOT EXISTS { ?x wdt:P31 wd:Q5 } }`)) ((byAct[b.a] ||= {})[b.x] ||= new Set()), words(b.l).forEach(x => byAct[b.a][b.x].add(x));
for (const r of rows) { const N = words(lab[r.c]); for (const [x, ws] of Object.entries(byAct[r.a] || {})) if (N.some(n => n.length > 1 && ws.has(n))) add(r.c, x, "same actor"); }
// (b) by name, within the film's world
const world = {}; for (const p of chunk(works, 60)) for (const b of await sparql(`SELECT ?w ?l WHERE { VALUES ?w { ${V(p)} } { ?w rdfs:label ?l } UNION { ?w wdt:P179|wdt:P8345|wdt:P144 ?g . ?g rdfs:label ?l } FILTER(LANG(?l) IN ("en","mul")) }`)) (world[b.w] ||= new Set()), words(b.l).filter(x => x.length >= 4 && !STOP.has(x)).forEach(x => world[b.w].add(x));
const hits = {}, seen = {}; let failed = 0;
const search = async s => { if (seen[s]) return seen[s]; for (let a = 0; a < 4; a++) { try { const j = await (await fetch(`https://www.wikidata.org/w/api.php?action=wbsearchentities&format=json&language=en&uselang=en&type=item&limit=20&search=${encodeURIComponent(s)}`)).json(); await new Promise(r => setTimeout(r, 120)); if (j.search) return seen[s] = j.search; } catch {} await new Promise(r => setTimeout(r, 3000 * (a + 1))); } failed++; return seen[s] = []; };
for (const c of chars) { const n = lab[c]; if (!n) continue; const W = new Set(rows.filter(r => r.c === c).flatMap(r => [...(world[r.w] || [])]));
  for (const s of uniq([core(n), nick(n)].filter(s => s && s.length > 1))) for (const h of await search(s)) if (words(h.description).some(x => W.has(x))) (hits[h.id] ||= []).push(c); }
const ids = uniq(Object.keys(hits)), fict = new Set(); for (const p of chunk(ids, 80)) for (const b of await sparql(`SELECT DISTINCT ?h WHERE { VALUES ?h { ${V(p)} } ?h wdt:P31/wdt:P279* wd:Q95074 }`)) fict.add(b.h);
for (const h of ids) if (fict.has(h)) for (const c of hits[h]) add(c, h, "name, same world");
const cl = {}; for (const p of chunk(uniq(Object.values(cand).flatMap(Object.keys)), 150)) for (const b of await sparql(`SELECT ?c ?l ?d (GROUP_CONCAT(DISTINCT ?w; separator=" ") AS ?ws) WHERE { VALUES ?c { ${V(p)} } OPTIONAL { ?c rdfs:label ?l FILTER(LANG(?l) = "en") } OPTIONAL { ?c schema:description ?d FILTER(LANG(?d) = "en") } OPTIONAL { ?c wdt:P1441 ?w } } GROUP BY ?c ?l ?d`)) cl[b.c] = b;
const md = ["| new | name | description | older | name | description | why |", "| --- | --- | --- | --- | --- | --- | --- |"];
for (const [c, x] of Object.entries(cand)) for (const [q, why] of Object.entries(x)) md.push(`| ${c} | ${lab[c]} | ${made[c]} | ${q} | ${cl[q]?.l || ""} | ${cl[q]?.d || ""} | ${[...why].join(", ")} |`);
fs.writeFileSync(out, md.join("\n") + "\n"); console.log(`characters ${chars.length} | with an older candidate ${Object.keys(cand).length} | pairs ${md.length - 2} | searches failed ${failed}`);
