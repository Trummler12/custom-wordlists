// Character names in German, French, Spanish and Italian from the fan wikis' language editions: an English Fandom page links
// to the same character's page on the de/fr/es/it wiki of the franchise, whose title is the name that edition uses (Dragon
// Ball's Master Roshi: de "Muten Roshi", fr "Kamé Sennin", es "Ermitaño Tortuga", it "Maestro Muten"). The match is exact: the
// item's P6262 names the English page. A label goes where the item has none in that language (counting the labels batches
// still waiting in QuickStatements/, so two batches never overwrite each other); a different name becomes an alias. The
// language page also becomes a P6262 of its own ("de.onepiece:…", the form Wikidata uses). Waiting character CREATEs in
// backlog/ get the same by their P6262 line.
//   node fandom-langlinks-names.mjs <wiki prefix…> [--dry]     (prefix as in P6262: onepiece, dragonball, detectiveconan, …)
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs"; import { WIKIS } from "./manga-wikis.mjs";
const args = process.argv.slice(2), dry = args.includes("--dry"), PFX = args.filter(a => !a.startsWith("--")); if (!PFX.length) throw new Error("wiki prefix?");
const LANGS = ["de", "fr", "es", "it"], DESC = { de: s => `fiktive Figur aus ${s}`, fr: s => `personnage de fiction de ${s}`, es: s => `personaje ficticio de ${s}`, it: s => `personaggio immaginario di ${s}` };
const T = new Date().toLocaleDateString("sv-SE"), H = { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" }, sleep = ms => new Promise(r => setTimeout(r, ms));
const fold = s => (s || "").normalize("NFKD").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
const QS = new URL("../_data/QuickStatements/", import.meta.url), BL = new URL("backlog/", QS);
// labels, descriptions and aliases that waiting batches set: as good as on the item
const pend = {}; for (const dir of ["", "labels/", "backlog/", "checking/"]) { const d = new URL(dir, QS); if (!fs.existsSync(d)) continue;
  for (const f of fs.readdirSync(d).filter(f => f.endsWith(".txt"))) for (const m of fs.readFileSync(new URL(f, d), "utf8").matchAll(/^(Q\d+)\|([LDA])([a-z-]+)\|"(.*)"$/gm)) (pend[`${m[1]}|${m[2]}${m[3]}`] ||= []).push(m[4]); }
async function api(host, q) { for (let i = 0; i < 6; i++) { const t = await (await fetch(`https://${host}/api.php?format=json&formatversion=2&${q}`, { headers: H })).text(); try { return JSON.parse(t); } catch { await sleep(10000 * (i + 1)); } } throw new Error("rate " + host); }
// English page title => { lang: { name, id } } for the four languages
async function links(prefix, titles) { const host = `${prefix}.fandom.com`, res = {};
  for (let k = 0; k < titles.length; k += 50) { const chunk = titles.slice(k, k + 50); let cont = "";
    do { const j = await api(host, `action=query&prop=langlinks&lllimit=max&llprop=url&redirects=1&titles=${encodeURIComponent(chunk.join("|"))}${cont}`); await sleep(400);
      const back = {}; for (const n of j.query?.normalized || []) back[n.to] = n.from; for (const r of j.query?.redirects || []) back[r.to] = back[r.from] || r.from;
      for (const p of j.query?.pages || []) { const en = back[p.title] || p.title;
        // the Spanish Bleach wiki links some characters to a template ("Plantilla:Espíritus"); pages that several characters
        // link to (Splash & Splatter, a pair's page) were dropped after the run of 2026-12-08 (scratchpad fix-ll2.mjs)
        for (const l of p.langlinks || []) { if (!LANGS.includes(l.lang) || /^[^:]{3,}:\S/.test(l.title) && !/^\d/.test(l.title)) continue;
          // https://onepiece.fandom.com/de/wiki/Monkey_D._Luffy => de.onepiece:Monkey_D._Luffy
          const u = (l.url || "").match(/^https:\/\/([a-z0-9-]+)\.fandom\.com\/([a-z-]+)\/wiki\/(.+)$/), id = u && u[2] === l.lang ? `${u[2]}.${u[1]}:${decodeURIComponent(u[3])}` : null;
          (res[en] ||= {})[l.lang] = { name: l.title.replace(/\s*\([^)]*\)\s*$/, "").trim(), id }; } }
      cont = j.continue ? "&" + new URLSearchParams(j.continue) : ""; } while (cont); }
  return res; }
const outL = [], outI = [], notes = {}, note = (k, v) => (notes[k] ||= []).push(v); let inCreate = 0; const touched = new Set();
const createFiles = fs.readdirSync(BL).filter(f => /characters-create\.txt$/.test(f)), createText = Object.fromEntries(createFiles.map(f => [f, fs.readFileSync(new URL(f, BL), "utf8").split("\n")]));
for (const prefix of PFX) {
  const R = await sparql(`SELECT ?c ?v ?w WHERE { ?c wdt:P6262 ?v FILTER(STRSTARTS(?v, "${prefix}:")) ?c wdt:P31/wdt:P279* wd:Q95074 . OPTIONAL { ?c wdt:P8345 ?w } }`, { fresh: true });
  const items = {}, work = {}; for (const b of R) { const q = b.c.split("/").pop(); (items[q] ||= { q, page: b.v.slice(prefix.length + 1).replace(/_/g, " ") }); if (b.w) work[b.w.split("/").pop()] = (work[b.w.split("/").pop()] || 0) + 1; }
  // the description names the manga (configured wikis) or the franchise most of the wiki's characters belong to, in that language where it has a label
  const W = Object.values(WIKIS).find(c => c.prefix === prefix)?.manga || Object.entries(work).sort((a, b) => b[1] - a[1])[0]?.[0];
  const cfg = Object.values(WIKIS).find(c => c.prefix === prefix), cand = [...new Set([W, cfg?.anime, cfg?.franchise].filter(Boolean))].filter(q => q !== "Q104884320");
  const WLang = {}; for (const lg of ["en", ...LANGS]) for (const q of cand) { if (WLang[lg]) break; const [b] = await sparql(`SELECT ?l WHERE { wd:${q} rdfs:label ?l FILTER(LANG(?l) = "${lg}") }`); if (b) WLang[lg] = b.l; }
  const qs = Object.keys(items);
  // what the items have in the four languages
  const have = {}; for (let k = 0; k < qs.length; k += 300) for (const b of await sparql(`SELECT ?c ?p ?lg ?v WHERE { VALUES ?c { ${qs.slice(k, k + 300).map(q => "wd:" + q).join(" ")} }
      { ?c rdfs:label ?v BIND("L" AS ?p) } UNION { ?c schema:description ?v BIND("D" AS ?p) } UNION { ?c skos:altLabel ?v BIND("A" AS ?p) } UNION { ?c wdt:P6262 ?v BIND("I" AS ?p) }
      BIND(LANG(?v) AS ?lg) FILTER(?p = "I" || ?lg IN ("de", "fr", "es", "it")) }`, { fresh: true })) { const q = b.c.split("/").pop(); (have[`${q}|${b.p}${b.p === "I" ? "" : b.lg}`] ||= []).push(b.v); }
  const get = (q, k) => [...(have[`${q}|${k}`] || []), ...(pend[`${q}|${k}`] || [])];
  // the CREATE blocks of this wiki: their English page from the P6262 line
  const blocks = []; for (const [f, L] of Object.entries(createText)) for (let i = 0; i < L.length; i++) { if (L[i] !== "CREATE") continue;
    let e = i + 1; while (e < L.length && L[e] !== "CREATE") e++; const id = L.slice(i, e).map(l => l.match(new RegExp(`^LAST\\|P6262\\|"${prefix}:(.*)"$`))).find(Boolean);
    if (id) blocks.push({ f, start: i, page: id[1].replace(/_/g, " ") }); }
  const LL = await links(prefix, [...new Set([...qs.map(q => items[q].page), ...blocks.map(b => b.page)])]);
  const series = lg => WLang[lg] || WLang.en; let nL = 0, nA = 0, nI = 0;
  for (const q of qs) { const ll = LL[items[q].page]; if (!ll) continue;
    for (const [lg, { name, id }] of Object.entries(ll)) { if (!name || /["|]/.test(name)) { note("quotes or pipes", `${q} ${name}`); continue; }
      const labels = get(q, "L" + lg), aliases = get(q, "A" + lg);
      if (!labels.length) { outL.push(`${q}|L${lg}|"${name}"`); if (!get(q, "D" + lg).length && series(lg)) outL.push(`${q}|D${lg}|"${DESC[lg](series(lg))}"`); nL++; }
      else if (!labels.some(l => fold(l) === fold(name)) && !aliases.some(a => fold(a) === fold(name))) { outL.push(`${q}|A${lg}|"${name}"`); nA++; }
      if (id && !get(q, "I").includes(id)) { outI.push(`${q}|P6262|"${id}"`); nI++; } } }
  // CREATE blocks: insert after the Len line, from the end of each file so the indices hold
  for (const b of [...blocks].sort((x, y) => y.start - x.start)) { const ll = LL[b.page]; if (!ll) continue; const L = createText[b.f];
    let e = b.start + 1; while (e < L.length && L[e] !== "CREATE") e++; const blk = L.slice(b.start, e), add = [];
    for (const [lg, { name, id }] of Object.entries(ll)) { if (!name || /["|]/.test(name)) continue;
      const lab = blk.find(l => l.startsWith(`LAST|L${lg}|`));
      if (!lab) { add.push(`LAST|L${lg}|"${name}"`); if (!blk.some(l => l.startsWith(`LAST|D${lg}|`)) && series(lg)) add.push(`LAST|D${lg}|"${DESC[lg](series(lg))}"`); }
      else if (fold(lab.slice(lab.indexOf('"'))) !== fold(name) && !blk.includes(`LAST|A${lg}|"${name}"`)) add.push(`LAST|A${lg}|"${name}"`);
      if (id && !blk.includes(`LAST|P6262|"${id}"`)) add.push(`LAST|P6262|"${id}"`); }
    if (add.length) { L.splice(b.start + 2, 0, ...add); inCreate += add.length; touched.add(b.f); } }
  console.log(`${prefix}: items ${qs.length} | CREATE blocks ${blocks.length} | with language pages ${Object.keys(LL).length} | labels ${nL} | aliases ${nA} | page IDs ${nI} | work ${W} (${Object.entries(WLang).map(([k, v]) => k + ":" + v).join(", ")})`); }
console.log(`waiting CREATEs: ${inCreate} lines in ${[...touched].join(", ") || "none"}`);
for (const [k, v] of Object.entries(notes)) console.log(`  ${k} ${v.length}: ${v.slice(0, 6).join("; ")}`);
if (!dry) { for (const f of touched) fs.writeFileSync(new URL(f, BL), createText[f].join("\n"));
  if (outL.length) fs.writeFileSync(new URL(`${T}_fandom-langlinks-names.txt`, BL), ["Names of characters in German, French, Spanish and Italian as the language editions of the franchises' fan wikis title their pages (linked from the English page), as labels or aliases", ...outL].join("\n") + "\n");
  if (outI.length) fs.writeFileSync(new URL(`${T}_fandom-langlinks-page-ids.txt`, BL), ["Fandom article IDs of characters on the German, French, Spanish and Italian editions of the franchises' fan wikis, as the English page links them", ...outI].join("\n") + "\n");
  console.log("written", outL.length, outI.length); }
