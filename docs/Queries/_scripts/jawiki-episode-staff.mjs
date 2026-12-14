// Screenwriter, storyboard, episode director and animation directors per anime episode from jawiki's {{エピソードリスト/base}} tables.
// Episodes match by ja title among the series' episode items; persons by their jawiki link, or, unlinked, by a ja label
// that exactly one human with an animation/directing/writing occupation holds (namesakes otherwise).
//   node jawiki-episode-staff.mjs "<jawiki page>><series QID>" … [--dry]
import fs from "fs";
import "./ua.mjs";
import { sparql } from "./wd.mjs";
const H = { headers: { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const wiki = async url => { for (let i = 0; i < 6; i++) { const t = await (await fetch(url, H)).text(); try { return JSON.parse(t); } catch { await sleep(30000 * (i + 1)); } } throw new Error(`no JSON from ${url}`); };
const DRY = process.argv.includes("--dry"), jobs = process.argv.slice(2).filter(a => !a.startsWith("--")).map(a => a.split(">"));
// 演出 is the episode director; 作画監督 is animator + role "animation director", the pairing P6942's own example shows
const COL = { "脚本": "P58", "絵コンテ": "P3275", "演出": "P57", "作画監督": "P6942/Q779815", "総作画監督": "P6942/Q136445335" };
// "/" too: Wikidata joins an episode's segments as "A / B / C", the table gives them one by one
// Wikidata writes furigana in square brackets ("垣根帝督[ダークマター]"), the table as {{Ruby}}: only the base text counts
const normT = s => (s || "").normalize("NFKC").replace(/\[[^\]]*\]/g, "").replace(/[\s「」『』【】“”"'’!！?？・、。,.:：〜~\-ー―\/]/g, "").toLowerCase();
const unwrap = s => s.replace(/\{\{\s*(?:nobr|nowrap|small)\s*\|([^{}]*)\}\}/gi, "$1").replace(/<ref[^>]*\/>|<ref[^>]*>[\s\S]*?<\/ref>/g, "")
  .replace(/\{\{\s*(?:R|Sfnp?|efn2?|Refnest|注|要出典|Harvnb)\s*\|(?:[^{}]|\{\{[^{}]*\}\})*\}\}/gi, "");
// "{{hlist-comma|[[紅優]]|鵜飼ゆうき}}", "A<br />B", "A、B" => [{ text, link }]
function persons(v) {
  v = unwrap(v).replace(/\{\{\s*hlist(?:-comma)?\s*\|([^{}]*)\}\}/gi, (_, x) => x.replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, "[[$1¦$2]]").split("|").join("、"));
  return v.split(/<br\s*\/?>|、|，|\n/).map(p => p.trim().replace(/^'''|'''$/g, "")).filter(Boolean).map(p => {
    const m = p.match(/^\[\[([^\]|¦]+)(?:[|¦]([^\]]+))?\]\]$/); if (m) return { text: (m[2] || m[1]).trim(), link: m[1].trim() };
    return /[\[\]{}=<>]/.test(p) ? null : { text: p, link: null }; }).filter(Boolean);
}
const out = [], jaFix = [];
for (const [page, S] of jobs) {
  const j = await wiki(`https://ja.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(page)}&prop=wikitext|revid&redirects=1&format=json`);
  const w = j.parse?.wikitext?.["*"]; if (!w) { console.log(`${page}: no page`); continue; }
  const url = `https://ja.wikipedia.org/w/index.php?title=${encodeURIComponent(j.parse.title.replace(/ /g, "_"))}&oldid=${j.parse.revid}`;
  // rows: { title, number, staff: { P58: [persons] … } }
  const rows = []; let cols = null, carry = {};
  for (const m of w.matchAll(/\{\{\s*エピソードリスト\/base(\/header)?\s*\n?((?:[^{}]|\{\{(?:[^{}]|\{\{[^{}]*\}\})*\}\})*)\}\}/g)) {
    const P = {}; for (const part of m[2].replace(/\{\{(?:[^{}]|\{\{[^{}]*\}\})*\}\}|\[\[[^\]]*\]\]/g, x => x.replace(/\|/g, "\u0001")).split("|")) {
      const k = part.indexOf("="); if (k > 0) P[part.slice(0, k).trim()] = part.slice(k + 1).replace(/\u0001/g, "|").trim(); }
    if (m[1]) { cols = {}; carry = {}; for (const [k, v] of Object.entries(P)) { const n = k.match(/^Aux(\d+)$/); if (n) cols[n[1]] = unwrap(v).replace(/\s/g, ""); } continue; }
    if (!cols) continue;
    // a "Chapter" row (第1期) is a heading, no table row a RowSpan counts
    if (!Object.keys(P).some(k => /^(Number|Title[A-Z]?|Aux\d+)$/.test(k))) continue;
    const vals = {};
    for (const [i, c] of Object.entries(carry)) if (c.left > 0) { vals[i] = c.v; c.left--; }
    for (const [k, v] of Object.entries(P)) { const n = k.match(/^Aux(\d+)$/); if (!n) continue; const i = +n[1];
      const span = +(P[`Aux${i}ColSpan`] || 1), rs = +(P[`Aux${i}RowSpan`] || 1);
      for (let c = i; c < i + span; c++) { vals[c] = v; if (rs > 1) carry[c] = { v, left: rs - 1 }; } }
    const staff = {}; for (const [i, v] of Object.entries(vals)) { const p = COL[cols[i]]; if (p) staff[p] = persons(v); }
    // segments: Kaguya-sama as TitleA, TitleB … in one row; Takagi-san as rows of their own, numbered "!INVISIBLE" after the first
    // furigana and line-break templates: "{{Ruby|幻想殺し|イマジンブレイカー}}" => the base text, "{{jbr|この自称女神と|{{wbr}}異世界転生を！}}" => joined
    const clean = t => unwrap(t || "").replace(/\{\{\s*wbr\s*\}\}/gi, "").replace(/\{\{\s*ruby\s*\|([^{}|]*)\|[^{}]*\}\}/gi, "$1")
      .replace(/\{\{\s*jbr\s*\|([^{}]*)\}\}/gi, (_, x) => x.split("|").join("")).replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/'''?/g, "").trim();
    const title = P.Title !== undefined ? clean(P.Title) : Object.keys(P).filter(k => /^Title[A-Z]$/.test(k)).sort().map(k => clean(P[k])).join(" / ");
    if (P.Number === "!INVISIBLE" && rows.length) { const prev = rows[rows.length - 1]; if (title) prev.title += " / " + title;
      for (const [p, ps] of Object.entries(staff)) prev.staff[p] = [...(prev.staff[p] || []), ...ps.filter(x => !(prev.staff[p] || []).some(y => y.text === x.text))]; continue; }
    rows.push({ title, number: (P.Number || "").replace(/\D/g, ""), staff });
  }
  // plain wikitables (Conan, Pokémon): a header row naming サブタイトル and staff columns; rowspan/colspan laid out on a grid
  const protect = s => s.replace(/\[\[[^\]]*\]\]|\{\{(?:[^{}]|\{\{(?:[^{}]|\{\{[^{}]*\}\})*\}\})*\}\}/g, x => x.replace(/\|/g, "\u0001").replace(/!/g, "\u0002"));
  const restore = s => s.replace(/\u0001/g, "|").replace(/\u0002/g, "!");
  for (const t of w.matchAll(/\{\|[^\n]*wikitable[^\n]*\n([\s\S]*?)\n\|\}/g)) {
    let head = null; const pend = {};
    for (const rowText of protect(t[1]).split(/\n\|-[^\n]*/)) {
      const cells = [];
      for (const line of rowText.split("\n")) {
        if (/^[!|](?![}+-])/.test(line)) for (const c of line.slice(1).split(line[0] === "!" ? /!!|\|\|/ : /\|\|/)) cells.push({ h: line[0] === "!", raw: c });
        else if (cells.length && line.trim()) cells[cells.length - 1].raw += "\n" + line;
      }
      if (!cells.length) continue;
      const parsed = cells.map(c => { const k = c.raw.indexOf("|"), attrs = k >= 0 && /=/.test(c.raw.slice(0, k)) ? c.raw.slice(0, k) : "";
        const v = attrs ? c.raw.slice(k + 1) : c.raw; const n = a => +((attrs.match(new RegExp(a + `\\s*=\\s*"?(\\d+)`)) || [])[1] || 1);
        return { h: c.h, v: restore(v).trim(), rs: n("rowspan"), cs: n("colspan") }; });
      if (parsed.every(c => c.h)) { const names = parsed.flatMap(c => Array(c.cs).fill(unwrap(c.v).replace(/<[^>]*>|\s/g, "")));
        if (names.some(x => /サブタイトル/.test(x)) && names.some(x => COL[x])) { head = names; for (const k in pend) delete pend[k]; } continue; }
      if (!head) continue;
      const vals = []; let col = 0;
      const fill = () => { while (pend[col]?.left > 0) { vals[col] = pend[col].v; pend[col].left--; col++; } };
      for (const c of parsed) { fill(); for (let x = 0; x < c.cs; x++) { vals[col] = c.v; if (c.rs > 1) pend[col] = { v: c.v, left: c.rs - 1 }; col++; } }
      fill(); for (const k in pend) if (+k >= col && pend[k].left > 0) { vals[k] = pend[k].v; pend[k].left--; }
      const ti = head.findIndex(x => /サブタイトル/.test(x)); if (vals[ti] === undefined) continue;
      // two segments in one cell ("はねろ！コイキング<hr />かぶれ！ヤドキング"): Wikidata joins them as "A / B"
      const title = unwrap(vals[ti]).replace(/\s*<hr\s*\/?>\s*/g, " / ").replace(/<br\s*\/?>[\s\S]*$/, "").replace(/\{\{\s*ruby\s*\|([^{}|]*)\|[^{}]*\}\}/gi, "$1").replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/'''?|<[^>]*>/g, "").trim();
      const staff = {}; head.forEach((x, i) => { if (COL[x] && vals[i] !== undefined) staff[COL[x]] = persons(vals[i]).filter(p => /\p{L}/u.test(p.text)); });
      const ni = head.findIndex(x => /^(総話数|話数|話)$/.test(x));
      if (title) rows.push({ title, number: (vals[ni] || "").replace(/\D/g, ""), staff });
    }
  }
  // episode items of the series (directly or through a season) with their ja label and aliases
  const eps = await sparql(`SELECT DISTINCT ?e ?ja ?en ?lja ?dja ?o WHERE { { ?e wdt:P179 wd:${S} } UNION { ?e wdt:P4908 ?s . ?s wdt:P179 wd:${S} }
    ?e wdt:P31 wd:Q102364578 . OPTIONAL { ?e rdfs:label|skos:altLabel ?ja FILTER(LANG(?ja) = "ja") } OPTIONAL { ?e rdfs:label ?en FILTER(LANG(?en) = "en") }
    OPTIONAL { ?e rdfs:label ?lja FILTER(LANG(?lja) = "ja") } OPTIONAL { ?e schema:description ?dja FILTER(LANG(?dja) = "ja") }
    OPTIONAL { ?e p:P179 [ ps:P179 wd:${S} ; pq:P1545 ?o ] } }`, { fresh: true });
  const byT = {}, byEn = {}, info = {};
  for (const b of eps) { const q = b.e.split("/").pop(); if (b.ja) (byT[normT(b.ja)] ||= new Set()).add(q); if (b.en) (byEn[normT(b.en)] ||= new Set()).add(q);
    info[q] = { lja: b.lja, dja: b.dja, o: b.o }; }
  const sja = (await sparql(`SELECT ?l WHERE { wd:${S} rdfs:label ?l FILTER(LANG(?l) = "ja") }`))[0]?.l;
  // existing staff statements, so only gaps are written
  const have = new Set(); const epIds = [...new Set(eps.map(b => b.e.split("/").pop()))];
  for (let k = 0; k < epIds.length; k += 200) for (const b of await sparql(`SELECT ?e ?p ?v ?r WHERE { VALUES ?e { ${epIds.slice(k, k + 200).map(q => "wd:" + q).join(" ")} }
      VALUES (?p ?ps) { (p:P58 ps:P58) (p:P3275 ps:P3275) (p:P57 ps:P57) (p:P6942 ps:P6942) } ?e ?p ?st . ?st ?ps ?v OPTIONAL { ?st pq:P3831 ?r } }`))
    have.add(`${b.e.split("/").pop()}|${b.p.split("/").pop()}${b.r ? "/" + b.r.split("/").pop() : ""}|${b.v.split("/").pop()}`);
  // persons: linked ones by sitelink, unlinked by a unique ja label among occupation-fitting humans
  const all = rows.flatMap(r => Object.values(r.staff).flat()), links = [...new Set(all.filter(p => p.link).map(p => p.link))], byLink = {};
  for (let k = 0; k < links.length; k += 50) { const r = await wiki(`https://ja.wikipedia.org/w/api.php?action=query&prop=pageprops&ppprop=wikibase_item&redirects=1&titles=${encodeURIComponent(links.slice(k, k + 50).join("|"))}&format=json`);
    const to = {}; for (const x of [...(r.query.normalized || []), ...(r.query.redirects || [])]) to[x.from] = x.to;
    const q = {}; for (const pg of Object.values(r.query.pages || {})) if (pg.pageprops?.wikibase_item) q[pg.title] = pg.pageprops.wikibase_item;
    for (const l of links.slice(k, k + 50)) { let t = l; for (let n = 0; n < 3 && to[t]; n++) t = to[t]; if (q[t]) byLink[l] = q[t]; } }
  const linkedHum = new Set(); const lq = [...new Set(Object.values(byLink))];
  // jawiki links namesakes too ([[山本彩]] the singer, [[堀内良平]] the politician): a linked person must fit by occupation as
  // well, or have none on Wikidata. Plain "writer" doesn't count, it lets singer-songwriters and novelists in
  const OCC = "anim|director|screenwriter|storyboard|illustrator|mangaka|manga artist|character design";
  for (let k = 0; k < lq.length; k += 150) for (const b of await sparql(`SELECT ?h WHERE { VALUES ?h { ${lq.slice(k, k + 150).map(q => "wd:" + q).join(" ")} } ?h wdt:P31 wd:Q5 .
      FILTER(NOT EXISTS { ?h wdt:P106 [] } || EXISTS { ?h wdt:P106 ?o . ?o rdfs:label ?ol FILTER(LANG(?ol) = "en" && REGEX(?ol, "${OCC}")) }) }`)) linkedHum.add(b.h.split("/").pop());
  // no occupation on Wikidata: the article's first sentence decides ([[鈴木真彦]] in the Conan table is a kickboxer)
  const noOcc = new Set(); for (let k = 0; k < lq.length; k += 150) for (const b of await sparql(`SELECT ?h WHERE { VALUES ?h { ${lq.slice(k, k + 150).map(q => "wd:" + q).join(" ")} } FILTER NOT EXISTS { ?h wdt:P106 [] } }`)) noOcc.add(b.h.split("/").pop());
  const check = Object.entries(byLink).filter(([, q]) => noOcc.has(q) && linkedHum.has(q)).map(([l]) => l);
  for (let k = 0; k < check.length; k += 20) { const r = await wiki(`https://ja.wikipedia.org/w/api.php?action=query&prop=extracts&exintro=1&explaintext=1&exchars=200&exlimit=20&redirects=1&titles=${encodeURIComponent(check.slice(k, k + 20).join("|"))}&format=json`);
    const to = {}; for (const x of [...(r.query.normalized || []), ...(r.query.redirects || [])]) to[x.from] = x.to;
    const ex = {}; for (const pg of Object.values(r.query.pages || {})) ex[pg.title] = pg.extract || "";
    for (const l of check.slice(k, k + 20)) { let t = l; for (let n = 0; n < 3 && to[t]; n++) t = to[t];
      if (!/アニメ|演出|脚本|監督|作画|絵コンテ|映像作家/.test(ex[t] || "")) linkedHum.delete(byLink[l]); } }
  const names = [...new Set(all.filter(p => !p.link).map(p => p.text))], byName = {};
  const esc = s => s.replace(/\\/g, "\\\\").replace(/"/g, '\\"');
  // unlinked: mangaka and illustrators out (村上勉, 山本正文 the etcher), and anyone born before 1940 (鈴木伸一, 1933)
  for (let k = 0; k < names.length; k += 40) for (const b of await sparql(`SELECT DISTINCT ?h ?n WHERE { VALUES ?n { ${names.slice(k, k + 40).map(n => `"${esc(n)}"@ja`).join(" ")} }
      ?h rdfs:label|skos:altLabel ?n ; wdt:P31 wd:Q5 ; wdt:P106 ?o . ?o rdfs:label ?ol FILTER(LANG(?ol) = "en" && REGEX(?ol, "anim|director|screenwriter|storyboard|character design"))
      OPTIONAL { ?h p:P569/psv:P569 [ wikibase:timeValue ?born ; wikibase:timePrecision ?pr ] FILTER(?pr >= 9) } FILTER(!BOUND(?born) || YEAR(?born) >= 1940) }`))
    (byName[b.n] ||= new Set()).add(b.h.split("/").pop());
  const who = p => p.link ? (linkedHum.has(byLink[p.link]) ? byLink[p.link] : null) : (byName[p.text]?.size === 1 ? [...byName[p.text]][0] : null);
  let matched = 0, lines = 0, unmatched = [], unknown = 0;
  for (const r of rows) {
    // an English subtitle ("STONE WORLD") matches the en label; Wikidata's ja label is then missing or a katakana
    // transcription ("ストーン ワールド"): the official title becomes the label, the old one an alias
    let e = byT[normT(r.title)], viaEn = false;
    if (!e && /^[\x20-\x7E]+$/.test(r.title)) { e = byEn[normT(r.title)]; viaEn = !!e; }
    if (!e || e.size !== 1) { unmatched.push(`${r.number} ${r.title}${e ? " (ambiguous)" : ""}`); continue; }
    const E = [...e][0]; matched++;
    if (viaEn && info[E].lja !== r.title) {
      if (info[E].lja) jaFix.push(`${E}|Aja|"${info[E].lja}"`);
      jaFix.push(`${E}|Lja|"${r.title}"`);
      if (!info[E].dja && sja && info[E].o) jaFix.push(`${E}|Dja|"アニメ『${sja}』の第${info[E].o}話"`); }
    for (const [p, ps] of Object.entries(r.staff)) for (const x of ps) { const h = who(x); if (!h) { unknown++; continue; }
      if (have.has(`${E}|${p}|${h}`)) continue; have.add(`${E}|${p}|${h}`);
      const [pp, role] = p.split("/");
      out.push(`${E}|${pp}|${h}${role ? `|P3831|${role}` : ""}|S143|Q177837|S4656|"${url}"`); lines++; }
  }
  console.log(`${page} (${S}): rows ${rows.length} | episode items with ja ${Object.keys(byT).length} | matched ${matched} | statements ${lines} | persons without item ${unknown}`);
  if (unmatched.length) console.log(`  unmatched e.g. ${unmatched.slice(0, 8).join(" ; ")}`);
}
if (!DRY && jaFix.length) { const f = `../_data/QuickStatements/backlog/${new Date().toISOString().slice(0, 10)}_jawiki-episode-titles-ja.txt`;
  fs.writeFileSync(f, ["Anime episodes: Japanese labels with the official subtitle as Japanese Wikipedia gives it", ...jaFix].join("\n") + "\n"); console.log(`written ${jaFix.length} to ${f}`); }
else console.log(jaFix.join("\n"));
if (!DRY && out.length) { const f = `../_data/QuickStatements/backlog/${new Date().toISOString().slice(0, 10)}_jawiki-episode-staff.txt`;
  fs.writeFileSync(f, ["Anime episodes: screenwriter, storyboard artist, episode director and animation directors from the Japanese Wikipedia episode tables", ...out].join("\n") + "\n"); console.log(`written ${out.length} to ${f}`); }
else console.log(out.slice(0, 30).join("\n"));
