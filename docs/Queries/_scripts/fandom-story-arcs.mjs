// Story arcs of a franchise from its fan wiki's arc pages (sources: Prompts/done/Story_Arcs_Sources_Anime_Manga.md): the members
// of the arc category, each read from its infobox (names differ per wiki: name/title, kanji/jname, saga, chapters/chapter,
// episodes/episode, previous/prev/previous arc, next/next arc) and the lead's {{Nihongo}}/{{jap}} for the Japanese name.
// Items already there by their wiki ID (P6262 "<prefix>:<title>"). An analysis file, no batch: arcs get modelled per franchise.
//   node fandom-story-arcs.mjs <wiki> <Category:…> [--prefix=a,b]   => _data/arcs/<wiki>.json
import fs from "fs";
import { sparql } from "./wd.mjs";
const H = { headers: { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" } };
const [wiki, cat] = process.argv.slice(2).filter(a => !a.startsWith("--")), api = `https://${wiki}.fandom.com/api.php`;
const prefixes = ((process.argv.find(a => a.startsWith("--prefix=")) || "").slice(9) || wiki).split(",");
const get = async u => { for (let i = 0; i < 5; i++) { try { const r = await fetch(u, H); if (r.ok) return await r.json(); } catch {} await new Promise(r => setTimeout(r, 2000 * (i + 1))); } throw new Error("fetch failed " + u); };
const titles = []; let cont = "";
do { const j = await get(`${api}?action=query&list=categorymembers&cmtitle=${encodeURIComponent(cat)}&cmlimit=500&cmnamespace=0&format=json${cont}`);
  titles.push(...j.query.categorymembers.map(m => m.title)); cont = j.continue ? `&cmcontinue=${encodeURIComponent(j.continue.cmcontinue)}` : ""; } while (cont);
const plain = s => (s || "").replace(/<br\s*\/?>/gi, " ").replace(/<sup>(.*?)<\/sup>/g, "$1").replace(/<[^>]+>/g, "").replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1")
  .replace(/'''?/g, "").replace(/\s+/g, " ").trim();
const link = s => (s || "").match(/\[\[([^\]|#]+)/)?.[1]?.trim() || null;
// numbers of a range field: from the links where the field links its chapters/episodes (the label if it is a number, else the
// target's number: "[[Chapter 8]] - [[Chapter 11|11]]", "[[Episode 137 (2011)|137]]"), else from the text without volume spans,
// totals and years ("Volumes 1 - 6 (Acts 1 - 47)", "71 - 90 (20 total)", "(1996 Anime)")
const range = s => { if (!s) return null;
  // also "(19 in total)", "(9 chapters)", "+ 1 side story", "+ 2 specials" (Attack on Titan Wiki)
  // and numbers inside a work's name ("Fairy Tail: 100 Years Quest 1 - 24", "FT100YQ 1 - 7")
  const strip = x => x.replace(/\(\s*\d+\s*(in\s+)?(total|chapters?|episodes?)[^)]*\)|\+\s*\d+\s*(side stor(y|ies)|specials?|extras?|OVAs?)|\(\s*\d{4}[^)]*\)|\bvol(?:ume)?s?\.?\s*\d+(\s*[-–]\s*\d+)?/gi, " ")
    .replace(/\b\d+\s+Years?\s+Quest\b|\b[A-Za-z]+\d+[A-Za-z]+\w*\b/g, " ");
  // OVAs, specials and films have numbers of their own ("[[Episode OVA 1|OVA 1]]", Gintama's Love Potion arc): not the series' count
  const links = [...s.matchAll(/\[\[([^\]|]*)(?:\|([^\]]*))?\]\]/g)], side = m => /\b(OVA|OAD|special|movie|film)\b/i.test(m[0]);
  if (links.length && links.every(side)) return null;
  const fromLinks = links.filter(m => !side(m)).map(m => /^\s*\d+\s*$/.test(m[2] || "") ? +m[2] : +(strip(m[1]).match(/\d+/)?.[0] ?? NaN)).filter(x => !isNaN(x));
  const n = fromLinks.length ? fromLinks : [...strip(plain(s)).matchAll(/\d+/g)].map(m => +m[0]);
  // still running ("Episode 48 - present", "340 - ???"): no end
  return n.length ? [Math.min(...n), /present|ongoing|TBA|current|\?\?/i.test(s) ? null : Math.max(...n)] : null; };
// a template's whole text from its opening, nested templates included
const tpl = (t, re) => { const i = t.search(re); if (i < 0) return null; let d = 0;
  for (let k = i; k < t.length - 1; k++) { if (t[k] === "{" && t[k + 1] === "{") { d++; k++; } else if (t[k] === "}" && t[k + 1] === "}") { d--; k++; if (!d) return t.slice(i + 2, k - 1); } } return null; };
const JA = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;
// reading aids off: {{Furigana|選|せん|挙|きょ}} => 選挙, {{Ruby|最|さい}} => 最
const furi = s => s.replace(/\{\{Furigana\|([^}]*)\}\}/gi, (_, x) => x.split("|").filter((_, k) => k % 2 === 0).join("")).replace(/\{\{Ruby\|([^|}]*)(\|[^}]*)?\}\}/gi, "$1");
// the spans of a field that skips ("22 - 24, 30", "1 - 19, 27 - 33, 66 - 73"): only when there is a gap, else null; in a
// field that links its numbers, a span without a numbered link is something else ("[[Dr. Stone Ryusui]] (c. 84-89)": chapters)
const numLink = x => /\[\[[^\]]*\d[^\]]*\]\]/.test(x);
const parts = s => { if (!s) return null; let raw = s.split(/,(?!\d{3})|;|<br\s*\/?>|\n/); if (raw.some(numLink)) raw = raw.filter(numLink);
  const segs = raw.map(range).filter(Boolean).sort((a, b) => a[0] - b[0]), m = [];
  for (const r of segs) { const l = m[m.length - 1]; if (l && l[1] != null && r[0] <= l[1] + 1) l[1] = r[1] == null ? null : Math.max(l[1], r[1]); else m.push([...r]); }
  return m.length > 1 ? m : null; };
const pick = (p, ...k) => { for (const x of k) if (p[x] != null && p[x] !== "") return p[x]; return null; };
const arcs = [];
for (let i = 0; i < titles.length; i += 40) {
  const j = await get(`${api}?action=query&prop=revisions|langlinks&lllimit=500&rvprop=content|ids&rvslots=main&format=json&titles=${encodeURIComponent(titles.slice(i, i + 40).join("|"))}`);
  for (const pg of Object.values(j.query.pages)) {
    const t = pg.revisions?.[0]?.slots.main["*"] || "", box = t.match(/\{\{([^{}|]*(?:Arc|Infobox)[^{}|]*)\|((?:[^{}]|\{\{[^{}]*\}\})*)\}\}/i), p = {};
    if (box) for (const part of box[2].split(/\n\s*\|/)) { const m = part.match(/^\s*([^=]+?)\s*=\s*([\s\S]*)$/); if (m) p[m[1].toLowerCase()] = m[2].trim(); }
    // the lead's {{Nihongo|English|日本語|romaji}} / {{jap|…}} / {{Japanese|日本語|romaji}}: the first parameter in Japanese script
    const nih = tpl(t, /\{\{\s*(Nihongo|jap|Japanese)\s*\|/i), nihJa = nih && furi(nih).split("|").slice(1).map(plain).find(x => JA.test(x));
    const kanji = [pick(p, "kanji", "jname", "japanese", "jp", "japanese name")].map(x => x && furi(x)).find(x => x && JA.test(x)) || nihJa || null;
    arcs.push({ title: pg.title, revid: pg.revisions?.[0]?.revid, box: box?.[1]?.trim() || null, name: plain(pick(p, "name", "title", "title1")) || pg.title,
      ja: kanji ? plain(kanji).replace(/\s+/g, "") : null,
      // the wiki's own flag that it made the name up or translated it itself (Attack on Titan Wiki)
      unofficial: /\{\{\s*Unofficial[ _](name|translation)/i.test(t) ? /translation/i.test(t.match(/\{\{\s*Unofficial[ _]\w+/i)[0]) ? "translation" : "name" : null,
      saga: link(pick(p, "saga", "series", "part")), chapters: range(pick(p, "chapters", "chapter", "manga chapters", "manga")),
      episodes: range(pick(p, "episodes", "episode", "anime episodes", "anime")),
      chapterParts: parts(pick(p, "chapters", "chapter", "manga chapters", "manga")), episodeParts: parts(pick(p, "episodes", "episode", "anime episodes", "anime")),
      prev: link(pick(p, "previous", "prev", "previous arc")), next: link(pick(p, "next", "next arc")), vols: range(pick(p, "volumes", "vol", "volume")),
      langs: Object.fromEntries((pg.langlinks || []).map(l => [l.lang, l["*"]])) });
  }
}
// a language link counts only if its page exists in the main namespace and links back to this arc (Black Clover's es
// "Arco de la Reencarnación" hangs on the wrong arc, MHA's ru links point at navigation templates, Reborn's de at missing pages)
const key = t => t.replace(/_/g, " ").trim().replace(/^./, c => c.toUpperCase());
for (const a of arcs) { const ok = {}, dropped = {};
  for (const [l, t] of Object.entries(a.langs)) {
    const q = await get(`https://${wiki}.fandom.com/${l}/api.php?action=query&prop=langlinks&lllang=en&redirects=1&format=json&titles=${encodeURIComponent(t)}`).catch(() => null);
    const pg = q && Object.values(q.query?.pages || {})[0], back = pg?.langlinks?.[0]?.["*"];
    const red = (q?.query?.redirects || [])[0]?.to; if (pg && !("missing" in pg) && pg.ns === 0 && back && key(back.split("#")[0]) === key(a.title)) ok[l] = red || t; else dropped[l] = t; }
  a.langs = ok; if (Object.keys(dropped).length) a.langsDropped = dropped; }
const ids = await sparql(`SELECT ?i ?id WHERE { VALUES ?p { ${prefixes.map(p => `"${p}"`).join(" ")} } ?i wdt:P6262 ?id FILTER(STRBEFORE(?id, ":") = ?p) }`);
const byId = {}; for (const b of ids) byId[b.id.slice(b.id.indexOf(":") + 1).replace(/_/g, " ")] = b.i.split("/").pop();
for (const a of arcs) a.item = byId[a.title] || null;
arcs.sort((a, b) => (a.chapters?.[0] ?? a.episodes?.[0] ?? 1e9) - (b.chapters?.[0] ?? b.episodes?.[0] ?? 1e9));
fs.mkdirSync("../_data/arcs", { recursive: true });
fs.writeFileSync(`../_data/arcs/${wiki}.json`, JSON.stringify({ wiki, category: cat, arcs }, null, 0).replace(/\},\{"title"/g, '},\n{"title"'));
const n = k => arcs.filter(a => a[k]).length;
console.log(`${wiki}: arcs ${arcs.length} | box ${n("box")} | ja ${n("ja")} | saga ${n("saga")} | chapters ${n("chapters")} | episodes ${n("episodes")} | with item ${n("item")} | sagas: ${[...new Set(arcs.map(a => a.saga).filter(Boolean))].join("; ")}`);
