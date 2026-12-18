// The names the dubbed American Sesame Street characters carry in the German, French, Spanish, Latin American and Italian
// versions, from the Muppet Wiki pages of those versions (Deep Research 2026-12-09, `done/Sesame_Street_Localized_Names_Sources.md`):
// Sesamstrasse and 1, Rue Sésame have an "English Name | local name" table, Barrio Sésamo a list "English: Spanish", Plaza
// Sésamo and Sesamo Apriti voice lists with the local name in brackets. The English cell links the character's Muppet Wiki
// page, which the item names in P6262 ("muppet:Ernie"). The co-productions' own characters (Samson, Toccata, Abelardo) are
// not in these lists, so they cannot be mistaken for the American ones they stand beside.
// A name becomes the label where the item has none in that language (pending batches counted), else an alias. Italian: aliases
// only, the list is the 1978 dub's and today's Italian names are not attested by it.
//   node muppet-coproduction-names.mjs [--dry]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const dry = process.argv.includes("--dry"), T = new Date().toLocaleDateString("sv-SE"), H = { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" };
const DESC = { de: "Figur aus der Sesamstraße", fr: "personnage de Sesame Street", es: "personaje de Sesame Street", "es-419": "personaje de Sesame Street", it: "personaggio di Sesame Street" };
const PAGES = [["Sesamstrasse", "de", "table"], ["1, Rue Sésame", "fr", "table"], ["Barrio Sésamo", "es", "list"], ["Plaza Sésamo", "es-419", "voices"], ["Sesamo Apriti", "it", "voices"]];
const link = s => s.match(/\[\[([^\]|#]+)/)?.[1]?.trim();
const shown = s => s.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/<[^>]+>/g, " ").trim();
// "Elma (female)", "Belinda (initially); Aurora (Third Series onwards)", "La Jaca Paca (jaca means pony), later changed to Fred"
// a cell's forms; old ones ("(originally)", "(initially)") go last so the current one becomes the label
const names = cell => { const now = [], old = [], alt = [];
  for (const part of cell.replace(/<\/?small>/g, "").split(/<br\s*\/?>/)) { const p = shown(part);
    if (/^\(\s*(originally|initially)\s*\)$/.test(p)) { if (now.length) old.push(now.pop()); continue; }
    // "(sometimes, Vampirouette)", "(Lhorrible in some books)": further forms; other bracketed notes ("(literally …)") are no names
    if (p.startsWith("(")) { const m = p.match(/^\((?:sometimes, )?(.+?)(?:\s+in some books)?\)$/); if (m && /sometimes|in some books/.test(p)) alt.push(m[1].trim()); continue; }
    // "named after quizmaster Robert Lembke": a note, names start with a capital
    if (/^[a-z]/.test(p)) continue;
    for (const x of p.split(/;| \/ |, later changed to /)) { const n = x.replace(/\([^)]*\)/g, "").replace(/&nbsp;?/g, "").replace(/\s+/g, " ").trim(); if (!n) continue;
      (/\((originally|initially)\)/.test(x) ? old : now).push(n); } }
  return [...now, ...alt, ...old]; };
const rows = [];
for (const [page, lang, kind] of PAGES) {
  const j = await (await fetch(`https://muppet.fandom.com/api.php?action=parse&format=json&prop=wikitext&page=${encodeURIComponent(page)}`, { headers: H })).json();
  const w = j.parse.wikitext["*"], src = `https://muppet.fandom.com/wiki/${encodeURIComponent(page.replace(/ /g, "_"))}`;
  if (kind === "table") { const sec = w.split(/==Character Translations and Voices==/)[1].split(/\n==[^=]/)[0]; let carry = null;
    for (const r of sec.split(/\n\|-/).slice(1)) { const cells = r.split("\n").filter(l => /^\|(?![-}])/.test(l)).flatMap(l => l.slice(1).split("||")).map(c => c.trim());
      if (!cells.length) continue;
      // colspan="2" over English and local name: the name is unchanged; colspan="4": a heading; no link: a group ("Various monsters")
      const span = cells[0].match(/^colspan="?(\d)"?\s*\|(.*)$/); if (span) { if (span[1] === "2" && link(span[2])) rows.push({ en: link(span[2]), lang, names: [shown(span[2])], src }); carry = null; continue; }
      for (let c = 0; c < cells.length; c++) cells[c] = cells[c].replace(/^rowspan="?\d+"?\s*\|/, "").trim();
      // a row under a rowspan English cell holds only the local name and voice ("Elmo (male)" below "Elma (female)")
      const en = cells.length >= 3 || /^\[\[/.test(cells[0]) && cells.length >= 2 ? link(cells[0]) : null;
      if (en) carry = en; const local = en ? cells[1] : cells[0]; if (!carry || !local) continue;
      rows.push({ en: carry, lang, names: names(local), src }); } }
  if (kind === "list") for (const m of w.split(/==Spanish names for American Muppets==/)[1].split(/\n==[^=]/)[0].matchAll(/^\*+\s*(\[\[[^\]]+\]\])\s*:\s*(.+)$/gm))
    rows.push({ en: link(m[1]), lang, names: names(m[2].replace(/\s*\(".*$/, "")), src });
  if (kind === "voices") { const sec = lang === "it" ? w.split(/===Sesamo Apriti===/)[1].split(/\n==/)[0] : w.split(/==Spanish Voices==/)[1].split(/\n==[^=]/)[0];
    for (const l of sec.split("\n")) { if (/\(\?\)/.test(l)) continue;
      // es-419 ":[[Bert]] ([[International Bert|Beto]]): …"; it "*Ernesto ([[Ernie]]): …"
      let m = l.match(/^:\s*(\[\[[^\]]+\]\]|[^([]+?)\s*\(([^)]+)\)\s*:/); if (m && lang === "es-419") { const en = link(m[1]) || m[1].trim(); rows.push({ en, lang, names: names(m[2]), src }); continue; }
      m = l.match(/^\*\s*([^([*]+?)\s*\((\[\[[^\]]+\]\])\)\s*:/); if (m && lang === "it") rows.push({ en: link(m[2]), lang, names: names(m[1]), src }); } } }
// Muppet Wiki titles => items, after the wiki's redirects ("International Elmo" => "Elmo")
const titles = [...new Set(rows.map(r => r.en))], canon = {};
for (let k = 0; k < titles.length; k += 50) { const j = await (await fetch(`https://muppet.fandom.com/api.php?action=query&format=json&redirects=1&titles=${encodeURIComponent(titles.slice(k, k + 50).join("|"))}`, { headers: H })).json();
  const to = {}; for (const r of [...(j.query.normalized || []), ...(j.query.redirects || [])]) to[r.from] = r.to;
  for (const t of titles.slice(k, k + 50)) { let c = t; while (to[c]) c = to[c]; canon[t] = c; } }
const ids = [...new Set(Object.values(canon))].map(t => `"muppet:${t.replace(/ /g, "_")}"`);
const item = {}; for (const b of await sparql(`SELECT ?i ?v WHERE { VALUES ?v { ${ids.join(" ")} } ?i wdt:P6262 ?v }`, { fresh: true })) item[b.v.slice(7).replace(/_/g, " ")] = b.i.split("/").pop();
// most characters have no Muppet Wiki ID on Wikidata: the franchise's characters by en label or enwiki title, where one matches
const byName = {}; for (const b of await sparql(`SELECT DISTINCT ?i ?n WHERE { { ?i wdt:P1441 wd:Q155629 } UNION { ?i wdt:P8345 wd:Q106804572 } { ?i rdfs:label ?n FILTER(LANG(?n) = "en") } UNION { ?s schema:about ?i ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?n } }`, { fresh: true }))
  (byName[b.n] ||= new Set()).add(b.i.split("/").pop());
const idsOut = ["Sesame Street characters: their Muppet Wiki article (Fandom article ID), matched by name"];
for (const t of new Set(Object.values(canon))) { if (item[t]) continue; const c = byName[t] || byName[t.replace(/ \(Sesame Street\)$/, "")];
  if (c?.size !== 1) continue; const q = [...c][0]; if (Object.values(item).includes(q)) continue; item[t] = q; idsOut.push(`${q}|P6262|"muppet:${t.replace(/ /g, "_")}"`); }
const Q = [...new Set(Object.values(item))], LG = Object.keys(DESC);
const lab = await sparql(`SELECT ?i ?k ?t (LANG(?t) AS ?lg) WHERE { VALUES ?i { ${Q.map(q => "wd:" + q).join(" ")} } { ?i rdfs:label ?t BIND("L" AS ?k) } UNION { ?i schema:description ?t BIND("D" AS ?k) } UNION { ?i skos:altLabel ?t BIND("A" AS ?k) } FILTER(LANG(?t) IN (${LG.map(l => `"${l}"`).join(",")})) }`, { fresh: true });
const on = {}; for (const b of lab) (on[`${b.i.split("/").pop()}|${b.k}${b.lg}`] ||= []).push(b.t);
const QS = new URL("../_data/QuickStatements/", import.meta.url);
for (const dir of ["", "labels/", "backlog/", "checking/", "importing/"]) { const d = new URL(dir, QS); if (!fs.existsSync(d)) continue;
  for (const f of fs.readdirSync(d).filter(f => f.endsWith(".txt"))) for (const m of fs.readFileSync(new URL(f, d), "utf8").matchAll(/^(Q\d+)\|([LDA])([a-z-]+)\|"(.*)"$/gm)) (on[`${m[1]}|${m[2]}${m[3]}`] ||= []).push(m[4]); }
const out = ["Sesame Street: the names of the American characters in the German, French, Spanish, Latin American and Italian versions, from Muppet Wiki's pages on those versions"];
const notes = [], seen = new Set();
for (const r of rows) { const q = item[canon[r.en]]; if (!q) { notes.push(`no item: ${r.en} (${r.lang} ${r.names.join(" / ")})`); continue; }
  for (const [i, n] of r.names.entries()) { const key = `${q}|${r.lang}|${n}`; if (seen.has(key)) continue; seen.add(key);
    const L = on[`${q}|L${r.lang}`] || [], A = on[`${q}|A${r.lang}`] || [];
    if (L.includes(n) || A.includes(n)) continue;
    if (!L.length && i === 0 && r.lang !== "it") { out.push(`${q}|L${r.lang}|"${n}"`); (on[`${q}|L${r.lang}`] ||= []).push(n);
      if (!(on[`${q}|D${r.lang}`] || []).length) { const d = r.lang === "es-419" && on[`${q}|Des`]?.[0] || DESC[r.lang]; out.push(`${q}|D${r.lang}|"${d}"`); on[`${q}|D${r.lang}`] = [d]; } }
    else { out.push(`${q}|A${r.lang}|"${n}"`); (on[`${q}|A${r.lang}`] ||= []).push(n); } } }
console.log(`rows ${rows.length} | items ${Q.length} | lines ${out.length - 1} | Muppet Wiki IDs ${idsOut.length - 1}`); for (const n of notes) console.log("  " + n);
if (dry) console.log(out.slice(1).join("\n"));
else { fs.writeFileSync(new URL(`backlog/${T}_sesame-coproduction-names.txt`, QS), out.join("\n") + "\n");
  fs.writeFileSync(new URL(`backlog/${T}_sesame-muppet-wiki-ids.txt`, QS), idsOut.join("\n") + "\n"); console.log("written"); }
