// The Pokémon anime's episodes from Bulbapedia (Trummler, 2026-12-03: the whole family, not only the episodes a debut needs):
// each code's page, its EpisodeInfobox (epcode, title_en, title_ja, broadcast_jp, broadcast_us, en_series = the season) and its
// neighbours (prevcode / nextcode). Codes: EP (original series, 1–276), AG (Advanced Generation), DP, BW, XY, SM, JN (Journeys),
// HZ (Horizons); each run is read until a code has no page. Out: _data/pokemon/episodes.json.
//   node bulbapedia-episodes.mjs
import fs from "node:fs";
const H = { "User-Agent": "wordlists-analysis/1.0 (research script)" }, sleep = ms => new Promise(r => setTimeout(r, ms));
// Bulbapedia sometimes answers a script with an HTML challenge page: retry with a pause
const api = async q => { for (let a = 0; a < 6; a++) { try { const t = await (await fetch(`https://bulbapedia.bulbagarden.net/w/api.php?format=json&${q}`, { headers: H, signal: AbortSignal.timeout(60000) })).text();
  if (t.startsWith("{")) { await sleep(1500); return JSON.parse(t); } } catch { } await sleep(10000 * (a + 1)); } throw new Error("Bulbapedia refused: " + q.slice(0, 80)); };
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const date = s => { const m = (s || "").match(/([A-Z][a-z]+) (\d{1,2}), (\d{4})/); const mo = m && MON.indexOf(m[1]) + 1; return mo ? `${m[3]}-${String(mo).padStart(2, "0")}-${m[2].padStart(2, "0")}` : null; };
// a field runs to the end of its line, minus the " |" some boxes close lines with (not to the next "|": {{ruby|漢字|かんじ}} holds one)
const field = (w, f) => { const m = w.match(new RegExp(`(?:^|\\|)\\s*${f}\\s*=(.*)$`, "m")); return m ? m[1].replace(/\s*\|\s*$/, "").trim() : ""; };
const clean = s => s.replace(/<br\s*\/?>/gi, " ").replace(/<\/?[^>]+>/g, "").replace(/\{\{[^{}|]*\|([^{}|]*)(\|[^{}]*)?\}\}/g, "$1").replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/'''?/g, "").replace(/\s+/g, " ").trim();
const out = {};
for (const pre of ["EP", "AG", "DP", "BW", "XY", "SM", "JN", "HZ"]) {
  for (let start = 1; ; start += 50) { const codes = Array.from({ length: 50 }, (_, i) => pre + String(start + i).padStart(3, "0"));
    const j = await api(`action=query&prop=revisions&rvprop=content&rvslots=main&titles=${codes.join("|")}`);
    const pages = Object.fromEntries(Object.values(j.query.pages).map(p => [p.title, p.revisions?.[0]?.slots?.main?.["*"] || null]));
    let got = 0;
    for (const c of codes) { const w = pages[c]; if (!w || /^#REDIRECT/i.test(w)) continue; got++;
      out[c] = { code: c, en: clean(field(w, "title_en")), ja: clean(field(w, "title_ja")), jaTrans: clean(field(w, "title_ja_trans")), jp: date(field(w, "broadcast_jp")), us: date(field(w, "broadcast_us")),
        season: clean(field(w, "en_series")), prev: field(w, "prevcode"), next: field(w, "nextcode"), alt: field(w, "altepcode") }; }
    console.error(pre, start, "=>", got);
    if (got < 50) break; } }
fs.mkdirSync(new URL("../_data/pokemon/", import.meta.url), { recursive: true });
fs.writeFileSync(new URL("../_data/pokemon/episodes.json", import.meta.url), JSON.stringify(out, null, 1));
const bySeason = {}; for (const e of Object.values(out)) bySeason[e.season] = (bySeason[e.season] || 0) + 1;
console.log("episodes", Object.keys(out).length, "| without a Japanese date", Object.values(out).filter(e => !e.jp).length); console.log(JSON.stringify(bySeason, null, 1));
