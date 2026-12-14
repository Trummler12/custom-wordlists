// Sesame Street's seasons and episodes from the Muppet Wiki's boxes (Trummler, 2026-12-07: a source that lists every episode
// => the whole family, not only the debut ones). Episode pages "Episode 0406" ({{episodesesame |airdate= |season=[[Season 4
// (1972-1973)]] |writer= |director=}}), season pages ({{Seasonsesame |premiere= |finale= |episodes=}}). The episodes have no
// titles (the box's `plot` is a one-line summary): the label is the page title, the number Sesame Workshop's own.
// Writers and directors only where the person's item carries the wiki's ID (the wiki links its own pages, not Wikipedia's).
// The seasons first (Trummler: a family's seasons stand before its episodes, so the episode CREATE carries its season and no
// second pass is needed): PRE n the seasons; POST n + PRE n+1 the episodes, their season as an ID:P6262 placeholder
// (resolve-id.mjs once the seasons are in); POST n+1 the order of episodes and seasons (P155 / P156).
//   node sesame-episodes.mjs <n (the PRE/POST index)> [--refetch]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const N = process.argv[2]; if (!/^\d$/.test(N || "")) throw new Error("PRE/POST index?");
const HOST = "muppet.fandom.com", SERIES = "Q155629", US = "Q30", EN = "Q1860", EPC = "Q21191270", SEASON = "Q3464665";
const H = { "User-Agent": "wordlists-analysis/1.0 (research script)" }, sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async q => { for (let a = 0; ; a++) { try { return await (await fetch(`https://${HOST}/api.php?format=json&${q}`, { headers: H, signal: AbortSignal.timeout(60000) })).json(); } catch (e) { if (a >= 4) throw e; await sleep(4000 * (a + 1)); } } };
// the box sits in the lead: section 0 only (the pages run to 100 kB with their segment tables)
const lead = async titles => { const out = {};
  for (let k = 0; k < titles.length; k += 50) { let c = "";
    do { const j = await api(`action=query&prop=revisions&rvprop=content&rvslots=main&rvsection=0&titles=${encodeURIComponent(titles.slice(k, k + 50).join("|"))}${c}`);
      for (const p of Object.values(j.query.pages)) if (p.revisions) out[p.title] = p.revisions[0].slots.main["*"] || "";
      c = j.continue ? "&" + new URLSearchParams(j.continue).toString() : ""; } while (c);
    await sleep(300); }
  return out; };
const CACHE = new URL("../_data/sesame-episodes.json", import.meta.url);
let P;
if (fs.existsSync(CACHE) && !process.argv.includes("--refetch")) P = JSON.parse(fs.readFileSync(CACHE, "utf8"));
else { const titles = []; let cont = "";
  do { const j = await api(`action=query&list=categorymembers&cmtitle=${encodeURIComponent("Category:Sesame Street Episodes")}&cmlimit=500&cmnamespace=0${cont}`);
    titles.push(...j.query.categorymembers.map(m => m.title)); cont = j.continue ? "&" + new URLSearchParams(j.continue).toString() : ""; } while (cont);
  P = await lead(titles); fs.writeFileSync(CACHE, JSON.stringify(P)); }
// box fields: the box is one line ("{{episodesesame|image=…|airdate=…}}"), so a field ends at the next top-level "|"
const box = (w, name) => { const i = w.search(new RegExp("\\{\\{\\s*" + name, "i")); if (i < 0) return null;
  let d = 0, j = i, cur = "", parts = [];
  for (; j < w.length; j++) { const two = w.slice(j, j + 2);
    if (two === "{{" || two === "[[") { d++; cur += two; j++; continue; } if (two === "}}" || two === "]]") { d--; if (d === 0) break; cur += two; j++; continue; }
    if (w[j] === "|" && d === 1) { parts.push(cur); cur = ""; continue; } cur += w[j]; }
  parts.push(cur); const f = {}; for (const p of parts.slice(1)) { const m = p.match(/^\s*([^=]+?)\s*=([\s\S]*)$/); if (m) f[m[1].toLowerCase()] = m[2].trim(); } return f; };
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const date = s => { const m = (s || "").replace(/\[\[|\]\]/g, "").match(/([A-Z][a-z]+) (\d{1,2}), (\d{4})/); const mo = m && MON.indexOf(m[1]) + 1;
  return mo ? `${m[3]}-${String(mo).padStart(2, "0")}-${m[2].padStart(2, "0")}` : null; };
const links = s => [...(s || "").replace(/<ref[\s\S]*?(<\/ref>|\/>)/g, "").matchAll(/\[\[([^\]|#]+)/g)].map(m => m[1].trim());
const TODAY = new Date().toLocaleDateString("sv-SE");
const eps = [], odd = [];
// a titled episode ("The Cookie Thief") has its own page, its number only in the redirect "Episode 4552" (the category holds the
// redirect; "The Street We Live On" is in it beside its redirect, so the titled pages count only through their redirect)
const R = {}; for (const [t, w] of Object.entries(P)) { const to = /^Episode \d{4}$/.test(t) && (w.match(/^\s*#REDIRECT\s*\[\[([^\]|#]+)/i) || [])[1]; if (to) R[t] = to.trim(); }
// (the 35th-anniversary premiere's redirect "Episode 4057" is not in the category)
if (P["The Street We Live On"] !== undefined) R["Episode 4057"] = "The Street We Live On";
const TP = await lead([...new Set(Object.values(R))]);
const pages = Object.entries(P).filter(([t]) => !R[t]).map(([t, w]) => [t, w, t]).concat(Object.entries(R).map(([t, to]) => [to, TP[to] || "", t]));
for (const [t, w, num] of pages) { const n = (num.match(/^Episode (\d{4})$/) || [])[1]; const f = box(w, "episodesesame");
  if (!n || !f) { if (!Object.values(R).includes(t)) odd.push(t); continue; }
  // (one season link has a no-break space: "Season 20")
  const sl = links(f.season)[0]?.replace(/\s+/g, " "), s = +((sl || "").match(/^Season (\d+) \(/) || [])[1];
  const air = date((f.airdate || "").split(/<br/i)[0]);
  if (air && air > TODAY) continue;
  eps.push({ page: t, n: +n, label: t, season: s || 0, seasonPage: sl, air, plot: (f.plot || "").replace(/<br\s*\/?>/gi, " ").replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/''+/g, "").trim(),
    writer: links(f.writer), director: links(f.director), repeat: !!(f.repeat || "").trim() }); }
// the seasons' boxes
const SP = await lead([...new Set(eps.map(e => e.seasonPage).filter(Boolean))]), seasons = {};
for (const [t, w] of Object.entries(SP)) { const f = box(w, "Seasonsesame") || {}, s = +t.match(/^Season (\d+) \(/)?.[1]; if (!s) continue;
  seasons[s] = { page: t, s, years: t.match(/\(([^)]*)\)/)[1].replace("-", "–"), premiere: date(f.premiere), finale: date(f.finale), count: +f.episodes || null }; }
// order: by first airing, the number breaking ties; the place in the season the same way
const aired = eps.filter(e => e.air).sort((a, b) => a.air.localeCompare(b.air) || a.n - b.n);
const bySeason = {}; for (const e of aired) (bySeason[e.season] ||= []).push(e); for (const l of Object.values(bySeason)) l.forEach((e, i) => e.inSeason = i + 1);
// people by the wiki ID on their item
const names = [...new Set(eps.flatMap(e => [...e.writer, ...e.director]))], person = {};
for (let k = 0; k < names.length; k += 80) for (const b of await sparql(`SELECT ?v ?i WHERE { VALUES ?v { ${names.slice(k, k + 80).map(x => JSON.stringify("muppet:" + x.replace(/ /g, "_"))).join(" ")} } ?i wdt:P6262 ?v ; wdt:P31 wd:Q5 }`, { fresh: true }))
  person[b.v.slice(7).replace(/_/g, " ")] = b.i.split("/").pop();
// the rest by an enwiki article of the same title, if its description names a trade of the show's credits (not "Daniel
// Wilcox", a football player, nor "Lou Berger", a musician); those then get the wiki's ID
const rest = names.filter(x => !person[x]), newId = {};
for (let k = 0; k < rest.length; k += 60) for (const b of await sparql(`SELECT ?t ?i ?d WHERE { VALUES ?t { ${rest.slice(k, k + 60).map(x => JSON.stringify(x) + "@en").join(" ")} } ?a schema:about ?i ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?t .
    ?i wdt:P31 wd:Q5 ; schema:description ?d FILTER(LANG(?d) = "en") FILTER NOT EXISTS { ?i wdt:P6262 ?v FILTER(STRSTARTS(?v, "muppet:")) } }`, { fresh: true }))
  if (/television|writer|director|producer|puppeteer|dramatist|playwright|illustrator/i.test(b.d) && !/football|soccer|politician|musician/i.test(b.d)) person[b.t] = newId[b.t] = b.i.split("/").pop();
// existing episodes and seasons: by the wiki ID, the number, or the box's summary as label ("Snuffy's Parents Get a Divorce")
const ex = (await sparql(`SELECT ?i ?l ?n ?d ?v ?s WHERE { ?i wdt:P179|wdt:P361 wd:${SERIES} . OPTIONAL { ?i rdfs:label ?l FILTER(LANG(?l) = "en") } OPTIONAL { ?i p:P179 [ ps:P179 wd:${SERIES} ; pq:P1545 ?n ] }
    OPTIONAL { ?i wdt:P577 ?d } OPTIONAL { ?i wdt:P4908 ?s } OPTIONAL { ?i wdt:P6262 ?v FILTER(STRSTARTS(?v, "muppet:")) } }`, { fresh: true }))
  .map(b => ({ q: b.i.split("/").pop(), l: b.l, n: b.n && +b.n, d: b.d?.slice(0, 10), v: b.v, s: b.s }));
const nrm = s => (s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
const id = p => `muppet:${p.replace(/ /g, "_")}`, T = TODAY;
const ref = p => `|S854|"https://${HOST}/wiki/${encodeURI(p.replace(/ /g, "_"))}"|S813|+${T}T00:00:00Z/11`;
// a repeat (`repeat=3831`, about 700: a rerun under a new number) shares its original's summary: no match by it
const match = (page, n, plot) => { const h = [...new Set(ex.filter(x => x.v === id(page) || (n && x.n === n) || (plot && nrm(x.l) === nrm(plot))).map(x => x.q))]; return h.length === 1 ? ex.filter(x => x.q === h[0]) : h.length ? "several" : null; };
const C = ["Sesame Street: the show's episodes, from the Muppet Wiki's episode pages"], S = ["Sesame Street: the show's seasons, from the Muppet Wiki's season pages"];
const L = ["Sesame Street: the order of the episodes and seasons, and each episode's season"], G = [];
const notes = {}, note = (k, v) => (notes[k] ||= []).push(v);
for (const s of Object.values(seasons).sort((a, b) => a.s - b.s)) { const r = ref(s.page), m = match(s.page);
  if (seasons[s.s - 1]) L.push(`ID:P6262:${id(s.page)}|P155|ID:P6262:${id(seasons[s.s - 1].page)}${r}`);
  if (seasons[s.s + 1]) L.push(`ID:P6262:${id(s.page)}|P156|ID:P6262:${id(seasons[s.s + 1].page)}${r}`);
  if (m) { note("season exists", s.page); continue; }
  S.push("CREATE", `LAST|Len|"Sesame Street, season ${s.s}"`, `LAST|Den|"season of the television series Sesame Street (${s.years})"`,
    // seasons have no official names, the label is the most used form. en: Wikidata's usual "Family Guy, season 11" (3,739 of
    // 4,000 en season labels; written en usage not checked yet). de, as written (2026-12-07): "Attack on Titan Staffel 4"
    // (netzwelt, giga, TV Movie, kino.de headlines), "The Walking Dead Staffel 3" (Filmstarts); a dash only in shop and database
    // titles ("Sesamstraße - Staffel 1", Moviepilot), dewiki's "Serie/Staffel 5" only in its article titles
    `LAST|Lde|"Sesamstraße Staffel ${s.s}"`, `LAST|Dde|"Staffel der US-amerikanischen Fernsehserie Sesamstraße (${s.years})"`,
    // descriptions in more languages (patterned, no source needed); "Sesame Street" in all of them: "1, rue Sésame", "Barrio
    // Sésamo", "Vila Sésamo", "Sesamstraat" are the local co-productions, not this series
    `LAST|Dfr|"saison de la série télévisée Sesame Street (${s.years})"`, `LAST|Des|"temporada de la serie de televisión Sesame Street (${s.years})"`,
    `LAST|Dit|"stagione della serie televisiva Sesame Street (${s.years})"`, `LAST|Dpt|"temporada da série de televisão Sesame Street (${s.years})"`,
    `LAST|Dnl|"seizoen van de televisieserie Sesame Street (${s.years})"`,
    `LAST|P31|${SEASON}${r}`, `LAST|P179|${SERIES}|P1545|"${s.s}"${r}`);
  const ended = s.finale && s.finale <= T;
  if (s.premiere && s.premiere <= T) S.push(`LAST|P580|+${s.premiere}T00:00:00Z/11${r}`);
  if (ended) S.push(`LAST|P582|+${s.finale}T00:00:00Z/11${r}`);
  if (ended && s.count) S.push(`LAST|P1113|+${s.count}${r}`);
  S.push(`LAST|P495|${US}`, `LAST|P364|${EN}`, `LAST|P6262|"${id(s.page)}"`); }
let made = 0;
for (let i = 0; i < aired.length; i++) { const e = aired[i], r = ref(e.page);
  if (aired[i - 1]) L.push(`ID:P6262:${id(e.page)}|P155|ID:P6262:${id(aired[i - 1].page)}${r}`);
  if (aired[i + 1]) L.push(`ID:P6262:${id(e.page)}|P156|ID:P6262:${id(aired[i + 1].page)}${r}`); }
for (const e of eps.sort((a, b) => a.n - b.n)) { const r = ref(e.page), m = match(e.page, e.n, e.repeat ? "" : e.plot);
  const sn = seasons[e.season] ? `|P4908|ID:P6262:${id(seasons[e.season].page)}` + (e.inSeason ? `|P1545|"${e.inSeason}"` : "") + r : null;
  if (!sn) note("no season page", e.page);
  if (m === "several") { note("several items", e.page); continue; }
  if (m) { const q = m[0].q, g0 = G.length; note("episode exists", `${e.page} = ${q} ${m[0].l}`);
    if (!m.some(x => x.v)) G.push(`${q}|P6262|"${id(e.page)}"`);
    if (!m.some(x => x.n)) G.push(`${q}|P179|${SERIES}|P1545|"${e.n}"${r}`);
    if (sn && !m.some(x => x.s)) G.push(q + sn);
    if (e.air && !m.some(x => x.d)) G.push(`${q}|P577|+${e.air}T00:00:00Z/11|P291|${US}${r}`);
    if (G.length === g0) note("nothing to add", q); continue; }
  made++;
  const sx = (w, t) => e.season ? ` (${w} ${e.season})"` : `"`;
  C.push("CREATE", `LAST|Len|"${e.label}"`, `LAST|Den|"episode of the television series Sesame Street` + sx("season"),
    `LAST|Dde|"Folge der US-amerikanischen Fernsehserie Sesamstraße` + sx("Staffel"), `LAST|Dfr|"épisode de la série télévisée Sesame Street` + sx("saison"),
    `LAST|Des|"episodio de la serie de televisión Sesame Street` + sx("temporada"), `LAST|Dit|"episodio della serie televisiva Sesame Street` + sx("stagione"),
    `LAST|Dpt|"episódio da série de televisão Sesame Street` + sx("temporada"), `LAST|Dnl|"aflevering van de televisieserie Sesame Street` + sx("seizoen"),
    `LAST|P31|${EPC}${r}`, `LAST|P179|${SERIES}|P1545|"${e.n}"${r}`);
  if (sn) C.push("LAST" + sn);
  if (e.air) C.push(`LAST|P577|+${e.air}T00:00:00Z/11|P291|${US}${r}`);
  C.push(`LAST|P495|${US}`, `LAST|P364|${EN}`);
  for (const d of e.director) if (person[d]) C.push(`LAST|P57|${person[d]}${r}`);
  for (const w of e.writer) if (person[w]) C.push(`LAST|P58|${person[w]}${r}`);
  C.push(`LAST|P6262|"${id(e.page)}"`); }
for (const [t, q] of Object.entries(newId)) G.push(`${q}|P6262|"${id(t)}"`);
C.splice(1, 0, ...G);
const B = new URL("../_data/QuickStatements/backlog/", import.meta.url);
// one file each, however long (Trummler, 2026-12-08: CREATE batches never run side by side, so one long CREATE lets any number
// of statement batches run beside it without timing; split only by theme)
fs.writeFileSync(new URL(`${T}_POST${N}_sesame-episodes-create_PRE${+N + 1}.txt`, B), C.join("\n") + "\n");
if (S.length > 1) fs.writeFileSync(new URL(`${T}_sesame-seasons-create_PRE${N}.txt`, B), S.join("\n") + "\n");
fs.writeFileSync(new URL(`${T}_POST${+N + 1}_sesame-episodes-order.txt`, B), L.join("\n") + "\n");
// order check: numbers that air before a lower number of the same season
let swaps = 0; for (const l of Object.values(bySeason)) for (let i = 1; i < l.length; i++) if (l[i].n < l[i - 1].n) swaps++;
console.log("pages", Object.keys(P).length, "| episodes", eps.length, "(aired, dated", aired.length + ") | CREATE", made, "| seasons", Object.keys(seasons).length,
  "| people", Object.keys(person).length, "of", names.length, "| airing out of number order", swaps, "| not an episode page", odd.length, odd.slice(0, 8).join("; "));
for (const [k, v] of Object.entries(notes)) console.log(`  ${k} ${v.length}: ${v.slice(0, 12).join("; ")}`);
