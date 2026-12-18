// Italian character names from Il mondo dei doppiatori (antoniogenna.net; Deep Research 2026-12-08,
// `done/Localized_Character_Names_Sources.md`): a series' page (P5099, "anim/bleach") has cast tables PERSONAGGI / original
// voice / Italian voice, the role in capitals ("ICHIGO KUROSAKI", a renamed one with the original in brackets: "GIAMCA
// (YAMCHA)"). Capitals hide the casing, so a role is taken only where it is a character's en label or alias (folded, or with
// the name parts swapped), and the it label is that name as written there; renamed characters are left. it labels (and an it
// description where none) on characters without one, and in the waiting character CREATEs of the same franchise.
//   node genna-names.mjs <series QID> [more] [--dry]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const args = process.argv.slice(2), dry = args.includes("--dry"), SER = args.filter(a => /^Q\d+$/.test(a)); if (!SER.length) throw new Error("series QID?");
const T = new Date().toLocaleDateString("sv-SE"), sleep = ms => new Promise(r => setTimeout(r, ms));
const fold = s => (s || "").normalize("NFKD").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
const swap = s => { const p = (s || "").trim().split(/\s+/); return p.length === 2 ? p[1] + " " + p[0] : null; };
const text = s => s.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const BL = new URL("../_data/QuickStatements/backlog/", import.meta.url);
const out = [], notes = {}, note = (k, v) => (notes[k] ||= []).push(v), forCreate = {};
for (const S of SER) {
  const [info] = await sparql(`SELECT ?id ?it ?en ?fr WHERE { wd:${S} wdt:P5099 ?id . OPTIONAL { wd:${S} rdfs:label ?it FILTER(LANG(?it) = "it") } OPTIONAL { wd:${S} rdfs:label ?en FILTER(LANG(?en) = "en") } OPTIONAL { wd:${S} wdt:P8345 ?fr } }`, { fresh: true });
  if (!info) { note("series without an antoniogenna.net ID", S); continue; }
  const buf = await (await fetch(`https://www.antoniogenna.net/doppiaggio/${info.id}.htm`, { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } })).arrayBuffer(); await sleep(2000);
  // older pages are windows-1252
  let h = new TextDecoder("utf-8").decode(buf); if (/charset=(windows-1252|iso-8859-1)/i.test(h.slice(0, 3000)) || h.includes("�")) h = new TextDecoder("windows-1252").decode(buf);
  if (/Pagina non trovata/.test(h.slice(0, 2000)) && !/PERSONAGGI/.test(h)) { note("page not found", `${S} ${info.id}`); continue; }
  // the role is the first of three cells in a row; "(…)" holds the original name or a note ("da bambino")
  const roles = new Set();
  for (const r of h.matchAll(/<tr[^>]*>\s*<td[^>]*>([\s\S]*?)<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>\s*<td[^>]*>([\s\S]*?)<\/td>\s*<\/tr>/g)) {
    const role = text(r[1]).replace(/\s*\([^)]*\)\s*$/, "").trim(); if (role && role.length < 60 && !/PERSONAGGI|\s\/\s|,/.test(role)) roles.add(role); }
  const fr = info.fr ? info.fr.split("/").pop() : null;
  const C = await sparql(`SELECT DISTINCT ?c ?en ?al ?it ?di WHERE { { ?c wdt:P1441 wd:${S} } ${fr ? `UNION { ?c wdt:P8345 wd:${fr} } UNION { ?c wdt:P1441 ?w . ?w wdt:P8345 wd:${fr} }` : ""}
      ?c wdt:P31/wdt:P279* wd:Q95074 . OPTIONAL { ?c rdfs:label ?en FILTER(LANG(?en) = "en") } OPTIONAL { ?c skos:altLabel ?al FILTER(LANG(?al) = "en") }
      OPTIONAL { ?c rdfs:label ?it FILTER(LANG(?it) = "it") } OPTIONAL { ?c schema:description ?di FILTER(LANG(?di) = "it") } }`, { fresh: true });
  const by = {}, item = {}; const add = (k, q, name) => { if (k) ((by[k] ||= {})[q] = name); };
  for (const b of C) { const q = b.c.split("/").pop(); item[q] ||= { q, en: b.en, it: b.it, di: b.di };
    for (const n of [b.en, b.al]) if (n) { add(fold(n), q, n); add(fold(swap(n)), q, swap(n)); } }
  const works = new Set([S, ...(fr ? [fr] : []), ...(fr ? (await sparql(`SELECT ?w WHERE { ?w wdt:P8345 wd:${fr} }`)).map(b => b.w.split("/").pop()) : [])]);
  const seriesIt = info.it || info.en; let hit = 0, same = 0;
  for (const role of roles) { const m = by[fold(role)];
    if (!m) { (forCreate[fold(role)] ||= []).push({ works, seriesIt }); continue; } const qs = Object.keys(m); if (qs.length > 1) { note("name held by several", `${role}: ${qs.join(" ")}`); continue; }
    const it = item[qs[0]], name = m[qs[0]];
    // an alias shorter than the label (a given name alone: "Gray" for Gray Fullbuster) names the role, not the character
    if (it.en && name.trim().split(/\s+/).length < it.en.trim().split(/\s+/).length) { note("shorter than the en label", `${it.q} ${it.en} / ${name}`); continue; }
    if (it.it) { if (fold(it.it) === fold(name)) same++; else note("has another it label", `${it.q} "${it.it}" / "${name}"`); continue; }
    if (/"/.test(name)) continue;
    out.push(`${it.q}|Lit|"${name}"`); if (!it.di) out.push(`${it.q}|Dit|"personaggio immaginario di ${seriesIt}"`); it.it = name; hit++; }
  console.log(`${S} ${info.en} (antoniogenna ${info.id}): roles ${roles.size} | characters ${Object.keys(item).length} | it labels ${hit} | already the same ${same}`); }
// the waiting CREATEs: a block whose en label is a role of the same franchise gets it as it label
let inCreate = 0; const touched = [];
for (const f of fs.readdirSync(BL).filter(f => /characters-create\.txt$/.test(f))) {
  const L = fs.readFileSync(new URL(f, BL), "utf8").split("\n"); let changed = false;
  for (let i = 0; i < L.length; i++) { const m = L[i].match(/^LAST\|Len\|"(.*)"$/); if (!m) continue; const hits = forCreate[fold(m[1])]; if (!hits || hits.length !== 1) continue;
    let e = i + 1; while (e < L.length && L[e] !== "CREATE") e++; const block = L.slice(i, e);
    if (block.some(l => /^LAST\|Lit\|/.test(l))) continue;
    if (!block.some(l => { const w = l.match(/^LAST\|P(?:1441|8345)\|(Q\d+)/); return w && hits[0].works.has(w[1]); })) continue;
    const hasDi = block.some(l => /^LAST\|Dit\|/.test(l));
    L.splice(i + 1, 0, `LAST|Lit|"${m[1]}"`, ...(hasDi ? [] : [`LAST|Dit|"personaggio immaginario di ${hits[0].seriesIt}"`])); inCreate++; changed = true; }
  if (changed) { touched.push(f); if (!dry) fs.writeFileSync(new URL(f, BL), L.join("\n")); } }
console.log(`waiting CREATEs: it labels ${inCreate} in ${touched.join(", ") || "none"}`);
for (const [k, v] of Object.entries(notes)) console.log(`  ${k} ${v.length}: ${v.slice(0, 6).join("; ")}`);
if (!dry && out.length) { fs.writeFileSync(new URL(`${T}_antoniogenna-character-labels-it.txt`, BL), ["Italian names of characters as Il mondo dei doppiatori lists their dubbed roles, where the role is the character's English name, with Italian descriptions where missing", ...out].join("\n") + "\n"); console.log("written", out.length); }
