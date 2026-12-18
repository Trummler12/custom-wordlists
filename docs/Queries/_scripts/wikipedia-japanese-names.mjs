// Character names from the French and Spanish Wikipedias' character pages, which write each name beside the Japanese one:
// fr {{Japonais|French|Japanese|romaji}} ("Eren Jäger" / エレン・イェーガー), es {{Nihongo|Spanish|Japanese|romaji}}. The key
// is the Japanese spelling: it must equal (spaces, ・ and furigana in brackets aside) the ja label or a ja alias of exactly one
// fictional character of the franchise (`franchise-characters.mjs`), so romanization differences never match the wrong one.
// Deep Research 2026-12-09 (`done/French_Character_Names_Anime_Sources.md`) pointed at the French pages.
// The franchise: the item of the series article (its sitelink), its media franchise, and the works based on or part of them.
// A name becomes the label where the item has none in the language (pending batches counted), else an alias. eswiki's names
// go to es: the pages don't tell Spain from Latin America.
//   node wikipedia-japanese-names.mjs [--lang=fr|es] "<character page>><series article>" … [--dry]   (one title: page = series article)
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs"; import { norm, charactersByJa } from "./franchise-characters.mjs";
const args = process.argv.slice(2), dry = args.includes("--dry"), PAIRS = args.filter(a => !a.startsWith("--")).map(a => a.split(">"));
const LG = args.find(a => a.startsWith("--lang="))?.slice(7) || "fr";
const CFG = { fr: { tpl: /\{\{\s*[Jj]aponais\s*\|([^{}]*)\}\}/g, desc: w => `personnage de fiction de ${w}`, what: "French", wiki: "French Wikipedia" },
              es: { tpl: /\{\{\s*(?:[Nn]ihongo|[Jj]apon[eé]s)\s*\|([^{}]*)\}\}/g, desc: w => `personaje ficticio de ${w}`, what: "Spanish", wiki: "Spanish Wikipedia" } }[LG];
const T = new Date().toLocaleDateString("sv-SE"), H = { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" }, sleep = ms => new Promise(r => setTimeout(r, ms));
// the API answers "too many requests" in plain text when pressed: wait and retry
const wiki = async url => { for (let i = 0; i < 6; i++) { const t = await (await fetch(url, { headers: H })).text(); try { return JSON.parse(t); } catch { await sleep(30000 * (i + 1)); } } throw new Error(`no JSON from ${url}`); };
const plain = s => s.replace(/<ref[^>]*\/>|<ref[^>]*>[\s\S]*?<\/ref>/g, "").replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/'{2,}/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
const QS = new URL("../_data/QuickStatements/", import.meta.url), re = new RegExp(`^(Q\\d+)\\|([LDA])(${LG})\\|"(.*)"$`, "gm");
const on = {}; for (const dir of ["", "labels/", "backlog/", "checking/", "importing/"]) { const d = new URL(dir, QS); if (!fs.existsSync(d)) continue;
  for (const f of fs.readdirSync(d).filter(f => f.endsWith(".txt"))) for (const m of fs.readFileSync(new URL(f, d), "utf8").matchAll(re)) (on[`${m[1]}|${m[2]}`] ||= []).push(m[4]); }
const out = [`Fictional characters: ${CFG.what} names as ${CFG.wiki}'s character pages give them beside the Japanese name`], seen = new Set();
for (const [page, series = page] of PAIRS) {
  const j = await wiki(`https://${LG}.wikipedia.org/w/api.php?action=parse&format=json&redirects=1&prop=wikitext&page=${encodeURIComponent(page)}`); await sleep(500);
  const w = j.parse?.wikitext?.["*"]; if (!w) { console.log(`${page}: no page`); continue; }
  // ja (normalized) => names in page order; a link inside the template carries a "|" of its own
  const flat = w.replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, "$2");
  const pairs = new Map(); for (const m of flat.matchAll(CFG.tpl)) {
    const pos = m[1].split("|").filter(p => !/^\s*\d+\s*=/.test(p) || /^\s*[123]\s*=/.test(p)).map(p => p.replace(/^\s*[123]\s*=/, ""));
    // only Japanese and romaji inside ("===Zenitsu Agatsuma===\n;{{Nihongo|我妻 善逸|Agatsuma Zenitsu}}"): the name is the heading
    // above, if no blank line lies between, or a bold name right before the template ("'''Goku''' ({{Nihongo|…")
    if (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(pos[0] || "") && !/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(pos[1] || "")) {
      const pre = flat.slice(Math.max(0, m.index - 400), m.index), h = [...pre.matchAll(/\n(=+)\s*([^=\n]+?)\s*\1[ \t]*\n/g)].pop();
      const bold = pre.match(/'''([^'\n]+)'''\s*[(（]?\s*$/);
      // group headings ("Finca Mariposa", "Familia Ubuyashiki", "Gyutaro y Daki") sit above several entries: every word of the
      // name must be in the romaji ("Gen'ya" = "Genya")
      const words = s => new Set((s || "").normalize("NFKD").replace(/\p{M}/gu, "").replace(/['’]/g, "").toLowerCase().split(/[^a-z]+/).filter(x => x.length >= 2));
      const ok = n => { const r = words(pos[1]), w = [...words(n)]; return n && w.length && w.every(x => r.has(x)); };
      const nm = [h && !pre.slice(h.index + h[0].length).includes("\n\n") ? h[2] : null, bold?.[1]].find(ok); if (!nm) continue; pos.splice(0, 2, nm, pos[0]); }
    // "孫 悟空 (そん ごくう)": the reading in brackets is no part of the name
    let name = plain(pos[0] || "").replace(/^["«“„\s]+|["»”\s]+$/g, ""), ja = norm((pos[1] || "").replace(/[(（][^)）]*[)）]/g, ""));
    // eswiki writes some names in running text in lower case ("marrón" for Maron)
    if (/^\p{Ll}/u.test(name) && !/^(de|von|van|le|la|el)\s/.test(name)) name = name[0].toUpperCase() + name.slice(1);
    if (!name || !ja || /[{}"]/.test(name) || name.length > 60) continue;
    (pairs.get(ja) || pairs.set(ja, []).get(ja)).includes(name) || pairs.get(ja).push(name); }
  const pp = await wiki(`https://${LG}.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&redirects=1&prop=pageprops&ppprop=wikibase_item&titles=${encodeURIComponent(series)}`); await sleep(500);
  const R = pp.query.pages[0].pageprops?.wikibase_item; if (!R) { console.log(`${page}: series article ${series} has no item`); continue; }
  const work = (await sparql(`SELECT ?l WHERE { wd:${R} rdfs:label ?l FILTER(LANG(?l) = "${LG}") }`))[0]?.l || series;
  let byJa; try { byJa = await charactersByJa(R); } catch (e) { console.log(`${page}: ${e.message}`); continue; }
  const Q = [...new Set(Object.values(byJa).flatMap(s => [...s]))];
  for (let k = 0; k < Q.length; k += 200) for (const b of await sparql(`SELECT ?i ?k ?t WHERE { VALUES ?i { ${Q.slice(k, k + 200).map(q => "wd:" + q).join(" ")} } { ?i rdfs:label ?t BIND("L" AS ?k) } UNION { ?i schema:description ?t BIND("D" AS ?k) } UNION { ?i skos:altLabel ?t BIND("A" AS ?k) } FILTER(LANG(?t) = "${LG}") }`, { fresh: true }))
    (on[`${b.i.split("/").pop()}|${b.k}`] ||= []).push(b.t);
  let lab = 0, ali = 0, none = 0, amb = 0;
  for (const [ja, names] of pairs) { const c = byJa[ja]; if (!c) { none++; continue; } if (c.size > 1) { amb++; continue; } const q = [...c][0];
    for (const [i, n] of names.entries()) { if (seen.has(`${q}|${n}`)) continue; seen.add(`${q}|${n}`);
      const L = on[`${q}|L`] || [], A = on[`${q}|A`] || []; if ([...L, ...A].some(x => x.toLowerCase() === n.toLowerCase())) continue;
      if (!L.length && i === 0) { out.push(`${q}|L${LG}|"${n}"`); on[`${q}|L`] = [n]; lab++;
        if (!(on[`${q}|D`] || []).length) { const d = CFG.desc(work); out.push(`${q}|D${LG}|"${d}"`); on[`${q}|D`] = [d]; } }
      else { out.push(`${q}|A${LG}|"${n}"`); (on[`${q}|A`] ||= []).push(n); ali++; } } }
  console.log(`${page} (${R} ${work}): names ${pairs.size} | characters with ja ${Object.keys(byJa).length} | labels ${lab} | aliases ${ali} | no match ${none} | ambiguous ${amb}`); }
if (dry) console.log(out.slice(1).slice(0, 40).join("\n"));
else { fs.writeFileSync(new URL(`backlog/${T}_${LG}wiki-japanese-names.txt`, QS), out.join("\n") + "\n"); console.log(`written ${out.length - 1}`); }
