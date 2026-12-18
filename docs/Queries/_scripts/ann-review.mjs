// Sorts the output of ann-franchise-works.mjs: an anime record whose label candidate has the same first year and a similar
// title is the same work (=> P1985 batch); the others go to a review list (no item yet, or not sure).
//   node ann-review.mjs <franchise-works.json> <review.md> <p1985-batch.txt>
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const [inp, md, batch] = process.argv.slice(2), data = JSON.parse(fs.readFileSync(inp, "utf8"));
const norm = s => (s || "").normalize("NFKC").toLowerCase().replace(/&#0?39;|['’"“”]/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const bigrams = s => { const t = norm(s).replace(/ /g, ""), b = []; for (let i = 0; i < t.length - 1; i++) b.push(t.slice(i, i + 2)); return b; };
const dice = (a, b) => { const x = bigrams(a), y = bigrams(b); if (!x.length || !y.length) return 0; const m = [...y]; let n = 0; for (const g of x) { const i = m.indexOf(g); if (i >= 0) { n++; m.splice(i, 1); } } return 2 * n / (x.length + y.length); };
const year = a => (a.vintage?.[0] || "").match(/\b(19|20)\d\d\b/)?.[0];
const dec = s => (s || "").replace(/&#0?39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const recs = Object.entries(data).flatMap(([f, v]) => v.anime.filter(a => !a.items.length).map(a => ({ f, ...a, en: dec(a.en), ja: dec(a.ja) })));
const cand = [...new Set(recs.flatMap(r => (r.candidates || []).map(c => c.split(" ")[0])))], info = {};
for (let k = 0; k < cand.length; k += 120) {
  const rows = await sparql(`SELECT ?i ?d ?ann ?en ?ja WHERE { VALUES ?i { ${cand.slice(k, k + 120).map(q => "wd:" + q).join(" ")} }
    OPTIONAL { ?i wdt:P577|wdt:P580 ?d } OPTIONAL { ?i wdt:P1985 ?ann } OPTIONAL { ?i rdfs:label ?en FILTER(LANG(?en)="en") } OPTIONAL { ?i rdfs:label ?ja FILTER(LANG(?ja)="ja") } }`);
  for (const r of rows) { const o = info[r.i] ||= { years: new Set(), ann: new Set(), en: r.en, ja: r.ja }; if (r.d) o.years.add(r.d.slice(0, 4)); if (r.ann) o.ann.add(r.ann); }
}
// a special, OVA or film never matches a series or season item, nor a TV record a film (MHA's Jump Festa special, SuperS' special)
const kindFits = (type, c) => { const d = (c.match(/\((.*)\)$/)?.[1] || "").toLowerCase(), series = /television|tv series|season|テレビ|シリーズ/.test(d), film = /film|movie|映画/.test(d);
  return type === "TV" ? !film : type === "movie" ? !series : !series; };
const sure = [], open = [];
for (const r of recs) {
  const y = year(r), scored = (r.candidates || []).map(c => { const q = c.split(" ")[0], o = info[q] || { years: new Set(), ann: new Set() };
    return { q, c, sim: Math.max(dice(r.en, o.en), dice(r.ja, o.ja), dice(r.name, o.en)), sameYear: !!y && o.years.has(y), hasAnn: o.ann.size > 0 }; })
    .filter((s, k, all) => !s.hasAnn && kindFits(r.type, s.c) && all.findIndex(t => t.q === s.q) === k).sort((a, b) => b.sim - a.sim);   // en and ja search find the same item
  const best = scored[0], next = scored[1];
  // same year, a clearly similar title, and no second candidate as close
  if (best && best.sameYear && best.sim >= 0.75 && (!next || next.sim < best.sim - 0.15 || !next.sameYear)) sure.push({ r, best });
  else open.push({ r, scored });
}
const T = "+2026-12-14T00:00:00Z/11";
fs.writeFileSync(batch, "Anime News Network encyclopedia IDs for anime works (matched by title and year)\n" +
  sure.map(({ r, best }) => `${best.q}|P1985|"${r.id}"|S854|"https://www.animenewsnetwork.com/encyclopedia/anime.php?id=${r.id}"|S813|${T}`).join("\n") + "\n");
const line = r => `${r.id} | ${r.type} | ${r.en}${r.ja && r.ja !== r.en ? " / " + r.ja : ""} | ${r.vintage?.[0] || ""}${r.episodes ? " | " + r.episodes + " eps" : ""}`;
let out = `# ANN anime records without a Wikidata item (2026-12-14)\n\nFrom \`ann-franchise-works.mjs\` (Anime News Network's related-works graph per franchise); \`ann-review.mjs\` matched ${sure.length} to items by title and year (P1985 batch). The rest: no item yet, or a candidate to check by hand.\n`;
for (const f of Object.keys(data)) {
  const rows = open.filter(o => o.r.f === f); if (!rows.length) continue;
  out += `\n## ${f}\n\n` + rows.map(({ r, scored }) => `- ${line(r)}` + (scored.length ? `\n  - candidates: ${scored.slice(0, 3).map(s => `${s.c.slice(0, 90)} [sim ${s.sim.toFixed(2)}${s.sameYear ? ", same year" : ""}]`).join("; ")}` : "")).join("\n") + "\n";
}
fs.writeFileSync(md, out);
console.log(`records without P1985: ${recs.length} | matched: ${sure.length} | open: ${open.length} (of them without any candidate: ${open.filter(o => !o.scored.length).length})`);
