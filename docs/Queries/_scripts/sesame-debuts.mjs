// Sesame Street characters' first appearance from the Muppet Wiki's "Sesame Street character debuts" list ("* [[Big Bird]] —
// Episode 0001."): the episode, sourced to the episode itself. Only a bullet whose debut is one plain episode: one that names
// pilots, test shows or an earlier appearance elsewhere ("Kermit … first appeared on Afternoon in 1955") is left, the show's
// first episode is then not the character's debut. The episodes are sesame-episodes.mjs' CREATEs: ID:P6262 placeholders, so this
// is a POST of that run (resolve-id.mjs). The characters: the item carrying the wiki's ID, else the one with the page's
// title as en label that is tied to the show (P1441 / P8345 / P179 Sesame Street).
//   node sesame-debuts.mjs <n (the POST index of the episodes run)>
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const N = process.argv[2]; if (!/^\d$/.test(N || "")) throw new Error("POST index?");
const HOST = "muppet.fandom.com", PAGE = "Sesame Street character debuts", SERIES = "Q155629", H = { "User-Agent": "wordlists-analysis/1.0 (research script)" };
const w = (await (await fetch(`https://${HOST}/api.php?format=json&action=parse&prop=wikitext&page=${encodeURIComponent(PAGE)}`, { headers: H })).json()).parse.wikitext["*"];
// the episodes' pages (titled ones behind their "Episode 4552" redirect), from sesame-episodes.mjs' cache
// the page cache stays out of the zip between devices (zip-untracked.ps1): sesame-episodes.mjs rebuilds it
const CACHE = new URL("../_data/sesame-episodes.json", import.meta.url);
if (!fs.existsSync(CACHE)) { console.error("no _data/sesame-episodes.json: run sesame-episodes.mjs first, it refetches the pages"); process.exit(1); }
const P = JSON.parse(fs.readFileSync(CACHE, "utf8"));
const epPage = n => { if (n === "4057") return "The Street We Live On";   // (its redirect is not in the episode category)
  const t = "Episode " + n, x = P[t]; if (x === undefined) return null; const to = (x.match(/^\s*#REDIRECT\s*\[\[([^\]|#]+)/i) || [])[1]; return (to || t).trim(); };
const EARLIER = /pilot|test show|first appeared|commercial|unaired|before|earlier|prior|pitch|special|film|movie|book|record|album/i;
const deb = [], notes = {}, note = (k, v) => (notes[k] ||= []).push(v);
for (const line of w.split("\n").filter(l => /^\*/.test(l))) { const [who, rest] = line.slice(1).split(/\s+[—–-]{1,2}\s+/, 2); if (!rest) { note("no dash", line.slice(0, 50)); continue; }
  const chars = [...who.matchAll(/\[\[([^\]|#]+)/g)].map(m => m[1].trim()); const ep = rest.match(/^\s*(?:\[\[)?Episode (\d{4})(?:\|[^\]]*)?(?:\]\])?\.?\s*(.*)$/);
  if (!ep) { note("not one episode first", `${chars.join(", ")}: ${rest.slice(0, 50)}`); continue; }
  if (EARLIER.test(ep[2])) { note("an earlier or other appearance named", `${chars.join(", ")}: ${ep[2].slice(0, 60)}`); continue; }
  const page = epPage(ep[1]); if (!page) { note("episode without a page", ep[1]); continue; }
  // the list runs by airing: a character's later bullet ("Twiddlebugs (family)" after "(Anything Muppets)") is not its debut
  for (const c of chars) if (!deb.some(d => d.c === c)) deb.push({ c, n: ep[1], page }); else note("a later bullet", c); }
// the characters' items
const names = [...new Set(deb.map(d => d.c))], Q = {};
for (let k = 0; k < names.length; k += 60) { const part = names.slice(k, k + 60);
  for (const b of await sparql(`SELECT ?v ?i WHERE { VALUES ?v { ${part.map(x => JSON.stringify("muppet:" + x.replace(/ /g, "_"))).join(" ")} } ?i wdt:P6262 ?v }`, { fresh: true }))
    (Q[b.v.slice(7).replace(/_/g, " ")] ||= new Set()).add(b.i.split("/").pop());
  for (const b of await sparql(`SELECT ?l ?i WHERE { VALUES ?l { ${part.filter(x => !Q[x]).map(x => JSON.stringify(x) + "@en").join(" ")} } ?i rdfs:label ?l ; wdt:P1441|wdt:P8345|wdt:P179 wd:${SERIES} }`, { fresh: true }))
    (Q[b.l] ||= new Set()).add(b.i.split("/").pop()); }
// characters that already have a first appearance
const has = new Set((await sparql(`SELECT ?i WHERE { VALUES ?i { ${[...new Set(Object.values(Q).flatMap(s => [...s]))].map(q => "wd:" + q).join(" ")} } ?i wdt:P4584 [] }`, { fresh: true })).map(b => b.i.split("/").pop()));
const T = new Date().toLocaleDateString("sv-SE"), L = ["Sesame Street: the episode each character first appeared in, as the Muppet Wiki's list of character debuts names it, sourced to the episode"], out = [];
for (const d of deb) { const qs = Q[d.c]; if (!qs) { note("no item", d.c); continue; } if (qs.size > 1) { note("several items", d.c); continue; }
  const q = [...qs][0]; if (has.has(q)) { note("has a first appearance", d.c); continue; }
  const e = `ID:P6262:muppet:${d.page.replace(/ /g, "_")}`; L.push(`${q}|P4584|${e}|S248|${e}`); out.push(`${d.c} => ${d.page}`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_POST${N}_sesame-character-debuts.txt`, import.meta.url), L.join("\n") + "\n");
console.log("debuts", deb.length, "| P4584", out.length); for (const o of out) console.log("  + " + o);
for (const [k, v] of Object.entries(notes)) console.log(`  ${k} ${v.length}: ${v.slice(0, 14).join("; ")}`);
