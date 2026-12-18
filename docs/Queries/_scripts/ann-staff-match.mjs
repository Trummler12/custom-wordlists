// Staff names from official episode pages that have no Wikidata item, looked up in the ANN encyclopedia: an ANN person counts as the
// same person when ANN credits them with the same role on the same episode AND their ANN page writes the same name in kanji.
// That gives a second source for the person and the ANN person ID (P1982) for the duplicate check and the CREATE.
//   node ann-staff-match.mjs <missing.json> … => _data/characters/ann-staff-match.json + .md
// Season => ANN anime: [season QID, ANN id, first official episode number, last, ANN's number for that first episode (default 1:
// ANN counts some entries on from the earlier season: MHA 6 starts at 114)] (official numbers as the readers keep them).
import fs from "fs";
const MAP = [["Q105847391", 21101, 1, 26], ["Q105847067", 24792, 1, 7], ["Q105847067", 24043, 8, 18], ["Q117113126", 25353, 1, 11], ["Q124624636", 28695, 1, 8],
  ["Q104870254", 22931, 1, 26], ["Q111949415", 24876, 1, 26], ["Q123018535", 26401, 1, 13], ["Q136442641", 35719, 1, 13],
  ["Q112631839", 25066, 1, 13], ["Q112631839", 26771, 14, 26, 14], ["Q112631839", 30131, 27, 40, 27], ["Q47388290", 14950, 1, 25], ["Q120055455", 25783, 1, 11],
  ["Q120122299", 28810, 1, 13, 12], ["Q113468556", 24773, 1, 25, 114], ["Q124053993", 27621, 1, 21, 139], ["Q135497547", 33714, 1, 11, 160], ["Q114562342", 23843, 1, 12]];
const ROLE = { 脚本: /^(Screenplay|Script)$/, 絵コンテ: /^Storyboard$/, 演出: /^(Episode Director|Unit Director)$/, 作画監督: /^Animation Director$/, 総作画監督: /^Chief Animation Director$/ };
const CACHE = "C:/Users/tnu01/AppData/Local/Temp/claude/s/277022108791/scratchpad/ann/"; fs.mkdirSync(CACHE, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
const get = async (path) => { const f = CACHE + path.replace(/\W/g, "_"); if (fs.existsSync(f)) return fs.readFileSync(f, "utf8");
  const r = await fetch("https://www.animenewsnetwork.com/encyclopedia/" + path, { headers: { "User-Agent": "wordlists-analysis/1.0" } }); await sleep(1200);
  if (!r.ok) throw new Error(`${path}: HTTP ${r.status}`); const t = await r.text(); fs.writeFileSync(f, t); return t; };
const eps = s => { const out = new Set(); for (const p of (s.match(/eps? ([\d\-, ]+)/)?.[1] || "").split(",")) { const [a, b] = p.trim().split("-").map(Number); if (a) for (let i = a; i <= (b || a); i++) out.add(i); } return out; };
// ANN staff per anime: role => [{ id, name, eps }]
const staff = {};
for (const [, ann] of MAP) { const h = await get(`anime.php?id=${ann}`), S = (staff[ann] = {});
  for (const [, role, body] of h.matchAll(/<div class="ENTAB"><b>([^<]+)<\/b>:([\s\S]*?)<\/div>(?=<div class="ENTAB"|<\/div>|\s*<\/td>)/g))
    for (const [, id, name, rest] of body.matchAll(/<a href="people\.php\?id=(\d+)">([^<]+)<\/a>\s*(?:<small>([\s\S]*?)<\/small>)?/g))
      (S[role.trim()] ||= []).push({ id, name, eps: eps((rest || "").replace(/<[^>]+>/g, " ")) }); }
const norm = s => s.normalize("NFKC").replace(/[\s・]/g, "").replace(/髙/g, "高").replace(/﨑/g, "崎");
const OUT = process.argv.find(a => a.startsWith("--out="))?.slice(6) || "../_data/characters/ann-staff-match"; // .json + .md
const credits = Object.assign({}, ...process.argv.slice(2).filter(a => !a.startsWith("--")).map(f => JSON.parse(fs.readFileSync(f, "utf8"))));
const res = {}, rep = [];
for (const [n, cr] of Object.entries(credits)) {
  const score = {};
  for (const c of cr) { const m = MAP.find(([S, , a, b]) => S === c.S && c.no >= a && c.no <= b); if (!m) continue; const ep = c.no - m[2] + (m[4] ?? 1);
    for (const [role, list] of Object.entries(staff[m[1]])) if (ROLE[c.role]?.test(role)) for (const p of list) if (p.eps.has(ep)) (score[p.id] ||= { name: p.name, n: 0 }).n++; }
  const cand = Object.entries(score).sort((a, b) => b[1].n - a[1].n).slice(0, 4); let hit = null;
  for (const [id, { name, n: k }] of cand) { const h = await get(`people.php?id=${id}`);     const fam = /Family name \(in kanji\):[\s\S]*?<span[^>]*>([^<]+)/.exec(h)?.[1] || "", giv = /Given name \(in kanji\):[\s\S]*?<span[^>]*>([^<]+)/.exec(h)?.[1] || "";
    const head = (h.match(/<div id="page-title">[\s\S]*?<\/div>/)?.[0] || "").replace(/<[^>]+>/g, " "); // the kanji name stands under the h1
    // credits in Latin script (Korean animators) match the ANN name as a set of syllables, whatever the order or hyphens
    const latin = /^[A-Za-z][A-Za-z .\-]+$/.test(n), toks = x => x.toLowerCase().split(/[\s\-]+/).filter(Boolean).sort().join(" ");
    if (latin ? toks(n).includes(" ") && toks(n) === toks(name) : norm(fam + giv) === norm(n) || norm(head).includes(norm(n))) { hit = { ann: id, en: name, kanji: (fam + " " + giv).trim(), matched: k, credits: cr.length }; break; } }
  if (hit) { res[n] = { ...hit, cr }; rep.push(`- ${n} => ANN ${hit.ann} ${hit.en} (${hit.kanji || "Latin-script credit"}; ${hit.matched} of ${hit.credits} credits on ANN)`); }
  else rep.push(`- ${n}: no ANN person with the credit and this kanji name${cand.length ? " (candidates " + cand.map(([id, v]) => `${id} ${v.name} ×${v.n}`).join(", ") + ")" : ""}`);
}
fs.writeFileSync(OUT + ".json", JSON.stringify(res, null, 1));
fs.writeFileSync(OUT + ".md", [`# Staff without items, matched on ANN (${new Date().toISOString().slice(0, 10)})`, "", ...rep.sort(), ""].join("\n"));
console.log(`names ${Object.keys(credits).length} | matched ${Object.keys(res).length}`);
