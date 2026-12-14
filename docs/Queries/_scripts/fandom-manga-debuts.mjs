// A manga franchise's first appearances from its fan wiki's "manga debut" box field ("[[Chapter 1|Volume 1, Chapter 1]]"):
// P4584 the manga, sourced to the chapter itself (S248 the manga, S792 the chapter), as fandom-char-debuts.mjs does for the wikis
// whose items it reaches (this one also takes the franchise's items by P8345). The anime and game debut fields
// are left: a character with a manga debut came first in the manga (the anime followed it), and episodes have no items.
// The characters: P8345 the franchise or P1441 the manga / anime, without P4584. The page: the item's wiki ID (P6262), else
// its en label as a title (taken only if the page has the field; the ID then goes in beside).
//   node fandom-manga-debuts.mjs <key> [--dry]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs"; import { WIKIS } from "./manga-wikis.mjs";
const CFG = WIKIS[process.argv[2]];
if (!CFG) { console.error("key?"); process.exit(1); }
const dry = process.argv.includes("--dry"), sleep = ms => new Promise(r => setTimeout(r, ms)), UA = { "User-Agent": "wordlists-analysis/1.0 (research script)" };
const PFX = CFG.prefix + ":", PAGE = `https://${CFG.host}/wiki/`;
const rows = await sparql(`SELECT DISTINCT ?i ?l ?fw ?sl WHERE { ?i wikibase:sitelinks ?sl . { ?i wdt:P8345 wd:${CFG.franchise} } UNION { VALUES ?w { wd:${CFG.manga} wd:${CFG.anime} } ?i wdt:P1441 ?w }
    ?i wdt:P31/wdt:P279* wd:Q95074 . FILTER NOT EXISTS { ?i wdt:P4584 [] } OPTIONAL { ?i rdfs:label ?l FILTER(LANG(?l) = "en") }
    OPTIONAL { ?i wdt:P6262 ?fw FILTER(STRSTARTS(?fw, "${PFX}")) } }`, { fresh: true });
const C = {}; for (const b of rows) { const q = b.i.split("/").pop(); (C[q] ||= { q, l: b.l, sl: +b.sl, ids: new Set() }); if (b.fw) C[q].ids.add(b.fw.slice(PFX.length).replace(/_/g, " ")); }
const notes = {}, note = (k, v) => (notes[k] ||= []).push(v);
const want = []; for (const c of Object.values(C)) { if (c.ids.size > 1) { note("several wiki IDs", c.q); continue; } const t = [...c.ids][0] || c.l; if (t) want.push({ ...c, t, byLabel: !c.ids.size }); else note("no label, no ID", c.q); }
const P = {};
for (let k = 0; k < want.length; k += 50) {
  const ts = [...new Set(want.slice(k, k + 50).map(w => w.t))];
  const j = await (await fetch(`https://${CFG.host}/api.php?format=json&action=query&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(ts.join("|"))}`, { headers: UA })).json();
  const red = Object.fromEntries([...(j.query?.normalized || []), ...(j.query?.redirects || [])].map(r => [r.from, r.to]));
  const got = Object.fromEntries(Object.values(j.query?.pages || {}).map(p => [p.title, p.revisions?.[0]?.slots?.main?.["*"] || ""]));
  for (const t of ts) { let x = t; for (let i = 0; red[x] && i < 4; i++) x = red[x]; P[t] = { page: x, w: got[x] || "", redirected: x !== t }; }
  await sleep(400);
}
// a work on the item from before the manga began: the character came from there (Aoko Nakamori: Magic Kaito, 1987, before
// Detective Conan's 1994)
const start = (await sparql(`SELECT (MIN(?t) AS ?d) WHERE { wd:${CFG.manga} wdt:P577|wdt:P580 ?t }`))[0]?.d, earlier = {};
const qs = want.map(w => w.q);
for (let k = 0; k < qs.length; k += 150) for (const b of await sparql(`SELECT ?i (MIN(?t) AS ?d) WHERE { VALUES ?i { ${qs.slice(k, k + 150).map(q => "wd:" + q).join(" ")} } ?i wdt:P1441|wdt:P8345 ?g . ?g wdt:P577|wdt:P580 ?t }
    GROUP BY ?i`, { fresh: true })) if (start && b.d < start) earlier[b.i.split("/").pop()] = b.d.slice(0, 4);
// a namesake by label without any sitelink gives way to one with them (the musical's Charlie Brown, Q63883802, to the strip's)
const top = {}; for (const w of want) if (P[w.t]?.w && w.sl > 0) top[P[w.t].page] = (top[P[w.t].page] || 0) + 1;
for (let i = want.length - 1; i >= 0; i--) { const w = want[i]; if (w.byLabel && !w.sl && top[P[w.t]?.page] === 1) { note("a namesake without sitelinks", `${w.l} (${w.q})`); want.splice(i, 1); } }
const pc = {}; for (const w of want) if (P[w.t]?.w) pc[P[w.t].page] = (pc[P[w.t].page] || 0) + 1;
// `chapterPage`: the field names the chapter by title ("[[The Needs of the Many]]"), its page has the number ("chapter=204 (DBZ
// 10)": the overall one) and says which manga it belongs to (`only`: the manga the anime followed, not Super, whose anime ran ahead, nor the Heroes and film comics)
const CH = {};
if (CFG.chapterPage) { const ts = [...new Set(want.map(w => P[w.t]?.w && (P[w.t].w.match(new RegExp("^\\s*\\|\\s*" + (CFG.field || "manga[ _]debut") + "\\s*=[ \\t]*\"?\\[\\[([^\\]|#]+)", "im")) || [])[1]).filter(Boolean))];
  for (let k = 0; k < ts.length; k += 50) { const j = await (await fetch(`https://${CFG.host}/api.php?format=json&action=query&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(ts.slice(k, k + 50).join("|"))}`, { headers: UA })).json();
    const red = Object.fromEntries([...(j.query?.normalized || []), ...(j.query?.redirects || [])].map(r => [r.from, r.to]));
    const got = Object.fromEntries(Object.values(j.query?.pages || {}).map(p => [p.title, p.revisions?.[0]?.slots?.main?.["*"] || ""]));
    for (const t of ts.slice(k, k + 50)) { let x = t; for (let i = 0; red[x] && i < 4; i++) x = red[x]; const c = got[x] || "";
      CH[t] = { num: (c.match(/^\s*\|\s*chapter\s*=\s*(\d+)/im) || [])[1], skip: CFG.only && !new RegExp(CFG.only).test(c.slice(0, 3000)) }; }
    await sleep(400); } }
const T = new Date().toLocaleDateString("sv-SE"), L = [`${CFG.name}: the ${CFG.strip ? "strip" : "manga chapter"} each character first appeared in, as the franchise's fan wiki states it on the character's page`], out = [];
for (const w of want) {
  const p = P[w.t]; if (!p?.w) { note("no page", w.l || w.q); continue; }
  if (earlier[w.q]) { note("a work before the manga on the item", `${w.l} (${earlier[w.q]})`); continue; }
  if (pc[p.page] > 1) { note("one page, several items", p.page); continue; }
  // (a redirect that only adds the long vowels, "Junpei Hyuga" => "Junpei Hyūga", is the same name)
  const fold = s => s.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase();
  if (w.byLabel && p.redirected && fold(w.t) !== fold(p.page)) { note("by label, a redirect", `${w.l} => ${p.page}`); continue; }
  const v = (p.w.match(new RegExp("^\\s*\\|\\s*" + (CFG.field || "manga[ _]debut") + "\\s*=[ \\t]*(.*)$", "im")) || [])[1]?.trim();
  if (CFG.strip) { if (!v) { note("no field", w.l || w.q); continue; }
    // (a plain date only with "(comic strip)" beside it: "July 20, 1971 (official debut)" hides an earlier one)
    const m = v.match(/^\[\[[^\]|]*comic strips\|([A-Z][a-z]+ \d{1,2}, \d{4})\]\]/) || v.match(/^([A-Z][a-z]+ \d{1,2}, \d{4})\s*<small>\(comic strip\)<\/small>/), d = m && new Date(m[1] + " UTC");
    if (!d || isNaN(d)) { note("not a strip date", `${w.l}: ${v.slice(0, 60)}`); continue; }
    const url = PAGE + encodeURI(p.page.replace(/ /g, "_"));
    L.push(`${w.q}|P4584|${CFG.manga}|S248|${CFG.manga}|S577|+${d.toISOString().slice(0, 10)}T00:00:00Z/11`);
    if (w.byLabel) L.push(`${w.q}|P6262|"${PFX}${p.page.replace(/ /g, "_")}"`);
    out.push(`${w.l} => strip of ${m[1]}${w.byLabel ? " [by label]" : ""}`); continue; }
  if (!v) { note(/^\s*\|\s*anime[ _]debut\s*=[ \t]*\S/im.test(p.w) ? "anime only (no manga debut)" : "no field", w.l || w.q); continue; }
  // "[[Chapter 1|Volume 1, Chapter 1]]", "[[The Heisei Holmes|Chapter 1]]", "[[Centipede|613]]", "234"
  const cp = CFG.chapterPage && CH[(v.match(/\[\[([^\]|#]+)/) || [])[1]];
  if (cp?.skip) { note("a chapter of another manga (Super, Heroes, film comics)", `${w.l}: ${v.slice(0, 50)}`); continue; }
  // (Death Note writes the first ones in words: "[[Chapter One: Boredom]]")
  const WORD = { One: 1, Two: 2, Three: 3, Four: 4, Five: 5, Six: 6, Seven: 7, Eight: 8, Nine: 9, Ten: 10 };
  const wm = v.match(/\bChapter (One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten)\b/);
  const ch = cp ? cp.num : wm ? String(WORD[wm[1]]) : (v.match(/\[\[\s*Chapter\s+(-?\d+)\s*[\]|]/i) || v.match(/\bChapter\s+(-?\d+)\b/i) || v.match(/^\[\[[^\]|]*\|\s*(\d+)\s*\]\]\s*$/) || v.match(/^(\d+)\s*$/) || [])[1];
  if (!ch) { note("field without a chapter", `${w.l}: ${v.slice(0, 60)}`); continue; }
  if (CFG.exclude && new RegExp(CFG.exclude, "i").test(v)) { note("a debut in another work", `${w.l}: ${v.slice(0, 50)}`); continue; }
  const url = PAGE + encodeURI(p.page.replace(/ /g, "_"));
  L.push(`${w.q}|P4584|${CFG.manga}|S248|${CFG.manga}|S792|"${ch}"`);
  if (w.byLabel) L.push(`${w.q}|P6262|"${PFX}${p.page.replace(/ /g, "_")}"`);
  out.push(`${w.l} => chapter ${ch}${w.byLabel ? " [by label]" : ""}`);
}
console.log(`characters ${want.length} | P4584 ${out.length} | ` + Object.entries(notes).map(([k, v]) => `${k} ${v.length}`).join(", "));
for (const o of out.slice(0, 12)) console.log("  + " + o);
for (const [k, v] of Object.entries(notes)) console.log(`  ${k} : ${v.slice(0, 15).join("; ")}`);
if (!dry && out.length) { const f = new URL(`../_data/QuickStatements/backlog/${T}_${process.argv[2]}-${CFG.strip ? "strip" : "manga"}-debuts.txt`, import.meta.url); fs.writeFileSync(f, L.join("\n") + "\n"); console.log("wrote", f.pathname); }
