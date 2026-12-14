// Characters of a television franchise that its fan wiki has and Wikidata lacks (step 4 of the build order; Trummler,
// 2026-12-08: a CREATE carries all the sources give). From each character page's box: the first appearance (an episode or
// film with an item: by its Fandom ID, else by en label among the series' episodes and the franchise's films), sex or gender
// (P21), the voice actor (P725; live action: P175, `actorProp`; where the actor's item is unique by en label among humans who act), human or not (P31).
// Sourced to the work itself and the character's page. Skipped: an item with the wiki's ID, a character item of the franchise
// with the name as label or alias or one close to it, two pages with one name, unnamed pages, groups.
//   node fandom-tv-create.mjs <key> [--dry]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const CFG = {
  // Futurama Wiki: "appearance" = the first one, "voiced by", "gender" ({{Female}}), "species" ([[Human]], [[Robot]])
  futurama: { name: "Futurama", host: "futurama.fandom.com", prefix: "futurama", series: ["Q73622"], franchise: "Q60321246", cat: "Category:Characters",
    f: { first: "appearance", voice: "voiced by", gender: "gender", species: "species" },
    desc: { en: "fictional character from Futurama", de: "fiktive Figur aus Futurama", fr: "personnage de fiction de Futurama", es: "personaje ficticio de Futurama",
      it: "personaggio immaginario di Futurama", pt: "personagem fictícia de Futurama", nl: "personage uit Futurama" } },
  // (2026-12-08) CSI Wiki: "firstappearance", "actor" (live action: P175), "gender" (plain); every character a person
  csi: { name: "CSI", host: "csi.fandom.com", prefix: "csi", series: ["Q117396", "Q189411", "Q192259", "Q16919551", "Q106910380"], franchise: "Q264198",
    cat: ["Category:CSI: Las Vegas Characters", "Category:CSI: Miami Characters", "Category:CSI: New York Characters", "Category:CSI: Cyber Characters", "Category:CSI: Vegas Characters", "Category:Characters"],
    f: { first: "firstappearance", voice: "actor", gender: "gender", species: "-" }, actorProp: "P175", allHuman: true,
    desc: { en: "fictional character from the CSI franchise", de: "fiktive Figur aus der CSI-Franchise", fr: "personnage de fiction de la franchise CSI", es: "personaje ficticio de la franquicia CSI",
      it: "personaggio immaginario del franchise CSI", pt: "personagem fictícia da franquia CSI", nl: "personage uit de CSI-franchise" } },
}[process.argv[2]];
if (!CFG) throw new Error("key?");
const KEY = process.argv[2], PFX = CFG.prefix + ":", dry = process.argv.includes("--dry"), T = new Date().toLocaleDateString("sv-SE");
const sleep = ms => new Promise(r => setTimeout(r, ms)), UA = { "User-Agent": "wordlists-analysis/1.0 (research script)" };
const api = async q => { for (let i = 0; ; i++) { try { return await (await fetch(`https://${CFG.host}/api.php?format=json&${q}`, { headers: UA })).json(); } catch (e) { if (i > 3) throw e; await sleep(3000); } } };
const titles = [];   // `cat`: one category or several (CSI: one per series)
for (const cat of [CFG.cat].flat()) { let cont = "";
  do { const j = await api(`action=query&list=categorymembers&cmtitle=${encodeURIComponent(cat)}&cmlimit=500&cmnamespace=0${cont}`);
    for (const m of j.query.categorymembers) if (!titles.includes(m.title)) titles.push(m.title); cont = j.continue ? "&" + new URLSearchParams(j.continue).toString() : ""; } while (cont); }
const W = {};
for (let k = 0; k < titles.length; k += 50) { const j = await api(`action=query&prop=revisions&rvprop=content&rvsection=0&titles=${encodeURIComponent(titles.slice(k, k + 50).join("|"))}`);
  for (const p of Object.values(j.query.pages)) W[p.title] = p.revisions?.[0]?.["*"] || ""; await sleep(300); }
const field = (w, f) => (w.match(new RegExp(`^\\s*\\|\\s*(?:${f})\\s*=[ \\t]*(.*)$`, "im")) || [])[1]?.trim() || "";
const link = v => (v.match(/\[\[([^\]|#]+)/) || [])[1]?.trim();
const notes = {}, note = (k, v) => (notes[k] ||= []).push(v);
const GROUP = /(\b(Family|Brothers|Sisters|Twins|Gang|Crew|Members|People|Citizens|Monsters|Aliens|Students|Soldiers|Guards|Women|Stack)|(Super|Fire|Police|Hench|Line|Sales|Business)men|ists|[Bb]ots|Robots)$/;
const cand = [];
for (const t of titles) { const w = W[t]; if (!w || /\//.test(t)) continue;
  const name = t.replace(/\s*\([^)]*\)$/, "").trim();
  if (GROUP.test(name)) { note("a group", t); continue; }
  // QuickStatements takes no quotes inside a string (Jackie "Jr."): by hand, if at all
  if (/"/.test(name)) { note("quotes in the name", t); continue; }
  // a real person's head in a jar ("Jay Leno's Head"): a cameo of the person, no character of its own
  if (/'s? Head$/.test(name)) { note("a cameo (head)", t); continue; }
  if (/^(Unnamed|Unknown)\b|^.+'s (father|mother|wife|husband|son|daughter|brother|sister)$/i.test(name) && false) continue;
  if (/^(Unnamed|Unknown)\b/i.test(name)) { note("no name", t); continue; }
  const fv = field(w, CFG.f.first), ep = link(fv);
  if (!ep) { note(fv ? "first appearance without a link" : "no first appearance", t); continue; }
  const g = field(w, CFG.f.gender), sp = field(w, CFG.f.species);
  cand.push({ page: t, name, ep, voice: link(field(w, CFG.f.voice)) || null,
    sex: /\{\{\s*Female|\bfemale\b/i.test(g) ? "Q6581072" : /\{\{\s*Male|\bmale\b/i.test(g) ? "Q6581097" : null,
    human: /^\[\[Human\]\]$/i.test(sp.trim()) }); }
// works: the series' episodes and the franchise's films, by Fandom ID or en label (folded)
const fold = s => (s || "").normalize("NFKD").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
const WK = await sparql(`SELECT ?e ?l ?v ?s WHERE { { VALUES ?s { ${CFG.series.map(q => "wd:" + q).join(" ")} } ?e wdt:P179 ?s } UNION { ?e wdt:P8345 wd:${CFG.franchise} ; wdt:P31/wdt:P279* wd:Q11424 }
  OPTIONAL { ?e rdfs:label|skos:altLabel ?l FILTER(LANG(?l) = "en") } OPTIONAL { ?e wdt:P6262 ?v FILTER(STRSTARTS(?v, "${PFX}")) } }`, { fresh: true });
// SER: the episode's series, for P1441 (CSI's spin-offs); a film is a work of its own
const byId = {}, byL = {}, SER = {}; for (const b of WK) { const q = b.e.split("/").pop(); if (b.v) byId[b.v] = q; if (b.l) (byL[fold(b.l)] ||= new Set()).add(q); SER[q] = b.s ? b.s.split("/").pop() : q; }
// the episode pages by redirect ("I, Roommate" may be a redirect to the page the wiki keeps)
const eps = [...new Set(cand.map(c => c.ep))], RED = {};
for (let k = 0; k < eps.length; k += 50) { const j = await api(`action=query&redirects=1&titles=${encodeURIComponent(eps.slice(k, k + 50).join("|"))}`);
  const red = Object.fromEntries([...(j.query?.normalized || []), ...(j.query?.redirects || [])].map(r => [r.from, r.to]));
  for (const t of eps.slice(k, k + 50)) { let x = t; for (let i = 0; red[x] && i < 4; i++) x = red[x]; RED[t] = x; } await sleep(300); }
const work = ep => { const p = RED[ep] || ep; const id = byId[PFX + p.replace(/ /g, "_")]; if (id) return id;
  const s = byL[fold(p.replace(/\s*\((episode|film)\)$/i, ""))]; return s && s.size === 1 ? [...s][0] : null; };
// what Wikidata has: the wiki's IDs; the franchise's character items by label or alias, and close names
const ids = new Set((await sparql(`SELECT ?v WHERE { ?i wdt:P6262 ?v FILTER(STRSTARTS(?v, "${PFX}")) }`, { fresh: true })).map(b => { try { return decodeURIComponent(b.v.slice(PFX.length)).replace(/_/g, " "); } catch { return b.v.slice(PFX.length).replace(/_/g, " "); } }));
const tied = await sparql(`SELECT ?i ?l WHERE { { VALUES ?s { ${CFG.series.map(q => "wd:" + q).join(" ")} } ?i wdt:P1441 ?s } UNION { ?i wdt:P8345 wd:${CFG.franchise} } UNION { ?i wdt:P1441 ?e . ?e wdt:P179 ?s2 VALUES ?s2 { ${CFG.series.map(q => "wd:" + q).join(" ")} } }
  ?i wdt:P31/wdt:P279* wd:Q95074 ; rdfs:label|skos:altLabel ?l FILTER(LANG(?l) IN ("en", "mul")) }`, { fresh: true });
const descHit = new Set((await (async () => { const out = [], ns = [...new Set(cand.map(c => c.name))];
  for (let k = 0; k < ns.length; k += 80) out.push(...await sparql(`SELECT ?n WHERE { VALUES ?n { ${ns.slice(k, k + 80).map(n => JSON.stringify(n) + "@en").join(" ")} } ?i rdfs:label|skos:altLabel ?n ; schema:description ?d FILTER(LANG(?d) = "en" && CONTAINS(LCASE(?d), "${CFG.name.toLowerCase()}")) }`, { fresh: true }));
  return out; })()).map(b => b.n));
// cameos: a name of two words or more that is a real person's ("Elvis Presley", "Ad-Rock") or another franchise's character
// ("King Kong", "Ms. Pac-Man"); a single name ("Albert", "Wendy") is too common to tell
const cameo = new Set(); { const ns = [...new Set(cand.map(c => c.name))].filter(n => /[ -]/.test(n));
  // the common character classes by name (a P279* walk timed out)
  for (let k = 0; k < ns.length; k += 40) for (const b of await sparql(`SELECT DISTINCT ?n WHERE { VALUES ?n { ${ns.slice(k, k + 40).map(n => JSON.stringify(n) + "@en").join(" ")} } ?i rdfs:label ?n ; wdt:P31 ?c .
      FILTER(?c IN (wd:Q5, wd:Q95074, wd:Q15632617, wd:Q15773347, wd:Q15773317, wd:Q1114461, wd:Q4271324, wd:Q3658341)) }`, { fresh: true })) cameo.add(b.n); }
const lev = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return d[a.length][b.length]; };
// voice actors: humans who act, unique by en label
const vs = [...new Set(cand.map(c => c.voice).filter(Boolean))], VQ = {};
for (let k = 0; k < vs.length; k += 80) for (const b of await sparql(`SELECT ?n (GROUP_CONCAT(DISTINCT STRAFTER(STR(?h), "entity/")) AS ?qs) WHERE { VALUES ?n { ${vs.slice(k, k + 80).map(a => JSON.stringify(a) + "@en").join(" ")} }
    ?h rdfs:label ?n ; wdt:P31 wd:Q5 ; wdt:P106/wdt:P279* wd:Q33999 } GROUP BY ?n`, { fresh: true })) { const qs = b.qs.split(" "); if (qs.length === 1) VQ[b.n] = qs[0]; }
const count = {}; for (const c of cand) count[c.name] = (count[c.name] || 0) + 1;
const url = p => `https://${CFG.host}/wiki/` + encodeURI(p.replace(/ /g, "_"));
const L = [`${CFG.name}: characters the franchise's fan wiki has and Wikidata lacked, with the episode they first appear in, sex or gender and voice actor`];
let made = 0;
for (const c of cand.sort((a, b) => a.name.localeCompare(b.name))) {
  if (ids.has(c.page)) { note("has an item (wiki ID)", c.page); continue; }
  if (count[c.name] > 1) { note("two pages, one name", c.page); continue; }
  const f = fold(c.name), first = fold(c.name.split(" ")[0]);
  // also an item's name followed by more ("Amy Wong" => "Amy Wong-Kroker", her married name)
  const hit = tied.find(b => fold(b.l) === f || (b.l.includes(" ") && new RegExp(`^${b.l.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[ -]`, "i").test(c.name)) || (fold(b.l.split(" ")[0]) === first && Math.abs(fold(b.l).length - f.length) <= 3 && lev(fold(b.l), f) <= Math.floor(f.length / 5)));
  if (hit) { note("a character item of the franchise has the name or one close to it", `${c.page} ~ ${hit.i.split("/").pop()} ${hit.l}`); continue; }
  if (descHit.has(c.name)) { note("an item with the name names the franchise in its description", c.page); continue; }
  if (cameo.has(c.name)) { note("a cameo (a person or another franchise's character has the name)", c.page); continue; }
  const wq = work(c.ep); if (!wq) { note("first appearance without an item", `${c.page}: ${c.ep}`); continue; }
  const src = `|S248|${wq}|S854|"${url(c.page)}"|S813|+${T}T00:00:00Z/11`;
  L.push("CREATE", `LAST|Len|"${c.name}"`, ...Object.entries(CFG.desc).map(([g, d]) => `LAST|D${g}|"${d}"`));
  L.push(`LAST|P31|${c.human || CFG.allHuman ? "Q15632617" : "Q95074"}`, `LAST|P1441|${SER[wq] || CFG.series[0]}${src}`, `LAST|P4584|${wq}${src}`);
  if (c.sex) L.push(`LAST|P21|${c.sex}|S854|"${url(c.page)}"|S813|+${T}T00:00:00Z/11`);
  if (c.voice && VQ[c.voice]) L.push(`LAST|${CFG.actorProp || "P725"}|${VQ[c.voice]}|S854|"${url(c.page)}"|S813|+${T}T00:00:00Z/11`);
  L.push(`LAST|P8345|${CFG.franchise}`, `LAST|P6262|"${PFX}${c.page.replace(/ /g, "_")}"`); made++; }
console.log(`${KEY}: pages ${titles.length} | with a first appearance ${cand.length} | CREATE ${made} (actor ${L.filter(l => /\|P(725|175)\|/.test(l)).length}, sex ${L.filter(l => /\|P21\|/.test(l)).length}) | ` + Object.entries(notes).map(([k, v]) => `${k} ${v.length}`).join(", "));
for (const [k, v] of Object.entries(notes)) console.log(`  ${k}: ${v.slice(0, 6).join("; ")}`);
if (!dry && made) { fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_${KEY}-characters-create.txt`, import.meta.url), L.join("\n") + "\n"); console.log("written"); }
