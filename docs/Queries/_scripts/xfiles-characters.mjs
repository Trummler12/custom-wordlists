// The X-Files: every character the X-Files Wiki's credits pages name (Deep Research, 2026-12-08: the wiki's character boxes have
// no debut field, but each episode's "<Episode>/Credits" page lists its cast, "Actor as [[Character]]", and tags a first
// appearance with {{1st}}). The first appearance is the tagged episode, else the earliest one the character is credited in
// (by the episode items' P577), sourced to the episode itself and the credits page. For the 35 characters Wikidata has: the
// debut where missing (POST: none). For the characters it lacks (by Fandom ID or en label): a CREATE with the performer (P175,
// where the actor's item is unique by en label among actors), the series, the debut and the wiki ID.
//   node xfiles-characters.mjs [--dry]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const HOST = "x-files.fandom.com", PFX = "x-files:", SERIES = "Q2744", FR = "Q7776405";
const dry = process.argv.includes("--dry"), T = new Date().toLocaleDateString("sv-SE"), sleep = ms => new Promise(r => setTimeout(r, ms));
const UA = { "User-Agent": "wordlists-analysis/1.0 (research script)" };
const api = async q => { for (let i = 0; ; i++) { try { return await (await fetch(`https://${HOST}/api.php?format=json&${q}`, { headers: UA })).json(); } catch (e) { if (i > 3) throw e; await sleep(3000); } } };
const members = async cat => { const out = []; let cont = "";
  do { const j = await api(`action=query&list=categorymembers&cmtitle=${encodeURIComponent(cat)}&cmlimit=500${cont}`);
    out.push(...j.query.categorymembers.map(m => m.title)); cont = j.continue ? "&" + new URLSearchParams(j.continue).toString() : ""; } while (cont);
  return out; };
// pages by title, redirects followed: { title => { page, w } }
const get = async (titles, section) => { const out = {};
  for (let k = 0; k < titles.length; k += 50) { const ts = titles.slice(k, k + 50);
    const j = await api(`action=query&redirects=1&prop=revisions&rvprop=content${section != null ? "&rvsection=" + section : ""}&titles=${encodeURIComponent(ts.join("|"))}`);
    const red = Object.fromEntries([...(j.query?.normalized || []), ...(j.query?.redirects || [])].map(r => [r.from, r.to]));
    const got = Object.fromEntries(Object.values(j.query?.pages || {}).map(p => [p.title, p.revisions?.[0]?.["*"] || ""]));
    for (const t of ts) { let x = t; for (let i = 0; red[x] && i < 4; i++) x = red[x]; out[t] = { page: x, w: got[x] || "" }; } await sleep(300); }
  return out; };
// 1. the credits pages: per episode its cast
const credits = (await members("Category:Credits")).filter(t => /\/Credits$/.test(t));
const CP = await get(credits);
const TITLE = /^(Dr\.?|Doctor|Detective|Agent|Special Agent|Assistant Director|Deputy|Sheriff|Officer|Judge|Mr\.?|Mrs\.?|Ms\.?|Miss|Father|Sister|Captain|Lieutenant|Sergeant|Senator|General|Colonel|Major|Nurse|Professor|Reverend|Chief|Director|Marshal|Trooper|Private|Corporal|Admiral|Commander|Inspector|Mayor|Governor|Lord|Lady|Uncle|Aunt|Brother|Deacon|Bishop|Pastor|Rabbi)$/i;
const app = {}; // character page => [{ ep, actor, first }]
for (const c of credits) { const w = CP[c].w, ep = c.replace(/\/Credits$/, "");
  const cast = (w.split(/==\s*Production crew\s*==/i)[0]);
  for (const line of cast.split("\n")) { if (!/^\*/.test(line) || !/\sas\s/.test(line)) continue;
    const [actorPart, rolePart] = line.slice(1).split(/\sas\s/);
    const links = s => [...s.matchAll(/\{\{preview\|(?:character|actor|other)\|([^}|]+)\}\}|\[\[([^\]|#]+)(?:\|[^\]]*)?\]\]/g)].map(m => ({ t: (m[1] || m[2]).trim(), kind: m[0].startsWith("{{preview|other") ? "other" : "" }));
    const actor = links(actorPart)[0]?.t;
    const roles = links(rolePart).filter(x => x.kind !== "other" && !TITLE.test(x.t));
    const ch = roles[roles.length - 1]?.t; if (!ch || /^(Uncredited|Unknown)$/i.test(ch)) continue;
    (app[ch] ||= []).push({ ep, actor, first: /\{\{1st\}\}/.test(rolePart) }); } }
// 2. the episodes on Wikidata, by en label (or alias); the wiki's "(The X-Files)" brackets off
const fold = s => (s || "").normalize("NFKD").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
const EPS = await sparql(`SELECT ?e ?l (MIN(?d) AS ?day) WHERE { { ?e wdt:P179 wd:${SERIES} } UNION { ?e wdt:P8345 wd:${FR} ; wdt:P31/wdt:P279* wd:Q11424 }
  ?e rdfs:label|skos:altLabel ?l FILTER(LANG(?l) = "en") OPTIONAL { ?e wdt:P577 ?d } } GROUP BY ?e ?l`, { fresh: true });
const byT = {}; for (const b of EPS) (byT[fold(b.l)] ||= new Map()).set(b.e.split("/").pop(), b.day?.slice(0, 10));
const epItem = ep => { const m = byT[fold(ep.replace(/\s*\((The X-Files|episode|film)\)$/i, ""))]; return m && m.size === 1 ? [...m.keys()][0] : null; };
const noEp = new Set(credits.map(c => c.replace(/\/Credits$/, "")).filter(e => !epItem(e)));
// 3. the character pages (redirects: "Smoking Man" => "Cigarette Smoking Man"), the characters Wikidata has
const CH = await get(Object.keys(app), 0);
// a name without a page of its own may still lead to one through {{preview}}, which maps names itself ("Smoking Man", the
// Pilot's credit, => "Cigarette Smoking Man"): the wiki's parser expands them, a list item each
{ const miss = Object.keys(app).filter(t => !CH[t].w), to = {};
  for (let k = 0; k < miss.length; k += 100) { const ms = miss.slice(k, k + 100);
    const r = await fetch(`https://${HOST}/api.php?format=json&action=parse&prop=text&contentmodel=wikitext&disablelimitreport=1`, { method: "POST", headers: { ...UA, "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ text: ms.map(t => `* {{preview|character|${t}}}`).join("\n") }) }).then(r => r.json());
    // by the link's text (the name as given), not by position: a name the template cannot take shifts the list
    const ent = s => s.replace(/&amp;/g, "&").replace(/&#0?39;/g, "'").replace(/&quot;/g, '"');
    for (const m of (r.parse?.text?.["*"] || "").matchAll(/<a href="\/wiki\/([^"#?]+)"(?![^>]*class="new")[^>]*>([^<]+)<\/a>/g)) {
      const nm = ent(m[2]).trim(); if (ms.includes(nm)) to[nm] = decodeURIComponent(m[1]).replace(/_/g, " "); }
    await sleep(300); }
  console.error(`names without a page ${miss.length}, led to one by {{preview}} ${Object.keys(to).length}`);
  const got = await get([...new Set(Object.values(to))], 0);
  for (const [t, p] of Object.entries(to)) if (got[p].w) CH[t] = got[p]; }
const byPage = {}; for (const [t, a] of Object.entries(app)) { const p = CH[t].page; if (!CH[t].w) continue; (byPage[p] ||= []).push(...a); }
const have = await sparql(`SELECT ?i ?l ?v ?deb WHERE { { ?i wdt:P1441 wd:${SERIES} } UNION { ?i wdt:P8345 wd:${FR} } ?i wdt:P31/wdt:P279* wd:Q95074 .
  OPTIONAL { ?i rdfs:label ?l FILTER(LANG(?l) = "en") } OPTIONAL { ?i wdt:P6262 ?v FILTER(STRSTARTS(?v, "${PFX}")) } OPTIONAL { ?i wdt:P4584 ?deb } }`, { fresh: true });
const wdBy = {}; for (const b of have) { const q = b.i.split("/").pop(); const r = { q, deb: !!b.deb };
  if (b.v) wdBy[decodeURIComponent(b.v.slice(PFX.length)).replace(/_/g, " ")] = r; if (b.l) wdBy[b.l] ||= r; }
// 4. actors: items of humans who act, by en label (unique)
const actors = [...new Set(Object.values(byPage).flat().map(a => a.actor).filter(Boolean))], AQ = {};
for (let k = 0; k < actors.length; k += 80) for (const b of await sparql(`SELECT ?n (GROUP_CONCAT(DISTINCT STRAFTER(STR(?h), "entity/")) AS ?qs) WHERE { VALUES ?n { ${actors.slice(k, k + 80).map(a => JSON.stringify(a) + "@en").join(" ")} }
    ?h rdfs:label ?n ; wdt:P31 wd:Q5 ; wdt:P106/wdt:P279* wd:Q33999 } GROUP BY ?n`, { fresh: true })) { const qs = b.qs.split(" "); if (qs.length === 1) AQ[b.n] = qs[0]; }
// 5. the batches
const url = p => `https://${HOST}/wiki/` + encodeURI(p.replace(/ /g, "_"));
const notes = {}, note = (k, v) => (notes[k] ||= []).push(v);
const D = ["The X-Files: the episode each character first appeared in, sourced to the episode and its credits page on the X-Files Wiki"];
const C = ["The X-Files: the characters the X-Files Wiki's credits pages name and Wikidata lacked, each with the episode it first appears in, the actor and the series"];
const deJa = { de: "fiktive Figur aus Akte X" }, MORE = [["fr", "personnage de fiction de X-Files : Aux frontières du réel"], ["es", "personaje ficticio de The X-Files"], ["it", "personaggio immaginario di X-Files"], ["pt", "personagem fictícia de The X-Files"], ["nl", "personage uit The X-Files"]];
// two pages, one name ("Arthur Dales" young and old): neither, label and description would clash
const nameCount = {}; for (const p of Object.keys(byPage)) { const nm = p.replace(/\s*\([^)]*\)$/, ""); nameCount[nm] = (nameCount[nm] || 0) + 1; }
for (const [p, a] of Object.entries(byPage).sort()) {
  const eps = a.filter(x => epItem(x.ep)).map(x => ({ ...x, q: epItem(x.ep), d: byT[fold(x.ep.replace(/\s*\((The X-Files|episode|film)\)$/i, ""))].values().next().value }));
  if (!eps.length) { note("no episode with an item", p); continue; }
  const tagged = [...new Set(eps.filter(x => x.first).map(x => x.q))];
  let deb;
  // John Munch came from Homicide: Life on the Street; a tag after an earlier credit is a tag for something else (the Smoking
  // Man's {{1st}} on "Young at Heart", credited since the Pilot): both left
  if (/^John Munch$/.test(p)) { note("from another series", p); continue; }
  if (tagged.length === 1) { deb = eps.find(x => x.q === tagged[0]);
    if (eps.some(x => x.d && deb.d && x.d < deb.d)) { note("credited before the tagged episode", p); continue; }
    // another credited episode without a date could be the earlier one (the Pilot's item has none)
    if (!deb.d || eps.some(x => x.q !== deb.q && !x.d)) { note("tagged, but an episode without a date", p); continue; } }
  else if (tagged.length > 1) { note("tagged first twice", p); continue; }
  // by order only where every credited episode has a date (the Pilot's item has none: the Smoking Man came out as "Young at Heart")
  else { if (eps.some(x => !x.d)) { note("an episode without a date", p); continue; }
    const s = [...eps].sort((x, y) => x.d.localeCompare(y.d)); deb = s[0];
    // credits of episodes without an item are Millennium's (from 1996-10-25) and The Lone Gunmen's (2001): an earlier X-Files
    // episode is the first all the same
    if (a.length !== eps.length && deb.d >= "1996-10-25") { note("an episode without an item: no debut by order", p); continue; } }
  const src = `|S248|${deb.q}|S854|"${url(deb.ep + "/Credits")}"|S813|+${T}T00:00:00Z/11`;
  const w = wdBy[p];
  if (w) { if (!w.deb) D.push(`${w.q}|P4584|${deb.q}${src}`); else note("has a debut", p); continue; }
  if (/^(Unnamed|Unknown|Uncredited)\b|\b(Man|Woman|Boy|Girl|Agent|Officer|Guard|Doctor|Nurse|Cop|Driver|Reporter|Soldier|Kid|Child)\s*#?\d*$/i.test(p)) { note("no name", p); continue; }
  const name = p.replace(/\s*\([^)]*\)$/, "");
  if (nameCount[name] > 1) { note("two pages, one name", p); continue; }
  const actor = deb.actor && AQ[deb.actor];
  C.push("CREATE", `LAST|Len|"${name}"`, `LAST|Den|"fictional character from The X-Files"`, `LAST|Lde|"${name}"`, `LAST|Dde|"${deJa.de}"`, ...MORE.map(([g, d]) => `LAST|D${g}|"${d}"`), `LAST|P31|Q95074`,
    `LAST|P1441|${SERIES}${src}`, `LAST|P4584|${deb.q}${src}`);
  if (actor) C.push(`LAST|P175|${actor}${src}`);
  C.push(`LAST|P6262|"${PFX}${p.replace(/ /g, "_")}"`); }
const made = C.filter(l => l === "CREATE").length;
console.log(`credits pages ${credits.length} (without an episode item ${noEp.size}) | characters credited ${Object.keys(app).length}, with a page ${Object.keys(byPage).length} | debuts ${D.length - 1} | CREATE ${made} (with actor ${C.filter(l => /\|P175\|/.test(l)).length}) | ` + Object.entries(notes).map(([k, v]) => `${k} ${v.length}`).join(", "));
console.log("  episodes without an item:", [...noEp].slice(0, 12).join("; "));
for (const [k, v] of Object.entries(notes)) console.log(`  ${k}: ${v.slice(0, 8).join("; ")}`);
if (!dry) { const B = new URL("../_data/QuickStatements/backlog/", import.meta.url);
  if (D.length > 1) fs.writeFileSync(new URL(`${T}_xfiles-debuts.txt`, B), D.join("\n") + "\n");
  if (made) fs.writeFileSync(new URL(`${T}_xfiles-characters-create.txt`, B), C.join("\n") + "\n"); console.log("written"); }
