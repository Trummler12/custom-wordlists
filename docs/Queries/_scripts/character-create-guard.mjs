// Drops character CREATEs that would make a fictional character out of a real person: roles in biographical films, docudramas
// and works whose main subject (P921) is a human or an event, and names that a human item linked to the work carries
// ("Wayne Westerberg" in Into the Wild). Their roles keep the name as text: the matching POST lines (…|P453|LD:name~desc)
// get P4633 "name" instead. Writes the kept CREATEs back and a report of the dropped ones.
//   node character-create-guard.mjs <create batch> [<post batch>]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const [cf, pf] = process.argv.slice(2), q = x => x.split("/").pop();
const blocks = fs.readFileSync(cf, "utf8").trim().split(/\r?\n(?=CREATE\r?$)/m), head = blocks[0].startsWith("CREATE") ? null : blocks.shift();
const parse = b => ({ b, en: (b.match(/^LAST\|Len\|"(.*)"$/m) || [])[1], den: (b.match(/^LAST\|Den\|"(.*)"$/m) || [])[1], works: [...b.matchAll(/^LAST\|P1441\|(Q\d+)/gm)].map(m => m[1]) });
const C = blocks.map(parse), works = [...new Set(C.flatMap(c => c.works))];
// works about real people or events: biographical (drama) film, docudrama, documentary by class or genre, or a P921 human
const real = new Set(), humans = {};
for (let k = 0; k < works.length; k += 40) {
  const V = works.slice(k, k + 40).map(w => "wd:" + w).join(" ");
  for (const b of await sparql(`SELECT DISTINCT ?w WHERE { VALUES ?w { ${V} } { ?w wdt:P31|wdt:P136 ?g . VALUES ?g { wd:Q645928 wd:Q104559206 wd:Q622370 wd:Q93204 } }
    UNION { ?w wdt:P921 ?s . ?s wdt:P31 wd:Q5 } }`)) real.add(q(b.w));
  for (const b of await sparql(`SELECT DISTINCT ?w ?l WHERE { VALUES ?w { ${V} } { ?w wdt:P921|wdt:P180 ?h } UNION { ?w p:P161 ?st . ?st pq:P453 ?h } ?h wdt:P31 wd:Q5 ; rdfs:label ?l FILTER(LANG(?l) IN ("en","mul")) }`))
    (humans[q(b.w)] ||= new Set()).add(b.l.toLowerCase());
}
const GENERIC = /\b(man|woman|men|women|boy|girl|guy|lady|officer|cop|policeman|guard|driver|reporter|newscaster|newsreader|anchor|doctor|nurse|soldier|agent|waiter|waitress|clerk|bartender|announcer|pilot|sergeant|kid|child|teen|student|teacher|thug|henchman|goon|security|receptionist|secretary|customer|patient|prisoner|inmate|neighbou?r|passenger|tourist|cashier|manager|host|voice|voices|narrator|singer|dancer|vendor|crowd|villager|citizen|worker|member|fan|mother|father|mom|dad|old|young|additional|various|himself|herself|themselves|uncredited|private|captain|general|colonel|lieutenant|major|detective|judge|lawyer|priest|king|queen|prince|princess|president|minister|ambassador|mayor|sheriff|deputy|marshal|boss|chief|leader|assistant|friend|partner|wife|husband|son|daughter|brother|sister|uncle|aunt|cousin|grandma|grandpa|baby|stranger|survivor|victim|witness|bystander|guest|party|dealer|thief|robber|gunman|assassin|hitman|sniper|stunt|double|engineer|director|technician|chauffeur|maid|nanny|butler|salesman|saleswoman|intern)\b|[#\d]|\s-\s|^(adult|young|old|little|teen|teenage|child|baby|older|younger) /i;
// a fictional character already carries the name (as its label or the label's start: "Fishlegs" => "Fishlegs Ingerman"):
// likely the same character, only not tied to this work yet, so no CREATE; the role waits as text, listed for a hand check
const H = { headers: { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" } }, hit = {};
for (const c of C) { if (!c.en) continue; const j = await (await fetch(`https://www.wikidata.org/w/api.php?action=wbsearchentities&format=json&language=en&type=item&limit=10&search=${encodeURIComponent(c.en)}`, H)).json();
  hit[c.en] = (j.search || []).filter(x => (x.label || "").toLowerCase().startsWith(c.en.toLowerCase())).map(x => x.id); await new Promise(r => setTimeout(r, 150)); }
const ids = [...new Set(Object.values(hit).flat())], fict = {};
for (let k = 0; k < ids.length; k += 50) for (const b of await sparql(`SELECT ?h ?l ?d WHERE { VALUES ?h { ${ids.slice(k, k + 50).map(x => "wd:" + x).join(" ")} } ?h wdt:P31/wdt:P279* wd:Q95074 . OPTIONAL { ?h rdfs:label ?l FILTER(LANG(?l) = "en") } OPTIONAL { ?h schema:description ?d FILTER(LANG(?d) = "en") } }`)) fict[q(b.h)] = `${b.l || ""} (${b.d || ""})`;
// … and only if that character belongs to this work's world: a word of the work's, its series' or franchise's label (or of
// the creators who made the comics etc.) in the hit's label or description; a bare "Alice" from Wonderland is another one
const STOP = new Set(["the", "and", "film", "films", "series", "movie", "part", "chapter", "from", "with", "character", "fictional", "story", "return", "rise", "american"]);
const wordsOf = t => (t || "").toLowerCase().normalize("NFKD").replace(/[^\p{L}\p{N} ]/gu, " ").split(/\s+/).filter(w => w.length >= 4 && !STOP.has(w));
const world = {};
for (let k = 0; k < works.length; k += 40) for (const b of await sparql(`SELECT ?w ?l WHERE { VALUES ?w { ${works.slice(k, k + 40).map(w => "wd:" + w).join(" ")} }
  { ?w rdfs:label ?l } UNION { ?w wdt:P179|wdt:P8345|wdt:P144 ?g . ?g rdfs:label ?l } UNION { ?w wdt:P8345 ?g . ?g wdt:P170|wdt:P127|wdt:P123 ?o . ?o rdfs:label ?l } FILTER(LANG(?l) = "en") }`))
  for (const x of wordsOf(b.l)) (world[q(b.w)] ||= new Set()).add(x);
// a character item made for one adaptation ("… from the 2017 film The Lego Batman Movie", "… in the musical Silence!") is
// another work's version: it counts only where its description names this very work
const own = {}; for (let k = 0; k < works.length; k += 40) for (const b of await sparql(`SELECT ?w ?l WHERE { VALUES ?w { ${works.slice(k, k + 40).map(w => "wd:" + w).join(" ")} } ?w rdfs:label ?l FILTER(LANG(?l) IN ("en","mul")) }`)) (own[q(b.w)] ||= []).push(b.l.toLowerCase());
const otherVersion = (h, ws) => { const d = fict[h].toLowerCase(); return /\b(19|20)\d\d\b|musical|\bfilm\b|remake|video game|tv series|television series/.test(d) && !ws.some(w => (own[w] || []).some(l => d.includes(l))); };
const self = new Set();
if (pf && fs.existsSync(pf)) { const pl = fs.readFileSync(pf, "utf8").split(/\r?\n/).map(l => l.split("|")).filter(c => c[3] === "P453" && (c[4] || "").startsWith("LD:"));
  const acts = [...new Set(pl.map(c => c[2]))], al = {};
  for (let k = 0; k < acts.length; k += 100) for (const b of await sparql(`SELECT ?a ?l WHERE { VALUES ?a { ${acts.slice(k, k + 100).map(a => "wd:" + a).join(" ")} } ?a rdfs:label ?l FILTER(LANG(?l) IN ("en","mul")) }`)) (al[q(b.a)] ||= []).push(b.l.toLowerCase());
  for (const c of pl) { const nm = c[4].slice(3).split("~")[0].toLowerCase(); if ((al[c[2]] || []).includes(nm)) self.add(nm); } }
const keep = [], drop = [];
for (const c of C) { const W = new Set(c.works.flatMap(w => [...(world[w] || [])])); const fh = (hit[c.en] || []).filter(h => fict[h] && wordsOf(fict[h]).some(x => W.has(x)) && !otherVersion(h, c.works)); c.ex = fh;
  const why = c.works.some(w => real.has(w)) ? "work about real people or events" : c.works.some(w => humans[w]?.has((c.en || "").toLowerCase())) ? "a human of the work has this name"
    : self.has((c.en || "").toLowerCase()) ? "the actor plays themself" : GENERIC.test(c.en || "") ? "a function, not a name" : fh.length ? "existing character: " + fh.map(h => `${h} ${fict[h]}`).join("; ") : null;
  (why ? drop : keep).push(why ? { ...c, why } : c); }
fs.writeFileSync(cf, [head, ...keep.map(c => c.b)].filter(Boolean).join("\n") + "\n");
// one character of the work's world carries the name: it is that character, only not tied to this work yet
const same = drop.filter(c => c.ex?.length === 1), links = ["Film characters: the films they appear in"];
for (const c of same) for (const w of c.works) links.push(`${c.ex[0]}|P1441|${w}|S248|${w}`);
if (same.length) fs.writeFileSync(cf.replace(/-create_PRE\d+\.txt$/, "-links.txt"), links.join("\n") + "\n");
if (pf && fs.existsSync(pf)) { const gone = new Set(drop.map(c => `LD:${c.en}~${c.den}`)), to = Object.fromEntries(drop.filter(c => c.ex?.length === 1).map(c => [`LD:${c.en}~${c.den}`, c.ex[0]])), L = fs.readFileSync(pf, "utf8").trim().split(/\r?\n/);
  // a dropped character's role keeps its name as text
  fs.writeFileSync(pf, L.map(l => { const g = [...gone].find(g => l.includes(`|P453|${g}`)); return !g ? l : to[g] ? l.replace(`|P453|${g}`, `|P453|${to[g]}`) : l.replace(`|P453|${g}`, `|P4633|"${g.slice(3).split("~")[0]}"`); }).join("\n") + "\n"); }
fs.writeFileSync(cf.replace(/\.txt$/, ".dropped.md"), ["| name | work | why |", "| --- | --- | --- |", ...drop.map(c => `| ${c.en} | ${c.works.join(", ")} | ${c.why} |`)].join("\n") + "\n");
console.log(`CREATEs ${C.length} | kept ${keep.length} | dropped ${drop.length} (real people ${drop.filter(c => /^(work|a human)/.test(c.why)).length}, functions ${drop.filter(c => c.why.startsWith("a function")).length}, existing characters ${drop.filter(c => c.why.startsWith("existing")).length})`);
