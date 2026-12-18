// German character names from the Deutsche Synchronkartei (Deep Research 2026-12-08, `done/Localized_Character_Names_Sources.md`:
// the widest German source; a series page /serie/<P4834> lists every dubbed role: original voice, German voice, German role
// name, episodes). A role becomes the de label of the character whose en label or alias it is (folded, or with the two name
// parts swapped: "Mori Kogoro"), where one character of the franchise has it; a renamed character (Case Closed's Jimmy Kudo) is
// left for a join on the original voice actor. Writes de labels (and a de description where none) on characters without one,
// and puts them into the waiting character CREATEs (by their en label) too.
//   node synchronkartei-names.mjs <series QID> [more] [--dry]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const args = process.argv.slice(2), dry = args.includes("--dry"), SER = args.filter(a => /^Q\d+$/.test(a)); if (!SER.length) throw new Error("series QID?");
const T = new Date().toLocaleDateString("sv-SE"), sleep = ms => new Promise(r => setTimeout(r, ms));
const fold = s => (s || "").normalize("NFKD").replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
const swap = s => { const p = (s || "").trim().split(/\s+/); return p.length === 2 ? p[1] + " " + p[0] : null; };
const ent = s => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
// "(1. Stimme)", "(jung)", "(Kind)", "[Ep. 3]": marks of the dub, not of the name
const clean = s => ent(s).replace(/\s*[([][^)\]]*[)\]]\s*$/g, "").replace(/\s*[([][^)\]]*[)\]]\s*$/g, "").trim();
const BL = new URL("../_data/QuickStatements/backlog/", import.meta.url);
const out = [], outVoice = [], notes = {}, note = (k, v) => (notes[k] ||= []).push(v), forCreate = {};
for (const S of SER) {
  const [info] = await sparql(`SELECT ?id ?de ?en ?fr WHERE { wd:${S} wdt:P4834 ?id . OPTIONAL { wd:${S} rdfs:label ?de FILTER(LANG(?de) = "de") } OPTIONAL { wd:${S} rdfs:label ?en FILTER(LANG(?en) = "en") } OPTIONAL { wd:${S} wdt:P8345 ?fr } }`, { fresh: true });
  if (!info) { note("series without a Synchronkartei ID", S); continue; }
  const h = await (await fetch(`https://www.synchronkartei.de/serie/${info.id}`, { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } })).text(); await sleep(2000);
  // a row: <td><a …/darsteller>(original voice)</a></td><td><a …/sprecher>German voice</a></td><td>role</td>
  const roles = new Set(), vaRoles = {};
  for (const r of h.matchAll(/<td>\s*<a href="\/person\/[^"]+\/darsteller">\s*\(([^)<]*)\)\s*<\/a>\s*<\/td>\s*<td><a href="\/person\/[^"]+\/sprecher">[^<]*<\/a><\/td>\s*<td>([^<]+)<\/td>/g)) {
    const role = clean(r[2]); if (!role) continue; (vaRoles[fold(ent(r[1]))] ||= new Set()).add(role); if (!/\s\/\s|,/.test(role)) roles.add(role); }
  // the franchise's characters: in the series, or in any work of its franchise
  const fr = info.fr ? info.fr.split("/").pop() : null;
  const C = await sparql(`SELECT DISTINCT ?c ?en ?al ?de ?dd WHERE { { ?c wdt:P1441 wd:${S} } ${fr ? `UNION { ?c wdt:P8345 wd:${fr} } UNION { ?c wdt:P1441 ?w . ?w wdt:P8345 wd:${fr} }` : ""}
      ?c wdt:P31/wdt:P279* wd:Q95074 . OPTIONAL { ?c rdfs:label ?en FILTER(LANG(?en) = "en") } OPTIONAL { ?c skos:altLabel ?al FILTER(LANG(?al) = "en") }
      OPTIONAL { ?c rdfs:label ?de FILTER(LANG(?de) = "de") } OPTIONAL { ?c schema:description ?dd FILTER(LANG(?dd) = "de") } }`, { fresh: true });
  const by = {}, item = {}; const add = (k, q) => { if (k) (by[k] ||= new Set()).add(q); };
  for (const b of C) { const q = b.c.split("/").pop(); item[q] ||= { q, en: b.en, de: b.de, dd: b.dd };
    for (const n of [b.en, b.al]) if (n) { add(fold(n), q); add(fold(swap(n)), q); } }
  // the franchise's works, so a role goes only into a CREATE block of the same franchise (its P1441 / P8345)
  const works = new Set([S, ...(fr ? [fr] : []), ...(fr ? (await sparql(`SELECT ?w WHERE { ?w wdt:P8345 wd:${fr} }`)).map(b => b.w.split("/").pop()) : [])]);
  const seriesDe = info.de || info.en; let hit = 0, same = 0;
  for (const role of roles) { const qs = by[fold(role)];
    if (!qs) { (forCreate[fold(role)] ||= []).push({ role, seriesDe, works }); continue; } if (qs.size > 1) { note("name held by several", `${role}: ${[...qs].join(" ")}`); continue; }
    const it = item[[...qs][0]];
    if (it.en && role.trim().split(/\s+/).length < it.en.trim().split(/\s+/).length) { note("shorter than the en label", `${it.q} ${it.en} / ${role}`); continue; }
    if (it.de) { if (it.de === role) same++; else note("has another de label", `${it.q} "${it.de}" / "${role}"`); continue; }
    if (/"/.test(role)) continue;
    out.push(`${it.q}|Lde|"${role}"`); if (!it.dd) out.push(`${it.q}|Dde|"fiktive Figur aus ${seriesDe}"`); it.de = role; hit++; }
  // a renamed character (Ruffy for Luffy): by the original voice, where the voice speaks one role on the page and is the voice
  // actor (P725) of one character of the franchise
  const V = await sparql(`SELECT DISTINCT ?c ?val WHERE { { ?c wdt:P1441 wd:${S} } ${fr ? `UNION { ?c wdt:P8345 wd:${fr} } UNION { ?c wdt:P1441 ?w . ?w wdt:P8345 wd:${fr} }` : ""}
      ?c wdt:P725 ?va . ?va rdfs:label ?val FILTER(LANG(?val) = "en") }`, { fresh: true });
  const byVa = {}; for (const b of V) (byVa[fold(b.val)] ||= new Set()).add(b.c.split("/").pop());
  let voice = 0;
  for (const [va, rs] of Object.entries(vaRoles)) { if (rs.size !== 1 || byVa[va]?.size !== 1) continue; const role = [...rs][0], q = [...byVa[va]][0], it = item[q];
    if (!it || it.de || by[fold(role)] || /\s\/\s|,|"/.test(role)) continue;
    outVoice.push(`${q}|Lde|"${role}"`); if (!it.dd) outVoice.push(`${q}|Dde|"fiktive Figur aus ${seriesDe}"`); note("by voice", `${q} ${it.en} => ${role}`); it.de = role; voice++; }
  console.log(`${S} ${info.en} (Synchronkartei ${info.id}): roles ${roles.size} | characters ${Object.keys(item).length} | de labels ${hit} | already the same ${same} | by voice ${voice}`); }
// the waiting CREATEs: a block whose en label is a role gets the de label (only where the role is unmatched above, so no item has it)
let inCreate = 0; const touched = [];
for (const f of fs.readdirSync(BL).filter(f => /characters-create\.txt$/.test(f))) {
  const L = fs.readFileSync(new URL(f, BL), "utf8").split("\n"); let changed = false;
  for (let i = 0; i < L.length; i++) { const m = L[i].match(/^LAST\|Len\|"(.*)"$/); if (!m) continue; const hits = forCreate[fold(m[1])]; if (!hits || hits.length !== 1) continue;
    let e = i + 1; while (e < L.length && L[e] !== "CREATE") e++; const block = L.slice(i, e);
    if (block.some(l => /^LAST\|Lde\|/.test(l))) continue;
    if (!block.some(l => { const w = l.match(/^LAST\|P(?:1441|8345)\|(Q\d+)/); return w && hits[0].works.has(w[1]); })) continue;
    const hasDd = block.some(l => /^LAST\|Dde\|/.test(l));
    L.splice(i + 1, 0, `LAST|Lde|"${hits[0].role}"`, ...(hasDd ? [] : [`LAST|Dde|"fiktive Figur aus ${hits[0].seriesDe}"`])); inCreate++; changed = true; }
  if (changed) { touched.push(f); if (!dry) fs.writeFileSync(new URL(f, BL), L.join("\n")); } }
console.log(`waiting CREATEs: de labels ${inCreate} in ${touched.join(", ") || "none"}`);
for (const [k, v] of Object.entries(notes)) console.log(`  ${k} ${v.length}: ${v.slice(0, k === "by voice" ? 60 : 6).join("; ")}`);
if (!dry && out.length && !args.includes("--voice-only")) { fs.writeFileSync(new URL(`${T}_synchronkartei-character-labels-de.txt`, BL), ["German names of characters as the Deutsche Synchronkartei lists their dubbed roles, where the role is the character's English name, with German descriptions where missing", ...out].join("\n") + "\n"); console.log("written", out.length); }
if (!dry && outVoice.length) { fs.writeFileSync(new URL(`${T}_synchronkartei-character-labels-de-by-voice.txt`, BL), ["German names of characters as the Deutsche Synchronkartei lists their dubbed roles, matched by the original voice actor, with German descriptions where missing", ...outVoice].join("\n") + "\n"); console.log("written by voice", outVoice.length); }
