// One Piece sagas: the 11-saga division of the One Piece Wiki (Story_Arcs), which the French and Spanish editions and
// derived guides share; opwiki.org cuts 9 sagas its own way and is the outlier (Prompts/done/One_Piece_Saga_Schemes.md).
// Sagas are a fan division (the fan wiki says Japanese material only knows 編), so the fan wiki is the reference and the
// descriptions say so. 7 sagas have an item already (French Wikipedia's episode lists): relabel + data; 4 CREATE.
// Ranges from the arcs inside each saga (canon and anime-only); other languages from the wiki's interlanguage links,
// except links whose name shows another cut (ca/ru "Yonko" saga on Wano; zh, which names sagas after opwiki-like groups).
//   node one-piece-sagas.mjs [--dry]   => backlog/<date>_one-piece-sagas_PRE6.txt, _data/one-piece/sagas.json
import fs from "fs";
const DRY = process.argv.includes("--dry"), today = new Date().toISOString().slice(0, 10);
const H = { headers: { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" } };
const api = "https://onepiece.fandom.com/api.php";
const p = (await (await fetch(`${api}?action=parse&page=Story_Arcs&prop=wikitext|revid&format=json`, H)).json()).parse;
const wt = p.wikitext["*"], ref = `S854|"https://onepiece.fandom.com/wiki/Story_Arcs?oldid=${p.revid}"|S813|+${today}T00:00:00Z/11`;
// [fan wiki title, existing item, part, en label, en aliases]
const SAGAS = [
  ["East Blue Saga", null, "Q3905602", "East Blue Saga"],
  ["Arabasta Saga", "Q3055807", "Q3905602", "Alabasta Saga", ["Arabasta Saga"]],
  ["Sky Island Saga", "Q3055813", "Q3905602", "Sky Island Saga", ["Skypiea Saga"]],
  ["Water 7 Saga", "Q3055804", "Q3905602", "Water 7 Saga"],
  ["Thriller Bark Saga", "Q3055814", "Q3905602", "Thriller Bark Saga"],
  ["Summit War Saga", "Q3055810", "Q3905602", "Summit War Saga"],
  ["Fish-Man Island Saga", null, "Q3055811", "Fish-Man Island Saga"],
  ["Dressrosa Saga", "Q16674718", "Q3055811", "Dressrosa Saga"],
  ["Whole Cake Island Saga", "Q25389720", "Q3055811", "Whole Cake Island Saga", ["Four Emperors Saga"]],
  ["Wano Country Saga", null, "Q3055811", "Wano Country Saga"],
  ["Final Saga", null, "Q3055811", "Final Saga"]];
// French: the labels of the French wiki's Chronologie (its langlinks point partly to episode-guide subpages)
const FR = { "East Blue Saga": "Saga East Blue", "Arabasta Saga": "Saga Alabasta", "Sky Island Saga": "Saga Skypiea", "Water 7 Saga": "Saga Water Seven",
  "Thriller Bark Saga": "Saga Thriller Bark", "Summit War Saga": "Saga Guerre au Sommet", "Fish-Man Island Saga": "Saga Île des Hommes-Poissons",
  "Dressrosa Saga": "Saga Dressrosa", "Whole Cake Island Saga": "Saga Whole Cake Island", "Wano Country Saga": "Saga du pays des Wa", "Final Saga": "Saga Finale" };
// French Wikipedia's names of the cuts its lists (now these items) make
const FRA = { "Dressrosa Saga": "Saga Alliance Pirate", "Whole Cake Island Saga": "Saga Quatre Empereurs" };
const SKIPLL = { "Wano Country Saga": ["ca", "ru"] }, LANGS = ["es", "ca", "it", "pl", "pt", "ru", "tr"];
const D = {
  en: (c, e) => `saga of One Piece as fan wikis divide the story (chapters ${c}, episodes ${e})`,
  fr: (c, e) => `saga de One Piece selon le découpage des wikis de fans (chapitres ${c}, épisodes ${e})`,
  es: (c, e) => `saga de One Piece según la división de las wikis de fans (capítulos ${c}, episodios ${e})`,
  ca: (c, e) => `saga de One Piece segons la divisió dels wikis de fans (capítols ${c}, episodis ${e})`,
  it: (c, e) => `saga di One Piece secondo la suddivisione delle wiki dei fan (capitoli ${c}, episodi ${e})`,
  pl: (c, e) => `saga One Piece według podziału wiki fanów (rozdziały ${c}, odcinki ${e})`,
  pt: (c, e) => `saga de One Piece segundo a divisão das wikis de fãs (capítulos ${c}, episódios ${e})`,
  ru: (c, e) => `сага «One Piece» по делению фанатских вики (главы ${c}, эпизоды ${e})`,
  tr: (c, e) => `hayran vikilerinin bölümlemesine göre One Piece destanı (manga bölümleri ${c}, anime bölümleri ${e})` };
// arcs per saga: "*[[:Category:… Chapters|Chapters]]: 7 (1-7)" / "Episodes: 5 (4-8)" under each ====arc====, saga = ===…===
const ranges = {}; let saga = null;
for (const line of wt.split("\n")) {
  const s = line.match(/^===\[\[([^\]|]+)\]\]===\s*$/); if (s) { saga = SAGAS.some(x => x[0] === s[1]) ? s[1] : null; continue; }
  if (!saga) continue;
  const r = line.match(/^\*\[\[:Category:[^\]]*\|(Chapters|Episodes)\]\]:\s*[\d?]+\s*\(([^)]*)\)/); if (!r) continue;
  const nums = [...r[2].matchAll(/\d+/g)].map(m => +m[0]), k = r[1] === "Chapters" ? "ch" : "ep", o = (ranges[saga] ||= { ch: [], ep: [] });
  o[k].push(...nums); if (/present|TBA|ongoing|-\s*$/i.test(r[2])) o[k + "Open"] = true;
}
// episodes: the arc lines only cover canon arcs, the anime-only ones at a saga's edge (Goat Island, Ice Hunter, Silver Mine …)
// sit in another section without ranges. Ranges as the wiki's per-arc tables give them, filler arcs included; Z's Ambition
// (575–578) in no saga, since the English wiki lists it under Fish-Man Island and the French one under Dressrosa
const EP = { "East Blue Saga": [1, 61], "Arabasta Saga": [62, 135], "Sky Island Saga": [136, 206], "Water 7 Saga": [207, 325],
  "Thriller Bark Saga": [326, 384], "Summit War Saga": [385, 516], "Fish-Man Island Saga": [517, 574], "Dressrosa Saga": [579, 746],
  "Whole Cake Island Saga": [747, 889], "Wano Country Saga": [890, 1085], "Final Saga": [1086, null] };
for (const [t, [a, b]] of Object.entries(EP)) { const r = ranges[t]; if (Math.min(...r.ep) < a || (b && Math.max(...r.ep) > b)) throw new Error(`canon episodes of ${t} outside ${a}–${b}`); r.ep = b ? [a, b] : [a]; }
// langlinks of the saga pages
const ll = (await (await fetch(`${api}?action=query&prop=langlinks&lllimit=500&format=json&titles=${encodeURIComponent(SAGAS.map(s => s[0]).join("|"))}`, H)).json()).query.pages;
const LL = {}; for (const pg of Object.values(ll)) LL[pg.title] = Object.fromEntries((pg.langlinks || []).map(l => [l.lang, l["*"]]));
const out = [], ids = [], dash = "–";
for (const [i, [t, Q, part, en, aliases = []]] of SAGAS.entries()) {
  const r = ranges[t]; if (!r?.ch.length || !r.ep.length) throw new Error(`no ranges for ${t}`);
  const open = i === SAGAS.length - 1, c = open ? `${Math.min(...r.ch)}${dash}` : `${Math.min(...r.ch)}${dash}${Math.max(...r.ch)}`,
    e = open ? `${Math.min(...r.ep)}${dash}` : `${Math.min(...r.ep)}${dash}${Math.max(...r.ep)}`;
  const X = Q || "LAST"; if (!Q) out.push("CREATE");
  out.push(`${X}|Len|"${en}"`, `${X}|Den|"${D.en(c, e)}"`);
  for (const a of aliases) out.push(`${X}|Aen|"${a}"`);
  if (Q) out.push(`${X}|Aen|"One Piece: ${en === "Whole Cake Island Saga" ? "Four Emperors Saga" : en}"`);
  out.push(`${X}|Lfr|"${FR[t]}"`, `${X}|Dfr|"${D.fr(c, e)}"`);
  const fl = LL[t]?.fr?.split("/").pop(); if (fl && fl !== FR[t]) out.push(`${X}|Afr|"${fl}"`);
  if (FRA[t]) out.push(`${X}|Afr|"${FRA[t]}"`);
  for (const l of LANGS) { const n = LL[t]?.[l]; if (!n || SKIPLL[t]?.includes(l)) continue;
    out.push(`${X}|L${l}|"${n}"`, `${X}|D${l}|"${D[l](c, e)}"`); ids.push([X, `${l}.onepiece:${n.replace(/ /g, "_")}`]); }
  if (t === "East Blue Saga") out.push(`${X}|Lde|"East Blue Saga"`, `${X}|Dde|"Saga von One Piece nach der Einteilung der Fan-Wikis (Kapitel ${c}, Episoden ${e})"`);
  if (!Q) out.push(`${X}|P31|Q2620972|${ref}`);
  out.push(`${X}|P361|${part}|P1545|"${SAGAS.filter(s => s[2] === part).findIndex(s => s[0] === t) + 1}"|${ref}`);
  if (!open) out.push(`${X}|P1113|${Math.max(...r.ep) - Math.min(...r.ep) + 1}|${ref}`);
  out.push(`${X}|P6262|"onepiece:${t.replace(/ /g, "_")}"`);
  for (const [x, id] of ids.splice(0)) out.push(`${x}|P6262|"${id}"`);
}
// follows / followed by between the 7 existing ones only; the new ones get theirs in the arcs batch, which looks them up
for (let i = 1; i < SAGAS.length; i++) if (SAGAS[i][1] && SAGAS[i - 1][1]) out.push(`${SAGAS[i][1]}|P155|${SAGAS[i - 1][1]}`, `${SAGAS[i - 1][1]}|P156|${SAGAS[i][1]}`);
// the division for the arcs script (which saga an anime-only arc falls in)
fs.writeFileSync("../_data/one-piece/sagas.json", JSON.stringify(SAGAS.map(([t, Q, part]) => ({ title: t, item: Q, part, ep: EP[t] })), null, 1));
const f = `../_data/QuickStatements/backlog/${today}_one-piece-sagas_PRE6.txt`;
if (DRY) console.log(out.join("\n")); else { fs.writeFileSync(f, ["One Piece: the 11 sagas as the fan wikis divide the story", ...out].join("\n") + "\n"); console.log(`written ${out.filter(l => l === "CREATE").length} CREATE + ${SAGAS.filter(s => s[1]).length} existing to ${f}`); }
for (const [t] of SAGAS) console.log(t, JSON.stringify({ ch: [Math.min(...ranges[t].ch), Math.max(...ranges[t].ch)], ep: [Math.min(...ranges[t].ep), Math.max(...ranges[t].ep)] }));
