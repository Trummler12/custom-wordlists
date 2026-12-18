// The Pokémon anime's (dub) seasons from Bulbapedia's pages S01, S02 …: the Season Infobox (name, number, numeps, series,
// prev / next) and the first and last episode its lead names ("It began with ''[[DP001|…]]'' … ended with ''[[DP052|…]]''").
// Each episode of _data/pokemon/episodes.json gets its season by the range, walking the episodes' own prev/next chain.
// Out: _data/pokemon/seasons.json, and the season written into episodes.json.
//   node bulbapedia-seasons.mjs
import fs from "node:fs";
const H = { "User-Agent": "wordlists-analysis/1.0 (research script)" }, sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async q => { for (let a = 0; a < 6; a++) { try { const t = await (await fetch(`https://bulbapedia.bulbagarden.net/w/api.php?format=json&${q}`, { headers: H, signal: AbortSignal.timeout(60000) })).text();
  if (t.startsWith("{")) { await sleep(1500); return JSON.parse(t); } } catch { } await sleep(10000 * (a + 1)); } throw new Error("Bulbapedia refused"); };
const codes = Array.from({ length: 32 }, (_, i) => "S" + String(i + 1).padStart(2, "0"));
const j = await api(`action=query&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles=${codes.join("|")}`);
const red = Object.fromEntries((j.query.redirects || []).map(r => [r.from, r.to])), pages = Object.fromEntries(Object.values(j.query.pages).map(p => [p.title, p.revisions?.[0]?.slots?.main?.["*"] || null]));
const f = (w, k) => (w.match(new RegExp(`\\|\\s*${k}\\s*=([^\\n|]*)`)) || [])[1]?.replace(/''/g, "").replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/\{\{!\}\}.*/, "").trim() || "";
const seasons = [];
for (const c of codes) { const w = pages[red[c] || c]; if (!w || !/Season Infobox/.test(w)) continue;
  // the episode table under ==Episodes==: "| [[DP053]] || ''Tears For Fears!'' || 1"
  const i = w.search(/==\s*Episodes\s*==/), sec = i < 0 ? "" : w.slice(i, i + 20000).split(/\n==[^=]/)[0];
  const eps = [...sec.matchAll(/^\|\s*\[\[([A-Z]{2}\d{3})\]\][^\n]*?\|\|\s*(\d+)\s*$/gm)].map(m => [m[1], +m[2]]);
  seasons.push({ code: c, name: f(w, "name").replace(/<br\s*\/?>/gi, " ").replace(/<\/?small>/gi, "").replace(/\s+/g, " ").trim(), number: +c.slice(1), numeps: +f(w, "numeps") || null, series: f(w, "series"), prev: f(w, "prev"), next: f(w, "next"), eps }); }
const E = JSON.parse(fs.readFileSync(new URL("../_data/pokemon/episodes.json", import.meta.url), "utf8"));
for (const e of Object.values(E)) delete e.season;
for (const s of seasons) { for (const [c, n] of s.eps) if (E[c]) { E[c].season = s.number; E[c].inSeason = n; } s.counted = s.eps.length; }
fs.writeFileSync(new URL("../_data/pokemon/seasons.json", import.meta.url), JSON.stringify(seasons, null, 1));
fs.writeFileSync(new URL("../_data/pokemon/episodes.json", import.meta.url), JSON.stringify(E, null, 1));
for (const s of seasons) console.log(s.number, s.name, "|", s.eps[0]?.[0], "–", s.eps.at(-1)?.[0], "| numeps", s.numeps, "listed", s.counted);
console.log("episodes without a season:", Object.values(E).filter(e => !e.season).map(e => e.code).join(" ").slice(0, 400));
