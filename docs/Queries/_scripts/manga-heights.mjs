// A character's height (P2048) as the manga itself gives it: the box's height field with one value in cm and a footnote that
// names a volume of the manga (its character profile or bonus pages), on the wikis that cite that way (Deep Research
// 2026-12-08, `done/Official_Character_Profiles_Sources.md`: no official web pages, the databooks have no items; the volumes
// are the primary source). Left: approximate values ("Over 190 cm"), two values (Ichigo before and after the time skip),
// footnotes to databooks or fanbooks. Used by fandom-manga-create.mjs for its CREATEs; run alone it writes the heights of the
// characters Wikidata has (by the wiki's ID P6262, else a unique en label among the franchise's characters).
//   node manga-heights.mjs <key> [--dry]
import "./ua.mjs"; import fs from "node:fs"; import { pathToFileURL } from "node:url"; import { sparql } from "./wd.mjs"; import { WIKIS } from "./manga-wikis.mjs";
// per wiki, the footnote that names a volume: MHA {{Ref|vol=8|Omake}}, JJK {{Ref|vol=1|Profile}}, Bleach {{Qref|vol=51|page=189}}
const REF = { mha: /\{\{Ref\|vol=(\d+)/i, jjk: /\{\{Ref\|vol=(\d+)/i, bleach: /\{\{Qref\|[^}]*?\bvol=(\d+)(?:[^}]*?\bpage=(\d+))?/i };
export const heightOf = (key, w) => { const re = REF[key]; if (!re) return null;
  const f = (w.match(/^\s*\|\s*height\s*=(.*)$/im) || [])[1]; if (!f) return null;
  const cms = [...f.matchAll(/(\d+(?:\.\d+)?)\s*cm\b/g)]; if (cms.length !== 1 || /over|almost|about|approx|around|~|<br|formerly|\bor\b/i.test(f)) return null;
  const r = f.match(re); if (!r) return null; return { cm: cms[0][1], vol: r[1], pg: r[2] || null }; };
// the lines: value in centimetres (Q174728), sourced to the manga's volume (P478) and page (P304), the wiki page beside
export const heightLines = (subj, h, manga, url, T) => `${subj}|P2048|${h.cm}U174728|S248|${manga}|S478|"${h.vol}"${h.pg ? `|S304|"${h.pg}"` : ""}|S854|"${url}"|S813|+${T}T00:00:00Z/11`;
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const KEY = process.argv[2], CFG = WIKIS[KEY], dry = process.argv.includes("--dry"); if (!CFG || !REF[KEY]) throw new Error(`key? (${Object.keys(REF).join(", ")})`);
  const T = new Date().toLocaleDateString("sv-SE"), PFX = CFG.prefix + ":", H = { "User-Agent": "wordlists-analysis/1.0 (research script)" };
  const api = async q => (await fetch(`https://${CFG.host}/api.php?format=json&${q}`, { headers: H })).json();
  const titles = []; for (const cat of [CFG.cat || "Category:Characters"].flat()) { let c = "";
    do { const j = await api(`action=query&list=categorymembers&cmtitle=${encodeURIComponent(cat)}&cmlimit=500&cmnamespace=0${c}`); titles.push(...j.query.categorymembers.map(m => m.title)); c = j.continue ? "&" + new URLSearchParams(j.continue) : ""; } while (c); }
  const found = [];
  for (let k = 0; k < titles.length; k += 50) { const j = await api(`action=query&prop=revisions&rvprop=content&rvsection=0&titles=${encodeURIComponent(titles.slice(k, k + 50).join("|"))}`);
    for (const p of Object.values(j.query.pages)) { const h = heightOf(KEY, p.revisions?.[0]?.["*"] || ""); if (h) found.push({ page: p.title, ...h }); } }
  // items: by the wiki's ID, else a unique en label among the franchise's characters; one with a height already is left
  const byId = {}, byL = {}, has = new Set();
  for (const b of await sparql(`SELECT ?i ?v ?l ?h WHERE { { ?i wdt:P6262 ?v FILTER(STRSTARTS(?v, "${PFX}")) } UNION { { ?i wdt:P1441 wd:${CFG.manga} } UNION { ?i wdt:P8345 wd:${CFG.franchise} } ?i wdt:P31/wdt:P279* wd:Q95074 ; rdfs:label ?l FILTER(LANG(?l) = "en") }
      OPTIONAL { ?i wdt:P2048 ?h } }`, { fresh: true })) { const q = b.i.split("/").pop(); if (b.v) byId[b.v.slice(PFX.length).replace(/_/g, " ")] = q; if (b.l) (byL[b.l] ||= new Set()).add(q); if (b.h) has.add(q); }
  const L = [`${CFG.name}: the height of characters as the manga's volumes give it (character profiles, bonus pages), from the franchise's fan wiki that cites them`], notes = {};
  for (const f of found) { const q = byId[f.page] || (byL[f.page.replace(/\s*\([^)]*\)$/, "")]?.size === 1 ? [...byL[f.page.replace(/\s*\([^)]*\)$/, "")]][0] : null);
    const k = !q ? "no item" : has.has(q) ? "has a height" : "added"; (notes[k] ||= []).push(f.page); if (k !== "added") continue;
    L.push(heightLines(q, f, CFG.manga, `https://${CFG.host}/wiki/` + encodeURI(f.page.replace(/ /g, "_")), T)); }
  console.log(`${KEY}: pages ${titles.length} | a height with a volume ${found.length} | ` + Object.entries(notes).map(([k, v]) => `${k} ${v.length}`).join(", "));
  if (!dry && L.length > 1) { fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_${KEY}-character-heights.txt`, import.meta.url), L.join("\n") + "\n"); console.log("written"); } }
