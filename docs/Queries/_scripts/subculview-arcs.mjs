// subculview.com's 編一覧・アニメと漫画の対応表: per work one table of arcs (Japanese 編 names) with the volumes and chapters
// and the anime episodes; an editorial Japanese site independent of the fan wikis (found by Arc_Sources_2B, 2026-12-11).
// Writes _data/arcs/subculview.json: { slug: [{ n, name, chapters, anime, episodes }] }.
//   node subculview-arcs.mjs [slug …]   (default: every page of the category)
import fs from "node:fs";
const UA = { headers: { "User-Agent": "Mozilla/5.0 (wordlists-analysis research script)" }, signal: AbortSignal.timeout(60000) };
const get = u => fetch(u, UA).then(r => r.text()), cell = s => s.replace(/<br\s*\/?>/g, " ").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
let slugs = process.argv.slice(2);
if (!slugs.length) { const seen = new Set(); for (let p = 1; p < 10; p++) { const h = await get(`https://subculview.com/category/manga-anime-guide${p > 1 ? "/page/" + p : ""}`); const m = [...h.matchAll(/subculview\.com\/([a-z0-9-]+)-manga-anime-guide/g)].map(x => x[1]); if (!m.some(s => !seen.has(s))) break; m.forEach(s => seen.add(s)); } slugs = [...seen]; }
const out = {};
for (const s of slugs) { const h = await get(`https://subculview.com/${s}-manga-anime-guide`);
  // rows: "NN name" (number in a span) | 巻話 range | anime | episodes
  out[s] = [...h.matchAll(/<tr[\s\S]*?<\/tr>/g)].map(m => [...m[0].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/g)].map(c => cell(c[1])))
    .filter(r => r.length >= 4 && /^\d+ /.test(r[0])).map(([t, chapters, anime, episodes]) => ({ n: +t.split(" ")[0], name: t.replace(/^\d+ /, ""), chapters, anime, episodes }));
  console.error(s, out[s].length); }
fs.writeFileSync(new URL("../_data/arcs/subculview.json", import.meta.url), JSON.stringify(out, null, 1));
