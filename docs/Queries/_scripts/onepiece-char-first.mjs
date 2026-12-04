// One Piece: the debut of every character item, as the One Piece Wiki's Char Box gives it (`first`, with the chapter's page in its
// Qref). The big characters keep their Char Box in a "<Name> Tabs Top" template, not on the page, so that template is read where
// the page has none. Input: the character items tied to One Piece that carry the wiki's page (P6262 onepiece:…) and lack P4584.
//   node onepiece-char-first.mjs <out.json>
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const H = { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } }, sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async q => { for (let a = 0; ; a++) { try { return await fetch(`https://onepiece.fandom.com/api.php?format=json&${q}`, { ...H, signal: AbortSignal.timeout(60000) }).then(r => r.json()); } catch (e) { if (a >= 5) throw e; await sleep(5000 * (a + 1)); } } };
const rows = await sparql(`SELECT DISTINCT ?i ?fw WHERE { { ?i wdt:P1441 wd:Q28667972 } UNION { ?i wdt:P8345 wd:Q673 } UNION { ?i wdt:P1080 wd:Q16682047 }
  ?i wdt:P31/wdt:P279* wd:Q95074 ; wdt:P6262 ?fw . FILTER(STRSTARTS(?fw, "onepiece:")) FILTER NOT EXISTS { ?i wdt:P4584 [] } }`, { fresh: true });
const byTitle = new Map(rows.map(b => [b.fw.slice(9).replace(/_/g, " "), b.i.split("/").pop()]));
// wikitext of up to 50 titles per request, redirects followed; returns { requested title: [final title, text] }
const texts = async titles => { const out = {};
  for (let k = 0; k < titles.length; k += 50) { const part = titles.slice(k, k + 50);
    const j = await api(`action=query&prop=revisions&rvprop=content&rvslots=main&redirects=1&titles=${encodeURIComponent(part.join("|"))}`);
    const red = Object.fromEntries([...(j.query.normalized || []), ...(j.query.redirects || [])].map(r => [r.from, r.to]));
    const page = Object.fromEntries(Object.values(j.query.pages).map(p => [p.title, p.revisions?.[0]?.slots?.main?.["*"] || ""]));
    for (const t of part) { let f = t; while (red[f]) f = red[f]; out[t] = [f, page[f] || ""]; }
    await sleep(300); }
  return out; };
const field = w => (w.match(/\|\s*first\s*=([^\n]*)/) || [])[1]?.trim() || "";
const T = await texts([...byTitle.keys()]), tabs = {};
for (const [t, [f, w]] of Object.entries(T)) if (!field(w)) { const m = w.match(/\{\{([^|}\n]+ Tabs Top)\s*\}\}/); if (m) tabs[t] = "Template:" + m[1].trim(); }
const TT = await texts([...new Set(Object.values(tabs))]);
const out = [];
for (const [t, [f, w]] of Object.entries(T)) {
  const first = field(w) || (tabs[t] ? field(TT[tabs[t]][1]) : "");
  // the debut's own Qref names the chapter page ("Qref|…|chap=498|page=15|ep=392|Kid makes his debut.")
  const q = first.match(/\{\{Qref\|[^}]*\}\}/)?.[0] || "", chap = (first.match(/\[\[Chapter (\d+)\]\]/) || [])[1] || "";
  out.push({ q: byTitle.get(t), wikiId: t, title: f, first, chap, page: chap && (q.match(/\bchap=(\d+)/) || [])[1] === chap ? (q.match(/\bpage=([\d-]+)/) || [])[1] || "" : "", nonCanon: /\(Non-Canon\)$/i.test(f) });
}
fs.writeFileSync(process.argv[2], JSON.stringify(out, null, 1));
console.log("items", byTitle.size, "| with first", out.filter(o => o.first).length, "| with a chapter", out.filter(o => o.chap).length, "| from Tabs Top", Object.keys(tabs).length, "| no first:", out.filter(o => !o.first).map(o => o.title).slice(0, 20).join("; "));
