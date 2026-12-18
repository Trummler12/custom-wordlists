// Japanese voice actors (P725, qualifier P407 Japanese) referenced to the anime's official cast page (Deep Research 2026-12-09,
// `done/Anime_Official_Cast_Pages.md`). The pages differ in layout (Toei's list, "キャラ CV：声優", cards), so no layout is
// parsed: the page's text pieces are walked in order, and a piece that is the ja label or alias of one of the franchise's
// characters, followed by a piece that is the ja label or alias of exactly one human, is a pair. Both sides must be on
// Wikidata already, which keeps menus, staff lists and news out. Where the statement exists, QuickStatements adds the
// reference (and the qualifier) to it.
//   node official-cast.mjs "<url>><anime QID>" … [--dry]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs"; import { norm, charactersByJa } from "./franchise-characters.mjs";
const args = process.argv.slice(2), dry = args.includes("--dry"), PAIRS = args.filter(a => !a.startsWith("--")).map(a => a.split(">"));
const T = new Date().toLocaleDateString("sv-SE"), H = { "User-Agent": "wordlists-analysis/1.0" }, sleep = ms => new Promise(r => setTimeout(r, ms));
const ent = s => s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(+d)).replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCodePoint(parseInt(h, 16)));
const q = x => x.split("/").pop();
const out = ["Anime characters: their Japanese voice actors, referenced to the anime's official cast page"], seen = new Set(), chars = {};
// a third part names a copy saved beforehand, for sites that answer scripts with a bot challenge
for (const [url, R, saved] of PAIRS) try {
  const buf = saved ? fs.readFileSync(saved) : Buffer.from(await (await fetch(url, { headers: H })).arrayBuffer()), cs = /charset=["']?([\w-]+)/i.exec(buf.toString("latin1"))?.[1] || "utf-8";
  const html = new TextDecoder(/^(shift_jis|sjis|x-sjis)$/i.test(cs) ? "shift_jis" : cs).decode(buf); await sleep(800);
  // text pieces in page order; "キャラ CV：声優", "キャラ（声：声優）", "キャラ：声優" and "キャラ……声優" split at the separator
  // inline tags inside a name (Demon Slayer sets rare kanji apart: 竈門<sp>禰</sp>豆子) go, furigana with them
  // two adjacent spans are two fields (jojo-portal: <span class="position">キャラ</span><span class="name">声優</span>); a line break after ・ stays inside the name
  const pieces = ent(html.replace(/<(script|style|rt|rp)[\s\S]*?<\/\1>/gi, " ").replace(/<\/span>\s*<span\b/gi, "</span><br><span").replace(/・\s*<br\s*\/?>/gi, "・").replace(/<\/?(span|sp|ruby|rb|em|strong|b|i|a)\b[^>]*>/gi, "")).split(/<[^>]+>/).flatMap(t => t.split(/CV[.．:：]?|声[：:]|[：:／/（）()]|…+/)).map(t => t.replace(/\s+/g, " ").trim()).filter(t => t && t.length <= 30);
  chars[R] ||= await charactersByJa(R); const C = chars[R];
  // people: every piece that is no character, looked up as a ja label or alias of a human (with and without the space)
  const cand = [...new Set(pieces.filter(p => !C[norm(p)]).flatMap(p => [p, p.replace(/\s+/g, "")]))].filter(p => /\p{Script=Han}|\p{Script=Katakana}|\p{Script=Hiragana}/u.test(p) || /^[A-Z][A-Za-z.]*(?: [A-Z][A-Za-z.]*){0,2}$/.test(p)); // stage names in Latin script (KENN)
  const P = {};
  for (let k = 0; k < cand.length; k += 40) { for (const b of await sparql(`SELECT ?p ?n WHERE { VALUES ?n { ${cand.slice(k, k + 40).map(n => `"${n.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"@ja`).join(" ")} } ?p rdfs:label|skos:altLabel ?n ; wdt:P31 wd:Q5 }`))
    (P[norm(b.n)] ||= new Set()).add(q(b.p)); await sleep(300); }
  // a name shared by several people (小野大輔: a voice actor and a footballer) goes to the one who voices, if exactly one does;
  // a lone namesake whose occupations are all outside acting and singing is no match (a jockey matched an animator's name)
  const all = [...new Set(Object.values(P).flatMap(v => [...v]))], voice = new Set(), perform = new Set(), hasOcc = new Set();
  for (let k = 0; k < all.length; k += 100) { for (const b of await sparql(`SELECT DISTINCT ?p ?o WHERE { VALUES ?p { ${all.slice(k, k + 100).map(x => "wd:" + x).join(" ")} } ?p wdt:P106 ?o }`)) {
    const p = q(b.p), o = q(b.o); hasOcc.add(p); if (["Q2405480", "Q622807", "Q11481802"].includes(o)) voice.add(p);
    if (["Q2405480", "Q622807", "Q11481802", "Q33999", "Q10800557", "Q10798782", "Q2259451", "Q177220", "Q1371925"].includes(o)) perform.add(p); } await sleep(300); }
  for (const [k, v] of Object.entries(P)) { const w = [...v].filter(x => voice.has(x));
    if (v.size > 1) { if (w.length === 1) P[k] = new Set(w); } else if (![...v].some(x => perform.has(x) || !hasOcc.has(x))) delete P[k]; }
  let pairs = 0, added = 0;
  // a kana-only piece between name and actor is the name's reading (pierrot: 黒崎一護 / くろさきいちご / (CV:森田成一))
  for (let i = 0; i < pieces.length - 1; i++) { const c = C[norm(pieces[i])]; let skip = 0;
    // between the name and the actor a site may put a reading, a nickname in brackets, the name in Latin capitals and "CV" (heroaca-movie.com)
    while (skip < 3 && pieces[i + 1 + skip] && !P[norm(pieces[i + 1 + skip])] && !C[norm(pieces[i + 1 + skip])] && (/^[\p{Script=Hiragana}\p{Script=Katakana}ー・\s]+$/u.test(pieces[i + 1 + skip]) || /^[（(「].*[）)」]$/.test(pieces[i + 1 + skip]) || /^[A-Z][A-Z .“”"'\-]+$/.test(pieces[i + 1 + skip]) || /^(CV|C\.V\.|声)[:：.]?$/i.test(pieces[i + 1 + skip]))) skip++;
    const p = P[norm(pieces[i + 1 + skip] || "")];
    if (c?.size !== 1 || p?.size !== 1) continue; pairs++; const [cq] = c, [pq] = p; if (seen.has(`${cq}|${pq}`)) continue; seen.add(`${cq}|${pq}`);
    out.push(`${cq}|P725|${pq}|P407|Q5287|S854|"${url}"|S813|+${T}T00:00:00Z/11`); added++; }
  console.log(`${url} (${R}): pieces ${pieces.length} | characters known ${Object.keys(C).length} | people found ${Object.keys(P).length} | pairs ${pairs} | lines ${added}`); } catch (e) { console.log(`${url}: ${e.message.slice(0, 200)}`); }
if (dry) console.log(out.slice(1).join("\n"));
else { fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_official-cast-voice-actors.txt`, import.meta.url), out.join("\n") + "\n"); console.log(`written ${out.length - 1}`); }
