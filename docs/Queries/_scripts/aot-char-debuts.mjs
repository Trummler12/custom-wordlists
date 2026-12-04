// Attack on Titan: P4584 for the character items that lack it. The Attack on Titan Wiki's character box names the debut chapter by
// its title ("Debut chapter = [[That Day (Chapter 2)|That Day]]"); the chapter's own box gives its overall number and volume. The
// statement is sourced to the manga itself, as the items' P1441 is (P248 the manga, P478 the volume, P792 the chapter: its overall number, or a special chapter's title). A debut
// outside the manga (anime, novel, visual novel) is listed for later.
//   node aot-char-debuts.mjs
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const MANGA = "Q586025", T = new Date().toLocaleDateString("sv-SE"), sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async q => { for (let a = 0; ; a++) { try { return await fetch(`https://attackontitan.fandom.com/api.php?format=json&${q}`, { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" }, signal: AbortSignal.timeout(60000) }).then(r => r.json()); } catch (e) { if (a >= 5) throw e; await sleep(5000 * (a + 1)); } } };
const texts = async titles => { const out = {};
  for (let k = 0; k < titles.length; k += 50) { const part = titles.slice(k, k + 50);
    const j = await api(`action=query&prop=revisions&rvprop=content&rvslots=main&redirects=1&titles=${encodeURIComponent(part.join("|"))}`);
    const red = Object.fromEntries([...(j.query.normalized || []), ...(j.query.redirects || [])].map(r => [r.from, r.to]));
    const page = Object.fromEntries(Object.values(j.query.pages).map(p => [p.title, p.revisions?.[0]?.slots?.main?.["*"] || ""]));
    for (const t of part) { let f = t; while (red[f]) f = red[f]; out[t] = page[f] || ""; }
    await sleep(300); }
  return out; };
const rows = await sparql(`SELECT DISTINCT ?i ?fw WHERE { ?i wdt:P6262 ?fw . FILTER(STRSTARTS(?fw, "attackontitan:")) ?i wdt:P31/wdt:P279* wd:Q95074 . FILTER NOT EXISTS { ?i wdt:P4584 [] } }`, { fresh: true });
const items = new Map(rows.map(b => [decodeURIComponent(b.fw.slice(14)).replace(/_/g, " "), b.i.split("/").pop()]));
const P = await texts([...items.keys()]), field = (w, f) => (w.match(new RegExp(`\\|\\s*${f}\\s*=\\s*([^\\n]*)`)) || [])[1]?.trim() || "";
const target = s => (s.match(/\[\[([^\]|#]+)/) || [])[1]?.trim();
const deb = Object.fromEntries([...items.keys()].map(t => [t, target(field(P[t], "Debut chapter"))]));
const C = await texts([...new Set(Object.values(deb).filter(Boolean))]);
const L = ["Attack on Titan: the first appearance of its characters, each sourced to the manga chapter that introduces them"], other = [], none = [];
for (const [t, q] of items) { const c = deb[t], w = c && C[c], n = w && field(w, "Number \\(overall\\)"), v = w && field(w, "Volume");
  // a special chapter ("s1") has no number: cited by its title, as P792 allows
  const ch = n && (/^\d+$/.test(n) ? n : /^s\d+$/.test(n) ? c.replace(/ \(Chapter\)$/, "") : "");
  if (ch) { L.push(`${q}|P4584|${MANGA}|S248|${MANGA}${/^\d+$/.test(v) ? `|S478|"${v}"` : ""}|S792|${JSON.stringify(ch)}`); continue; }
  const o = ["Debut anime", "Debut anime movie", "Debut novel", "Debut visual novel", "Debut other", "Debut"].map(f => field(P[t], f) && `${f}: ${target(field(P[t], f)) || field(P[t], f)}`).find(Boolean);
  (o ? other : none).push(`${t}${o ? ` (${o})` : c ? ` (chapter page without a number: ${c})` : ""}`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_aot-character-debuts.txt`, import.meta.url), L.join("\n") + "\n");
console.log("items", items.size, "| lines", L.length - 1, "| debut outside the manga:", other.join("; ") || "none", "| no debut:", none.join("; ") || "none");
