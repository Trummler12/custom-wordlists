// Honkai: Star Rail characters: first appearance = the game (Q108896777), from the Honkai: Star Rail Wiki (research answer
// _data/Prompts/First_Appearance_Sources_HSR.md, 2026-12-03): the character page's box field release_date, or its
// {{Change History|<version>}} ("Released in Version 1.0"); closed betas (0.60, 0.70) are no publication. Names the answer
// mapped: Caelus / Stelle => Trailblazer, Herta puppet => Herta, Nihilux => Aeon ★ Aha, Topaz => Topaz & Numby, Welt Yang =>
// Welt. Held back: Welt (Honkai Impact 3rd and its comics first) and any page with neither field (Pom-Pom).
//   node hsr-release.mjs
import fs from "node:fs"; import { sparql } from "./wd.mjs";
const GAME = "Q108896777", HOLD = new Set(["Welt", "Welt Yang"]);
const ALIAS = { "Caelus": "Trailblazer", "Stelle": "Trailblazer", "Herta puppet": "Herta", "Nihilux": "Aeon ★ Aha", "Topaz": "Topaz & Numby", "Welt Yang": "Welt" };
const H = { "User-Agent": "wordlists-analysis/1.0 (research script)" };
const api = async q => (await fetch(`https://honkai-star-rail.fandom.com/api.php?format=json&${q}`, { headers: H, signal: AbortSignal.timeout(60000) })).json();
const QS = new URL("../_data/QuickStatements/", import.meta.url), pending = new Set();
for (const d of ["", "checking/", "importing/"]) for (const f of fs.readdirSync(new URL(d, QS)).filter(f => f.endsWith(".txt")))
  for (const m of fs.readFileSync(new URL(d + f, QS), "utf8").matchAll(/^(Q\d+)\|P4584\|/gm)) pending.add(m[1]);
const rows = (await sparql(`SELECT DISTINCT ?i ?l WHERE { ?i wdt:P31/wdt:P279* wd:Q95074 . ?i schema:description ?de FILTER(LANG(?de) = "en" && CONTAINS(?de, "Star Rail"))
  FILTER NOT EXISTS { ?i wdt:P4584 [] } ?i rdfs:label ?l FILTER(LANG(?l) = "en") }`, { fresh: true })).filter(r => !pending.has(r.i.split("/").pop()));
const ch = rows.map(r => ({ q: r.i.split("/").pop(), l: r.l, page: ALIAS[r.l] || r.l }));
const P = {}; for (let i = 0; i < ch.length; i += 40) { let cc = "";
  do { const j = await api(`action=query&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(ch.slice(i, i + 40).map(c => c.page).join("|"))}${cc}`);
    const red = Object.fromEntries([...(j.query.normalized || []), ...(j.query.redirects || [])].map(r => [r.from, r.to]));
    for (const p of Object.values(j.query.pages)) if (p.revisions) P[p.title] = { w: p.revisions[0].slots.main["*"] };
    for (const [a, b] of Object.entries(red)) P["→" + a] = b; cc = j.continue ? "&" + new URLSearchParams(j.continue) : ""; } while (cc); }
const resolve = t => { let x = t; for (let k = 0; k < 3 && P["→" + x]; k++) x = P["→" + x]; return x; };
const T = new Date().toLocaleDateString("sv-SE"), L = ["Honkai: Star Rail: the characters first appear in the game, released as the Honkai: Star Rail Wiki states it"], held = [], none = [];
for (const c of ch) { const t = resolve(c.page), w = P[t]?.w; if (!w) { none.push(c.l); continue; }
  if (HOLD.has(c.l) || HOLD.has(t)) { held.push(`${c.l} (Honkai Impact 3rd first)`); continue; }
  const rd = w.match(/^\|\s*release_date\s*=\s*(\d{4}-\d\d-\d\d)/m)?.[1], chv = w.match(/\{\{Change History\|([\d.]+)/)?.[1];
  if (!rd && !chv) { held.push(`${c.l} (no release field)`); continue; }
  L.push(`${c.q}|P4584|${GAME}|S854|"https://honkai-star-rail.fandom.com/wiki/${encodeURI(t.replace(/ /g, "_"))}"|S813|+${T}T00:00:00Z/11`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_hsr-release-debuts.txt`, import.meta.url), L.join("\n") + "\n");
console.log("characters", rows.length, "| P4584", L.length - 1, "\nheld:", held.join("; "), "\nno page:", none.join(", "));
