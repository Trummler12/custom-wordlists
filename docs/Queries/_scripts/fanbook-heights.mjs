// Height (P2048) and weight (P2067) of characters as an official fan book gives them, where the franchise's fan wiki cites the
// book (and its page) in the box: Reborn {{KHRRef|book|vongola77|page=20}}, Hunter × Hunter "Hunter's Guide … (pg. 18)",
// Dr. Stone {{Ref|f|14}}, Vinland Saga "VS Official Guidebook, p. 36", Death Note "From [[Death Note 13: How to Read]]" (no
// page). The counterpart of manga-heights.mjs (which takes the manga's volumes); the books are the items
// manga-fanbooks-create.mjs made, found by their ISBN (P212), so this runs after that CREATE is in. One value in cm or kg
// with the book's footnote; approximate or several values are left, as is an item with a value already.
//   node fanbook-heights.mjs <keys…> [--dry]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs"; import { WIKIS } from "./manga-wikis.mjs";
const BOOK = {
  reborn: { isbn: "978-4-08-874196-3", re: /\{\{KHRRef\|book\|vongola77(?:\|page=(\d+))?/i },
  hxh: { isbn: "978-4-08-873701-0", re: /Hunter's Guide[^<]*?(?:\(p(?:g|age)?\.?\s*(\d+)\)|$)/i },
  drstone: { isbn: "978-4-08-883248-7", re: /\{\{Ref\|f\|(\d+)(?:-\d+)?\}\}/i },
  vinland: { isbn: "978-4-06-516384-9", re: /VS Official Guidebook[^<]*?(?:p\.\s*(\d+)|$)/i },
  deathnote: { isbn: "978-4-08-874095-9", re: /Death Note 13: How to Read/i },
};
const FIELDS = [["height", "P2048", "cm", "U174728"], ["weight", "P2067", "kg", "U11570"]];
const args = process.argv.slice(2), dry = args.includes("--dry"), KEYS = args.filter(a => !a.startsWith("--"));
const T = new Date().toLocaleDateString("sv-SE"), H = { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" }, sleep = ms => new Promise(r => setTimeout(r, ms));
const L = ["Height and weight of manga characters as the official fan books give them (book and page), from the fan wikis that cite them"], sum = [];
for (const KEY of KEYS) { const CFG = WIKIS[KEY], B = BOOK[KEY]; if (!CFG || !B) throw new Error(`key? (${Object.keys(BOOK).join(", ")})`);
  const s = await (await fetch(`https://www.wikidata.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(`haswbstatement:P212=${B.isbn}`)}&format=json`, { headers: H })).json();
  const book = s.query.search.length === 1 ? s.query.search[0].title : null; if (!book && !dry) { console.log(`${KEY}: the book ${B.isbn} has no item yet`); continue; }
  const api = async q => { for (let i = 0; i < 5; i++) { const t = await (await fetch(`https://${CFG.host}/api.php?format=json&${q}`, { headers: H })).text(); try { return JSON.parse(t); } catch { await sleep(10000 * (i + 1)); } } };
  const titles = []; for (const cat of [CFG.cat || "Category:Characters"].flat()) { let c = "";
    do { const j = await api(`action=query&list=categorymembers&cmtitle=${encodeURIComponent(cat)}&cmlimit=500&cmnamespace=0${c}`); titles.push(...j.query.categorymembers.map(m => m.title)); c = j.continue ? "&" + new URLSearchParams(j.continue) : ""; } while (c); }
  const found = [];
  for (let k = 0; k < titles.length; k += 50) { const j = await api(`action=query&prop=revisions&rvprop=content&titles=${encodeURIComponent(titles.slice(k, k + 50).join("|"))}`); await sleep(500);
    for (const p of Object.values(j.query.pages)) { const w = p.revisions?.[0]?.["*"] || ""; if (!w) continue;
      // a named footnote is defined once (often at its first use) and reused as <ref name=x/>
      const named = {}; for (const m of w.matchAll(/<ref\s+name\s*=\s*"?([^">\/]+?)"?\s*>([\s\S]*?)<\/ref>/gi)) named[m[1].trim()] ||= m[2];
      for (const [fld, prop, unit, U] of FIELDS) { const f = (w.match(new RegExp(`^\\s*\\|\\s*${fld}\\s*=(.*)$`, "im")) || [])[1]; if (!f) continue;
        const v = [...f.matchAll(new RegExp(`(\\d+(?:\\.\\d+)?)\\s*${unit}\\b`, "g"))]; if (v.length !== 1 || /over|almost|about|approx|around|~|<br|formerly|\bor\b|teik|→/i.test(f)) continue;
        const refs = [...f.matchAll(/<ref(?:\s+name\s*=\s*"?([^">\/]+?)"?\s*)?(?:\/>|>([\s\S]*?)<\/ref>)/gi)].map(m => m[2] ?? named[m[1]?.trim()] ?? "");
        const hit = [f, ...refs].map(x => x.match(B.re)).find(Boolean); if (!hit) continue;
        found.push({ page: p.title, prop, val: v[0][1], U, pg: hit[1] || null }); } } }
  const byId = {}, byL = {}, has = {}, PFX = CFG.prefix + ":";
  for (const b of await sparql(`SELECT ?i ?v ?l ?h ?w WHERE { { ?i wdt:P6262 ?v FILTER(STRSTARTS(?v, "${PFX}")) } UNION { { ?i wdt:P1441 wd:${CFG.manga} } UNION { ?i wdt:P8345 wd:${CFG.franchise} } ?i wdt:P31/wdt:P279* wd:Q95074 ; rdfs:label ?l FILTER(LANG(?l) = "en") }
      OPTIONAL { ?i wdt:P2048 ?h } OPTIONAL { ?i wdt:P2067 ?w } }`, { fresh: true })) { const q = b.i.split("/").pop();
    if (b.v) byId[b.v.slice(PFX.length).replace(/_/g, " ")] = q; if (b.l) (byL[b.l] ||= new Set()).add(q); if (b.h) (has[q] ||= new Set()).add("P2048"); if (b.w) (has[q] ||= new Set()).add("P2067"); }
  const notes = {};
  for (const f of found) { const bare = f.page.replace(/\s*\([^)]*\)$/, ""), q = byId[f.page] || (byL[bare]?.size === 1 ? [...byL[bare]][0] : null);
    const k = !q ? "no item" : has[q]?.has(f.prop) ? "has a value" : "added"; (notes[`${f.prop} ${k}`] ||= []).push(f.page); if (k !== "added") continue;
    L.push(`${q}|${f.prop}|${f.val}${f.U}|S248|${book || "BOOK"}${f.pg ? `|S304|"${f.pg}"` : ""}|S854|"https://${CFG.host}/wiki/${encodeURI(f.page.replace(/ /g, "_"))}"|S813|+${T}T00:00:00Z/11`); }
  sum.push(`${KEY} (book ${book || "none yet"}): pages ${titles.length} | values with the book ${found.length} | ` + Object.entries(notes).map(([k, v]) => `${k} ${v.length}`).join(", ")); }
for (const s of sum) console.log(s);
if (!dry && L.length > 1) { fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_fanbook-character-heights.txt`, import.meta.url), L.join("\n") + "\n"); console.log("written", L.length - 1); }
