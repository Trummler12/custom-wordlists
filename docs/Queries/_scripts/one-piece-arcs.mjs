// One Piece story arcs, after the sagas (one-piece-sagas.mjs, PRE6) are on Wikidata:
//  - the fan wiki's arcs (Story_Arcs: 33 canon arcs per saga, 16 anime-only ones) => CREATE, P361 their saga with the
//    place inside it; anime-only arcs fall in the saga whose episodes hold them, Z's Ambition in none (wikis disagree)
//  - the official site's 20 〇〇編 (one-piece.com/story, ja only, with manga and anime ranges) go on the same items: 東の海,
//    アラバスタ and 空島 are sagas, the rest an arc. Three 編 are wider than the fan arc of that name (Enies Lobby + Post-Enies
//    Lobby, Marineford + Post-War, Return to Sabaody + Fish-Man Island): the official range on the core arc, the fan wiki's
//    epilogue/prologue arc P361 that core arc instead of the saga
//  - other languages from the wiki's interlanguage links; German from opwiki.org where its arc covers the same episodes
// `--episodes` (after this batch is in): each anime episode P361 its fan arc; P155/P156 along the 20 official arcs.
//   node one-piece-arcs.mjs [--episodes] [--dry]
import fs from "fs";
import "./ua.mjs";
import { sparql } from "./wd.mjs";
const DRY = process.argv.includes("--dry"), EPS = process.argv.includes("--episodes"), today = new Date().toISOString().slice(0, 10);
const H = { headers: { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" } }, api = "https://onepiece.fandom.com/api.php", dash = "–";
// official 編
const html = await (await fetch("https://one-piece.com/story/index.html", H)).text(), arcs = [];
for (const c of html.split("el-card-block__item").slice(1)) {
  const href = (c.match(/href="(\/story\/[^"]+)"/) || [])[1], name = (c.match(/<h3>([^<]+)<\/h3>/) || [])[1]; if (!href || !name) continue;
  const t = {}; for (const m of c.matchAll(/<span>([^<]+)<\/span><\/dt>[\s\S]*?<p>([^<]+)<\/p>/g)) t[m[1]] = m[2];
  const ch = (t["原作"] || "").match(/(\d+)巻(\d+)話[～〜](?:(\d+)巻(\d+)話)?/), ep = (t["アニメ"] || "").match(/(\d+)話[～〜](?:(\d+)話)?/);
  arcs.push({ url: "https://one-piece.com" + href, name, chFrom: ch?.[2], chTo: ch?.[4], epFrom: ep?.[1], epTo: ep?.[2] });
}
arcs.sort((a, b) => a.epFrom - b.epFrom);
if (arcs.length !== 20) throw new Error(`expected 20 arcs, got ${arcs.length}`);
const OFF = { "東の海": "East Blue Saga", "アラバスタ": "Arabasta Saga", "空島": "Sky Island Saga", "デービーバックファイト": "Long Ring Long Land Arc",
  "ウォーターセブン": "Water 7 Arc", "エニエス・ロビー": "Enies Lobby Arc", "スリラーバーク": "Thriller Bark Arc", "シャボンディ諸島": "Sabaody Archipelago Arc",
  "女ヶ島アマゾン・リリー": "Amazon Lily Arc", "大監獄インペルダウン": "Impel Down Arc", "マリンフォード頂上戦争": "Marineford Arc", "魚人島": "Fish-Man Island Arc",
  "パンクハザード": "Punk Hazard Arc", "ドレスローザ": "Dressrosa Arc", "ゾウ": "Zou Arc", "ホールケーキアイランド": "Whole Cake Island Arc",
  "世界会議": "Levely Arc", "ワノ国": "Wano Country Arc", "エッグヘッド": "Egghead Arc", "エルバフ": "Elbaph Arc" };
const baseOf = name => name.match(/^(.*?)\(.*?\)編$/)?.[1] || name.replace(/編$/, "");
const INNER = { "Post-Enies Lobby Arc": "Enies Lobby Arc", "Post-War Arc": "Marineford Arc", "Return to Sabaody Arc": "Fish-Man Island Arc" };
// English label where the fan title spells the place the Japanese way; the fan title stays as alias
const LABEL = { "Arabasta Arc": "Alabasta Arc", "Post-Arabasta Arc": "Post-Alabasta Arc" };
const ALIAS = { "Long Ring Long Land Arc": ["Davy Back Fight Arc"], "Marineford Arc": ["Summit War Arc"], "Levely Arc": ["Reverie Arc"], "Warship Island Arc": ["Apis Arc"], "Ice Hunter Arc": ["Lovely Land Arc"] };
// fan arcs: canon under ===[[Saga]]=== / ====[[Arc]]====, anime-only as "*#'''[[Arc]]'''" with an Episodes line below
const P = (await (await fetch(`${api}?action=parse&page=Story_Arcs&prop=wikitext|revid&format=json`, H)).json()).parse;
const fanRef = `S854|"https://onepiece.fandom.com/wiki/Story_Arcs?oldid=${P.revid}"|S813|+${today}T00:00:00Z/11`;
const SAGAS = JSON.parse(fs.readFileSync("../_data/one-piece/sagas.json", "utf8")), fan = [];
const nums = s => s.replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g, "$1").split(/,|\band\b/).flatMap(p => { const m = p.match(/(\d+)\s*-\s*(\d+)/), n = p.match(/\d+/);
  return m ? Array.from({ length: m[2] - m[1] + 1 }, (_, i) => +m[1] + i) : n ? [+n[0]] : []; });
let saga = null, cur = null, h2 = "", h3 = false;
for (const line of P.wikitext["*"].split("\n")) {
  let m;
  if ((m = line.match(/^===\[\[([^\]|]+)\]\]===\s*$/))) { saga = SAGAS.some(s => s.title === m[1]) ? m[1] : null; cur = null; h3 = true; continue; }
  if (/^==[^=]/.test(line)) { saga = null; cur = null; h2 = line.replace(/=/g, "").trim(); h3 = false; }
  if (/^===[^=]/.test(line)) h3 = true;
  if ((m = line.match(/^====\[\[([^\]|]+)\]\]====/))) { cur = null; if (saga) fan.push(cur = { title: m[1], saga, canon: true, ch: [], ep: [] }); continue; }
  // TV specials and recaps further down use the same list form: anime-only arcs only from their own section
  if (h2 === "Anime-Only Arcs" && !h3 && (m = line.match(/^\*#'''\[\[([^\]|]+)\]\]'''/))) { fan.push(cur = { title: m[1], saga: null, canon: false, ch: [], ep: [] }); continue; }
  if (cur && (m = line.match(/^\*#?\*?\[\[:Category:[^\]]*\|(Chapters|Episodes)\]\]:\s*[\d?]+\s*\(([^)]*)\)/))) cur[m[1] === "Chapters" ? "ch" : "ep"].push(...nums(m[2]));
}
for (const a of fan.filter(a => !a.canon)) a.saga = SAGAS.find(s => a.ep.length && a.ep[0] >= s.ep[0] && (!s.ep[1] || a.ep.at(-1) <= s.ep[1]))?.title || null;
if (fan.filter(a => a.canon).length < 33 || fan.filter(a => !a.canon).length < 16) throw new Error(`fan arcs: ${fan.filter(a => a.canon).length} canon, ${fan.filter(a => !a.canon).length} anime-only`);
// items already there: sagas and (on a rerun) arcs, by their One Piece Wiki ID
const have = {}; for (const b of await sparql(`SELECT ?i ?id WHERE { ?i wdt:P6262 ?id FILTER(STRSTARTS(?id, "onepiece:") && REGEX(?id, "_(Saga|Arc)$")) }`, { fresh: true }))
  have[b.id.slice(9).replace(/_/g, " ")] = b.i.split("/").pop();
const Q = t => have[t] || (DRY ? `{${t}}` : null);
const offOf = {}; for (const [i, a] of arcs.entries()) { const base = baseOf(a.name); if (!OFF[base]) throw new Error(`unmapped 編 ${a.name}`); offOf[OFF[base]] = { ...a, base, i }; }
if (!EPS) {
  for (const s of SAGAS) if (!have[s.title] && !DRY) throw new Error(`saga not on Wikidata yet: ${s.title} (PRE6)`);
  // interlanguage links of every arc page; German by episode overlap with opwiki's arcs
  const LL = {};
  for (let i = 0; i < fan.length; i += 40) { const j = await (await fetch(`${api}?action=query&prop=langlinks&lllimit=500&format=json&titles=${encodeURIComponent(fan.slice(i, i + 40).map(a => a.title).join("|"))}`, H)).json();
    for (const pg of Object.values(j.query.pages)) LL[pg.title] = Object.fromEntries((pg.langlinks || []).map(l => [l.lang, l["*"].split("/").pop()])); }
  const opw = JSON.parse(fs.readFileSync("../_data/one-piece/opwiki-arcs.json", "utf8"));
  const deOf = a => { if (!a.ep.length) return null; const A = new Set(a.ep);
    const hit = opw.filter(o => { let n = 0; for (let e = o.from; e <= o.to; e++) n += A.has(e); return n / (A.size + (o.to - o.from + 1) - n) >= 0.8; });
    return hit.length === 1 ? hit[0].de : null; };
  const LANGS = ["fr", "es", "ca", "it", "pl", "pt", "ru", "tr"];
  const D = { // [canon, anime-only]
    en: [(c, e) => `story arc of One Piece (chapters ${c}, episodes ${e})`, e => `anime-only story arc of One Piece (episodes ${e})`],
    de: [(c, e) => `Handlungsbogen von One Piece (Kapitel ${c}, Episoden ${e})`, e => `Anime-exklusiver Handlungsbogen von One Piece (Episoden ${e})`],
    fr: [(c, e) => `arc narratif de One Piece (chapitres ${c}, épisodes ${e})`, e => `arc narratif de One Piece propre à l'anime (épisodes ${e})`],
    es: [(c, e) => `arco argumental de One Piece (capítulos ${c}, episodios ${e})`, e => `arco argumental de One Piece exclusivo del anime (episodios ${e})`],
    ca: [(c, e) => `arc argumental de One Piece (capítols ${c}, episodis ${e})`, e => `arc argumental de One Piece exclusiu de l'anime (episodis ${e})`],
    it: [(c, e) => `arco narrativo di One Piece (capitoli ${c}, episodi ${e})`, e => `arco narrativo di One Piece esclusivo dell'anime (episodi ${e})`],
    pl: [(c, e) => `łuk fabularny One Piece (rozdziały ${c}, odcinki ${e})`, e => `łuk fabularny One Piece obecny tylko w anime (odcinki ${e})`],
    pt: [(c, e) => `arco de história de One Piece (capítulos ${c}, episódios ${e})`, e => `arco de história de One Piece exclusivo do anime (episódios ${e})`],
    ru: [(c, e) => `сюжетная арка «One Piece» (главы ${c}, эпизоды ${e})`, e => `сюжетная арка «One Piece», только в аниме (эпизоды ${e})`],
    tr: [(c, e) => `One Piece hikâye arkı (manga bölümleri ${c}, anime bölümleri ${e})`, e => `yalnızca animede yer alan One Piece hikâye arkı (anime bölümleri ${e})`] };
  const rng = (a, b) => b ? `${a}${dash}${b}` : `${a}${dash}`, last = fan.filter(x => x.canon).at(-1).title;
  // place inside the saga: broadcast order (the fan wiki's tables), arcs without episodes (Elbaph so far) last
  const out = [], place = {};
  for (const s of SAGAS) fan.filter(a => a.saga === s.title && !INNER[a.title])
    .sort((x, y) => (x.ep[0] ?? 1e9) - (y.ep[0] ?? 1e9) || (x.ch[0] ?? 1e9) - (y.ch[0] ?? 1e9)).forEach((a, i) => place[a.title] = i + 1);
  // official data: ja, series ordinal, the official page
  const official = (X, o) => { const m = o.name.match(/^(.*?)\((.*?)\)編$/), ref = `S854|"${o.url}"|S813|+${today}T00:00:00Z/11`;
    const rj = o.epTo ? [`${o.chFrom}話～${o.chTo}話`, `${o.epFrom}話～${o.epTo}話`] : [`${o.chFrom}話～`, `${o.epFrom}話～`];
    out.push(`${X}|Lja|"${o.base}編"`, `${X}|Dja|"『ONE PIECE』のストーリー（原作${rj[0]}、アニメ${rj[1]}）"`);
    if (m) out.push(`${X}|Aja|"${o.name}"`, `${X}|Aja|"${m[2]}編"`);
    out.push(`${X}|P179|Q673|P1545|"${o.i + 1}"|${ref}`, `${X}|P179|Q710324|P1545|"${o.i + 1}"|${ref}`, `${X}|P856|"${o.url}"`); return ref; };
  for (const s of SAGAS) if (offOf[s.title]) official(Q(s.title), offOf[s.title]);
  for (const a of fan) {
    if (have[a.title]) continue;
    const o = offOf[a.title], X = "LAST", en = LABEL[a.title] || a.title, open = a.title === last;
    // ranges: the official ones where the item is an official 編, else the fan wiki's
    const c = o ? rng(o.chFrom, o.chTo) : a.ch.length ? (open ? rng(Math.min(...a.ch)) : rng(Math.min(...a.ch), Math.max(...a.ch))) : null;
    const e = o ? rng(o.epFrom, o.epTo) : a.ep.length ? (open ? rng(Math.min(...a.ep)) : rng(Math.min(...a.ep), Math.max(...a.ep))) : null;
    const d = l => a.canon ? D[l][0](c, e) : D[l][1](e);
    out.push("CREATE", `${X}|Len|"${en}"`, `${X}|Den|"${d("en")}"`);
    for (const al of [...(LABEL[a.title] ? [a.title] : []), ...(ALIAS[a.title] || [])]) out.push(`${X}|Aen|"${al}"`);
    const de = deOf(a); if (de) out.push(`${X}|Lde|"${de}"`, `${X}|Dde|"${d("de")}"`);
    for (const l of LANGS) { const n = LL[a.title]?.[l]; if (n) out.push(`${X}|L${l}|"${n}"`, `${X}|D${l}|"${d(l)}"`); }
    const ref = o ? official(X, o) : fanRef;
    out.push(`${X}|P31|Q2620972|${fanRef}`);
    if (place[a.title]) out.push(`${X}|P361|${Q(a.saga)}|P1545|"${place[a.title]}"|${fanRef}`);
    if (!o) { if (a.canon) out.push(`${X}|P179|Q673|${fanRef}`); out.push(`${X}|P179|Q710324|${fanRef}`); }
    const n = o ? (o.epTo ? o.epTo - o.epFrom + 1 : 0) : open ? 0 : a.ep.length; if (n) out.push(`${X}|P1113|${n}|${ref}`);
    out.push(`${X}|P6262|"onepiece:${a.title.replace(/ /g, "_")}"`);
    // wiki IDs for every language edition linked; labels only where a description template exists
    for (const [l, t] of Object.entries(LL[a.title] || {})) out.push(`${X}|P6262|"${l}.onepiece:${t.replace(/ /g, "_")}"`);
  }
  const f = `../_data/QuickStatements/backlog/${today}_POST6_one-piece-arcs_PRE3.txt`;
  const head = "One Piece: story arcs as the fan wikis divide them, with the official site's 編";
  if (DRY) console.log(out.join("\n"), `\n… ${out.length} lines, ${out.filter(l => l === "CREATE").length} CREATE`);
  else { fs.writeFileSync(f, [head, ...out].join("\n") + "\n"); console.log(`written ${out.filter(l => l === "CREATE").length} CREATE to ${f}`); }
  console.log(fan.map(a => `${a.canon ? "C" : "A"} ${a.title} | ${a.saga} | ch ${a.ch.length} ep ${a.ep.length}${INNER[a.title] ? " | in " + INNER[a.title] : ""}${offOf[a.title] ? " | 編 " + offOf[a.title].base : ""} | de ${deOf(a)} | ${Object.keys(LL[a.title] || {}).join(",")}`).join("\n"));
} else {
  // episodes: P361 their fan arc (the most specific); P155/P156 along the official 20; inner arcs P361 their core arc
  const missing = fan.filter(a => !have[a.title]).map(a => a.title); if (missing.length) throw new Error(`arcs not on Wikidata yet: ${missing.join(", ")}`);
  const eps = {}; for (const b of await sparql(`SELECT ?e ?o WHERE { ?e p:P179 [ ps:P179 wd:Q710324 ; pq:P1545 ?o ] ; wdt:P31/wdt:P279* wd:Q21191270 }`)) eps[b.o] = b.e.split("/").pop();
  const already = new Set((await sparql(`SELECT ?e ?a WHERE { ?e wdt:P361 ?a . ?a wdt:P6262 ?id FILTER(STRSTARTS(?id, "onepiece:")) }`)).map(b => b.e.split("/").pop() + b.a.split("/").pop()));
  const out = [], offQ = arcs.map(a => have[OFF[baseOf(a.name)]]);
  for (const [i, A] of offQ.entries()) { if (i > 0) out.push(`${A}|P155|${offQ[i - 1]}`); if (i < 19) out.push(`${A}|P156|${offQ[i + 1]}`); }
  for (const [t, core] of Object.entries(INNER)) out.push(`${have[t]}|P361|${have[core]}|${fanRef}`);
  for (const a of fan) for (const e of a.ep) if (eps[e] && !already.has(eps[e] + have[a.title])) out.push(`${eps[e]}|P361|${have[a.title]}|${fanRef}`);
  const f = `../_data/QuickStatements/backlog/${today}_POST3_one-piece-episode-arcs.txt`;
  if (DRY) console.log(out.slice(0, 20).join("\n"), out.length); else { fs.writeFileSync(f, ["One Piece: episodes part of their story arc; the official arcs in order", ...out].join("\n") + "\n"); console.log(`written ${out.length} to ${f}`); }
}
