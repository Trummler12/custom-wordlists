// A Franchise_Works answer (tables under "## <franchise>") against Wikidata: per row the items whose en label or alias is the
// title, with class, year and whether P8345 already names the franchise. Report only; batches are written by hand from it.
// Usage: node franchise-ledger-check.mjs <answer.md> "<heading>=<franchise QID or ->" ... > report.md
import "./ua.mjs";
import fs from "fs";
const sleep = ms => new Promise(r => setTimeout(r, ms));
const [file, ...maps] = process.argv.slice(2);
const fr = Object.fromEntries(maps.map(m => m.split("=")));
const txt = fs.readFileSync(file, "utf8"), ans = txt.slice(txt.indexOf("## Answer 1"));
const clean = s => s.replace(/\\/g, "").replace(/\*+/g, "").replace(/\d+$/, "").replace(/^\d+[a-z]?\.\s*/, "").trim(); // "1. Pirates …" in some answers
const api = async p => { for (let i = 0; i < 4; i++) { const r = await fetch("https://www.wikidata.org/w/api.php?format=json&" + p); if (r.ok) { const j = await r.json(); if (!j.error) return j; } await sleep(5000 * (i + 1)); } return {}; };
let head = null; const rows = [];
for (const l of ans.split("\n")) {
  const h = l.match(/^##\s+\**([^*]+?)\**\s*$/); if (h) { head = clean(h[1]); continue; }
  const c = l.split(" | "); if (!/^\| \d+/.test(l) || c.length < 5) continue;
  const ty = c[1].replace(/\\/g, "").match(/^(.*?)\s*\(([^)]*)\)\d{0,3}\s*$/); if (ty) { c[1] = ty[1]; const y = ty[2].match(/(?:19|20)\d\d/); if (y && !/\d{4}/.test(c[3])) c[3] = y[0]; }
  rows.push({ head, n: c[0].replace(/\D/g, ""), t: c[1].replace(/\\/g, "").replace(/\*+/g, "").trim().replace(/^["“]|["”]$/g, ""), kind: clean(c[2]), year: (clean(c[3]).match(/\b(1[89]\d\d|20\d\d)\b/) || [])[1] || "" });
}
const out = [`# ${file.split(/[\\/]/).pop()} against Wikidata`, ""]; let last = null;
for (const r of rows) {
  if (r.head !== last) { out.push("", `## ${r.head} (P8345 ${fr[r.head] || "?"})`, ""); last = r.head; }
  // footnote numbers stick to some titles ("Forrest Gump13"); a title that really ends in a number ("Fight Club 2") keeps it
  let exact = [];
  for (const t of [...new Set([r.t, r.t.replace(/(\D)\d{1,2}$/, "$1").trim()])]) {
    const s = await api(`action=wbsearchentities&language=en&type=item&limit=7&search=${encodeURIComponent(t)}`); await sleep(700);
    exact = (s.search || []).filter(x => (x.match?.text || x.label || "").toLowerCase() === t.toLowerCase()); if (exact.length) { r.t = t; break; } }
  let line = `- ${r.n} ${r.t} (${r.kind}, ${r.year || "–"}):`;
  if (!exact.length) {
    // full-text phrase search: items whose label differs ("A Game of Thrones (board game)")
    const q = r.t.replace(/\s*\([^)]*\)\s*/g, " ").replace(/["“”]/g, "").trim();
    const c = await api(`action=query&list=search&srlimit=3&srsearch=${encodeURIComponent(`"${q}"`)}`); await sleep(700);
    const m = (c.query?.search || []).map(x => `${x.title} ${x.snippet.replace(/<[^>]*>/g, "").slice(0, 70)}`);
    out.push(line + " **no item**" + (m.length ? " maybe: " + m.join(" | ").replace(/\s*\n\s*/g, " ") : "")); continue; }
  const ids = exact.map(x => x.id);
  const e = await api(`action=wbgetentities&props=claims|descriptions&languages=en&ids=${ids.join("|")}`); await sleep(700);
  for (const id of ids) { const x = e.entities?.[id]; if (!x) continue;
    const v = p => (x.claims?.[p] || []).map(c => c.mainsnak.datavalue?.value).filter(Boolean);
    const f = v("P8345").map(y => y.id), y = (v("P577")[0]?.time || "").slice(1, 5);
    line += ` ${id} "${x.descriptions?.en?.value || ""}" [${y || "–"}]${f.length ? " P8345=" + f.join(",") + (f.includes(fr[r.head]) ? " ✓" : "") : ""};`; }
  out.push(line);
}
console.log(out.join("\n"));
