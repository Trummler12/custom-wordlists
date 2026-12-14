// Japanese voice actors (P725, qualifier P407 Japanese) referenced to the anime's official cast page (Deep Research 2026-12-09,
// `done/Anime_Official_Cast_Pages.md`). The pages differ in layout (Toei's list, "キャラ CV：声優", cards), so no layout is
// parsed: the page's text pieces are walked in order, and a piece that is the ja label or alias of one of the franchise's
// characters, followed by a piece that is the ja label or alias of exactly one human, is a pair. Both sides must be on
// Wikidata already, which keeps menus, staff lists and news out. Where the statement exists, QuickStatements adds the
// reference (and the qualifier) to it.
//   node official-cast.mjs "<url>><anime QID>" … [--dry]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs"; import { norm, charactersByJa } from "./franchise-characters.mjs";
const args = process.argv.slice(2), dry = args.includes("--dry"), PAIRS = args.filter(a => !a.startsWith("--")).map(a => a.split(">"));
const T = new Date().toLocaleDateString("sv-SE"), H = { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" }, sleep = ms => new Promise(r => setTimeout(r, ms));
const ent = s => s.replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#(\d+);/g, (m, d) => String.fromCodePoint(+d)).replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCodePoint(parseInt(h, 16)));
const q = x => x.split("/").pop();
const out = ["Anime characters: their Japanese voice actors, referenced to the anime's official cast page"], seen = new Set(), chars = {};
for (const [url, R] of PAIRS) try {
  const html = await (await fetch(url, { headers: H })).text(); await sleep(800);
  // text pieces in page order; "キャラ CV：声優" and "キャラ：声優" split at the separator
  // inline tags inside a name (Demon Slayer sets rare kanji apart: 竈門<sp>禰</sp>豆子) go, furigana with them
  const pieces = ent(html.replace(/<(script|style|rt|rp)[\s\S]*?<\/\1>/gi, " ").replace(/<\/?(span|sp|ruby|rb|em|strong|b|i|a)\b[^>]*>/gi, "")).split(/<[^>]+>/).flatMap(t => t.split(/CV[.．:：]?|[：:／/（）()]/)).map(t => t.replace(/\s+/g, " ").trim()).filter(t => t && t.length <= 30);
  chars[R] ||= await charactersByJa(R); const C = chars[R];
  // people: every piece that is no character, looked up as a ja label or alias of a human (with and without the space)
  const cand = [...new Set(pieces.filter(p => !C[norm(p)]).flatMap(p => [p, p.replace(/\s+/g, "")]))].filter(p => /\p{Script=Han}|\p{Script=Katakana}|\p{Script=Hiragana}/u.test(p));
  const P = {};
  for (let k = 0; k < cand.length; k += 40) { for (const b of await sparql(`SELECT ?p ?n WHERE { VALUES ?n { ${cand.slice(k, k + 40).map(n => `"${n.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"@ja`).join(" ")} } ?p rdfs:label|skos:altLabel ?n ; wdt:P31 wd:Q5 }`))
    (P[norm(b.n)] ||= new Set()).add(q(b.p)); await sleep(300); }
  let pairs = 0, added = 0;
  for (let i = 0; i < pieces.length - 1; i++) { const c = C[norm(pieces[i])], p = P[norm(pieces[i + 1])];
    if (c?.size !== 1 || p?.size !== 1) continue; pairs++; const [cq] = c, [pq] = p; if (seen.has(`${cq}|${pq}`)) continue; seen.add(`${cq}|${pq}`);
    out.push(`${cq}|P725|${pq}|P407|Q5287|S854|"${url}"|S813|+${T}T00:00:00Z/11`); added++; }
  console.log(`${url} (${R}): pieces ${pieces.length} | characters known ${Object.keys(C).length} | people found ${Object.keys(P).length} | pairs ${pairs} | lines ${added}`); } catch (e) { console.log(`${url}: ${e.message.slice(0, 200)}`); }
if (dry) console.log(out.slice(1).join("\n"));
else { fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_official-cast-voice-actors.txt`, import.meta.url), out.join("\n") + "\n"); console.log(`written ${out.length - 1}`); }
