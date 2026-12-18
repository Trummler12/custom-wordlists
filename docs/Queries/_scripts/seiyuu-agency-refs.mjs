// Agency profile pages as references for P725 on series / seasons / films: a role counts as stated when the page text has
// the work's Japanese title (the work's or its series') and the character's name (full, or a part of 2+ chars) within 60
// characters of it. Episodes are left out (the pages list works, not episodes).
//   node seiyuu-agency-refs.mjs <answer.md> <out batch> [--dry]   (answer table: Voice actor | Agency | Profile URL | …)
import "./ua.mjs";
import fs from "node:fs";
import { sparql } from "./wd.mjs";
const [ans, out] = process.argv.slice(2), DRY = process.argv.includes("--dry"), T = new Date().toLocaleDateString("sv-SE");
const sleep = ms => new Promise(r => setTimeout(r, ms)), q = x => x.split("/").pop();
// the answer glues footnote numbers onto its table URLs (".../yoko-hikasa/7"): the clean form is the one in Works cited,
// of which the table URL is that form plus digits
const cited = [...fs.readFileSync(ans, "utf8").replace(/\\/g, "").matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map(m => m[1]);
const bare = u => u.replace(/=(?=&|$)/g, "");   // "keyword=&cell028=" in the table, "keyword&cell028" in Works cited
const clean = u => { if (!u) return u; const b = bare(u); return cited.find(c => bare(c) === b) || cited.find(c => b.startsWith(bare(c)) && /^\d+$/.test(b.slice(bare(c).length))) || u.replace(/(\/|\.html?)\d+$/, "$1"); };
const rows = fs.readFileSync(ans, "utf8").split("\n").filter(l => /^\| [^:|-]/.test(l)).map(l => l.replace(/\\/g, "").split(" | ").map(s => s.replace(/^\| /, "").trim()))
  .map(c => ({ name: c[0], url: clean((c[2].match(/https?:\/\/[^\s)]+/) || [])[0]) })).filter(r => r.url && !/not found/.test(r.url) && r.name !== "Voice actor");
const norm = s => s.normalize("NFKC").replace(/[\s　「」『』【】（）()・:：、。,"'!！?？\-－‐~〜]/g, "").toLowerCase();
const lines = [`Japanese voice actors: anime roles referenced to their agencies' profile pages`], rep = [];
for (const r of rows) {
  const [p] = await sparql(`SELECT ?p WHERE { ?p rdfs:label "${r.name}"@ja ; wdt:P106 wd:Q622807 } LIMIT 2`);
  if (!p) { rep.push(`${r.name}: no item`); continue; }
  const P = q(p.p);
  const roles = await sparql(`SELECT DISTINCT ?w ?wl ?sl ?c ?cl ?cs WHERE { ?w p:P725 ?st . ?st ps:P725 wd:${P} . FILTER NOT EXISTS { ?w wdt:P31 wd:Q21191270 } FILTER NOT EXISTS { ?st prov:wasDerivedFrom/pr:P854 ?u FILTER(CONTAINS(STR(?u), "${new URL(r.url).hostname}")) }
    ?w rdfs:label ?wl FILTER(LANG(?wl) = "ja") OPTIONAL { ?w wdt:P179 ?s . ?s rdfs:label ?sl FILTER(LANG(?sl) = "ja") }
    OPTIONAL { ?st pq:P453 ?c . ?c rdfs:label ?cl FILTER(LANG(?cl) = "ja") } OPTIONAL { ?st pq:P4633 ?cs } }`);
  let page; try { const res = await fetch(r.url, { headers: { "User-Agent": "wordlists-analysis/1.0" } }); if (!res.ok) { rep.push(`${r.name}: HTTP ${res.status}`); continue; } page = await res.text(); } catch (e) { rep.push(`${r.name}: ${e.message}`); continue; }
  await sleep(1500);
  const text = norm(page.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " "));
  const done = new Set(); let n = 0;
  for (const b of roles) {
    const w = q(b.w); if (done.has(w)) continue;
    const titles = [b.wl, b.sl].filter(Boolean).map(norm).filter(t => t.length >= 2), char = (b.cl || b.cs || ""), cn = norm(char);
    if (!cn) continue;
    const parts = [cn, ...char.split(/[\s　・]/).map(norm).filter(x => x.length >= 2)];
    const hit = titles.some(t => { let i = text.indexOf(t); while (i >= 0) { const win = text.slice(Math.max(0, i - 60), i + t.length + 60); if (parts.some(x => win.includes(x))) return true; i = text.indexOf(t, i + 1); } return false; });
    if (hit) { done.add(w); n++; lines.push(`${w}|P725|${P}|S854|"${r.url}"|S813|+${T}T00:00:00Z/11`); }
  }
  rep.push(`${r.name} (${P}): ${roles.length} roles on works, ${n} stated on the page`);
}
if (!DRY) fs.writeFileSync(out, lines.join("\n") + "\n");
console.log(rep.join("\n")); console.log(`=> ${lines.length - 1} lines`);
