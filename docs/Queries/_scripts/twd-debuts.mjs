// The Walking Dead: first appearances from the Walking Dead Wiki, which splits a character by medium: "Rick Grimes (Comic
// Universe)" with `comicfirst` ("[[Issue 1]]"), "Rick Grimes (TV Universe)" with `tvfirst` ("[[Days Gone Bye]]"). The earlier of
// the two by date (an issue page's `date`, an episode's P577): the comic as P4584 the comic series sourced to the issue (S248
// the series, S433 the issue), as the manga debuts are sourced to the chapter; the episode as its item. Sourced to the wiki page the field stands on.
// The Wikidata IDs still name the old "(Comic Series)" / "(TV Series)" pages, gone since the wiki's move to "Universe": the
// batch moves them (new ID, old one removed) for the items it touches.
//   node twd-debuts.mjs [--dry]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const HOST = "walkingdead.fandom.com", PFX = "walkingdead:", COMIC = "Q340181", TV = "Q232737";
const dry = process.argv.includes("--dry"), sleep = ms => new Promise(r => setTimeout(r, ms)), UA = { "User-Agent": "wordlists-analysis/1.0 (research script)" };
const get = async titles => { const out = {};
  for (let k = 0; k < titles.length; k += 50) { const ts = titles.slice(k, k + 50);
    const j = await (await fetch(`https://${HOST}/api.php?format=json&action=query&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(ts.join("|"))}`, { headers: UA })).json();
    const red = Object.fromEntries([...(j.query?.normalized || []), ...(j.query?.redirects || [])].map(r => [r.from, r.to]));
    const got = Object.fromEntries(Object.values(j.query?.pages || {}).map(p => [p.title, p.revisions?.[0]?.slots?.main?.["*"] || ""]));
    for (const t of ts) { let x = t; for (let i = 0; red[x] && i < 4; i++) x = red[x]; out[t] = { page: x, w: got[x] || "" }; } await sleep(400); }
  return out; };
const rows = await sparql(`SELECT DISTINCT ?i ?l ?fw WHERE { ?i wdt:P8345 wd:Q3177580 ; wdt:P31/wdt:P279* wd:Q95074 . FILTER NOT EXISTS { ?i wdt:P4584 [] }
    ?i rdfs:label ?l FILTER(LANG(?l) = "en") OPTIONAL { ?i wdt:P6262 ?fw FILTER(STRSTARTS(?fw, "${PFX}")) } }`, { fresh: true });
const C = {}; for (const b of rows) { const q = b.i.split("/").pop(); (C[q] ||= { q, l: b.l, ids: new Set() }); if (b.fw) C[q].ids.add(b.fw.slice(PFX.length).replace(/_/g, " ")); }
// the base name: from an old ID ("Rick Grimes (Comic Series)" => "Rick Grimes"), else the label
for (const c of Object.values(C)) { const base = [...c.ids].map(t => t.replace(/ \((Comic|TV) (Series|Universe)\)$/, "")); c.base = base[0] || c.l; }
// the comic page's name varies ("Bob Stookey (Comic Universe)", "Carol (Comic Series)"): full name and first name, both endings
const variants = c => [...new Set([c.base, c.base.split(" ")[0]])].flatMap(n => [n + " (Comic Universe)", n + " (Comic Series)"]);
const titles = Object.values(C).flatMap(c => [...variants(c), c.base + " (TV Universe)", ...c.ids]);
const P = await get(titles);
const field = (w, f) => (w.match(new RegExp("^\\s*\\|\\s*" + f + "\\s*=[ \\t]*(.*)$", "im")) || [])[1]?.trim();
const link = v => v && (v.match(/\[\[([^\]|#]+)/) || [])[1]?.trim();
// the newer pages call the field `comicfirst`, the older "(Comic Series)" ones `first`
const cfirst = w => field(w, "comicfirst") || field(w, "first");
// a TV page names its comic counterpart in its hatnote ("her [[Alpha (Comic Series)|Comic Series]] counterpart"): read that too
const counter = w => (w.match(/\[\[([^\]|#]+\((?:Comic) (?:Series|Universe)\))/) || [])[1];
const more = Object.values(C).map(c => P[c.base + " (TV Universe)"]?.w).filter(Boolean).map(counter).filter(t => t && !P[t]);
Object.assign(P, await get([...new Set(more)]));
const issues = new Set(), eps = new Set();
for (const c of Object.values(C)) {
  const tp = P[c.base + " (TV Universe)"], ct = tp?.w && counter(tp.w);
  const cp = [...variants(c), ct].filter(Boolean).map(t => P[t]).find(p => p?.w && cfirst(p.w));
  c.comic = cp?.w && link(cfirst(cp.w)); c.cpage = cp?.page; c.tv = tp?.w && link(field(tp.w, "tvfirst")); c.tpage = tp?.page;
  // a counterpart named but not read: the comic may be earlier, so no TV debut either
  c.unsure = !cp && !!ct;
  if (c.comic) issues.add(c.comic); if (c.tv) eps.add(c.tv); }
// issue dates from the issue pages ("date = October 22, 2014<br>…": the first)
const IP = await get([...issues]), idate = {};
for (const t of issues) { const v = field(IP[t]?.w || "", "date"); const d = v && new Date(v.split(/<br|\n/)[0].replace(/''|\{\{[^}]*\}\}/g, "").trim() + " UTC"); if (d && !isNaN(d)) idate[t] = d.toISOString().slice(0, 10); }
// episodes: items of the TV series by en label, with their date ("Days Gone Bye (TV Series)": the wiki's bracket off)
const E = {}, ep0 = t => t.replace(/ \(TV Series\)$/, "");
for (const b of await sparql(`SELECT ?l ?e (MIN(?t) AS ?d) WHERE { VALUES ?l { ${[...eps].map(t => JSON.stringify(ep0(t)) + "@en").join(" ")} } ?e rdfs:label ?l ; wdt:P179 wd:${TV} . OPTIONAL { ?e wdt:P577 ?t } } GROUP BY ?l ?e`, { fresh: true }))
  (E[b.l] ||= []).push({ q: b.e.split("/").pop(), d: b.d?.slice(0, 10) });
const T = new Date().toLocaleDateString("sv-SE"), L = ["The Walking Dead: the comic issue or episode each character first appeared in, as the Walking Dead Wiki states it on the character's pages"];
const notes = {}, note = (k, v) => (notes[k] ||= []).push(v), out = [];
const url = p => `https://${HOST}/wiki/` + encodeURI(p.replace(/ /g, "_"));
for (const c of Object.values(C)) {
  if (c.ids.size > 2) { note("more than two wiki IDs", c.l); continue; }
  const num = c.comic && (c.comic.match(/^Issue (\d+)$/) || [])[1];
  const ep = c.tv && E[ep0(c.tv)]?.length === 1 ? E[ep0(c.tv)][0] : null;
  if (c.comic && !num) note("comic debut not an issue", `${c.l}: ${c.comic}`);
  if (c.tv && !ep) note("episode without one item", `${c.l}: ${c.tv}`);
  const cd = num && idate[c.comic], td = ep?.d;
  if (num && !cd) { note("issue without a date", `${c.l}: ${c.comic}`); continue; }
  if (c.unsure) { note("comic counterpart without a readable field", c.l); continue; }
  if (!num && !ep) { note(c.comic || c.tv ? "debut not usable" : "no page with the field", c.l); continue; }
  const useComic = num && (!td || cd <= td);
  if (useComic) L.push(`${c.q}|P4584|${COMIC}|S248|${COMIC}|S433|"${num}"`);
  else L.push(`${c.q}|P4584|${ep.q}|S854|"${url(c.tpage)}"|S813|+${T}T00:00:00Z/11`);
  // the IDs: the Universe pages the batch read, the old Series ones out
  for (const [pg, ok] of [[c.cpage, !!c.comic], [c.tpage, !!c.tv]]) if (ok && ![...c.ids].includes(pg)) L.push(`${c.q}|P6262|"${PFX}${pg.replace(/ /g, "_")}"`);
  // (only a page that is gone: "Olivia (Comic Series)" still stands)
  for (const id of c.ids) if (/ \((Comic|TV) Series\)$/.test(id) && !P[id]?.w) L.push(`-${c.q}|P6262|"${PFX}${id.replace(/ /g, "_")}"`);
  out.push(`${c.l} => ${useComic ? "issue " + num + " (" + cd + ")" : c.tv + " (" + td + ")"}${num && ep ? "  [other: " + (useComic ? c.tv + " " + td : "issue " + num + " " + cd) + "]" : ""}`);
}
console.log(`characters ${Object.keys(C).length} | P4584 ${out.length} | ` + Object.entries(notes).map(([k, v]) => `${k} ${v.length}`).join(", "));
for (const o of out) console.log("  + " + o);
for (const [k, v] of Object.entries(notes)) console.log(`  ${k} : ${v.slice(0, 20).join("; ")}`);
if (!dry && out.length) { const f = new URL(`../_data/QuickStatements/backlog/${T}_twd-debuts.txt`, import.meta.url); fs.writeFileSync(f, L.join("\n") + "\n"); console.log("wrote", f.pathname); }
