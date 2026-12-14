// A fan wiki's characters from their infoboxes (usage: node fandom-characters.mjs <wiki> <Category:…>… [--prefix=a,b])
// => _data/characters/<wiki>.json: per page title, revid, name fields (kanji, romaji, english), gender, species, debut fields
// (manga, anime), status, the language links that link back, and the item that already has this wiki's ID
import fs from "fs";
import { sparql } from "./wd.mjs";
const H = { headers: { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" } };
const args = process.argv.slice(2), wiki = args[0], cats = args.filter(a => a.startsWith("Category:"));
const prefixes = ((args.find(a => a.startsWith("--prefix=")) || "").slice(9) || wiki).split(",");
const api = `https://${wiki}.fandom.com/api.php`;
const get = async u => { for (let i = 0; i < 5; i++) { try { const r = await fetch(u, H); if (r.ok) return await r.json(); } catch {} await new Promise(r => setTimeout(r, 2000 * (i + 1))); } throw new Error(u); };
const titles = new Set();
for (const cat of cats) { let cont = "";
  do { const j = await get(`${api}?action=query&list=categorymembers&cmtitle=${encodeURIComponent(cat)}&cmnamespace=0&cmlimit=500&format=json${cont}`);
    j.query.categorymembers.forEach(m => titles.add(m.title)); cont = j.continue ? `&cmcontinue=${encodeURIComponent(j.continue.cmcontinue)}` : ""; } while (cont); }
const T = [...titles];
// a template's parameters, nested templates kept whole
const params = body => { const p = {}; let d = 0, cur = "";
  const parts = []; for (let i = 0; i < body.length; i++) { const c = body[i], n = body[i + 1];
    if ((c === "{" && n === "{") || (c === "[" && n === "[")) { d++; cur += c + n; i++; continue; }
    if ((c === "}" && n === "}") || (c === "]" && n === "]")) { d--; cur += c + n; i++; continue; }
    if (c === "|" && !d) { parts.push(cur); cur = ""; continue; } cur += c; } parts.push(cur);
  for (const x of parts.slice(1)) { const m = x.match(/^\s*([^=]+?)\s*=\s*([\s\S]*)$/); if (m) p[m[1].toLowerCase().replace(/[\s_]+/g, " ").replace(/ō/g, "o")] = m[2].trim(); } return p; };
// the first field present among a field's names on the different wikis
const fld = (p, ...k) => k.map(x => p[x]).find(v => v && v.trim());
// each wiki's character box: "Infobox/Character" (Black Clover), "Character Infobox" (Jujutsu Kaisen, Dr. Stone, MHA), …
const TPL = { "kimetsu-no-yaiba": "Character", kenshin: "Charabox", hunterxhunter: "Hunterpedia:Character", gintama: "Character[ _]Box",
  fairytail: "Character[ _]Template[ _]\\(Fairy[ _]Tail\\)", bleach: "Bleach[ _]Wiki:Character[ _]Template[^|\\n}]*" };
// a box without a Japanese name field (Bleach): the lead's {{Translation|Ichigo Kurosaki|黒崎 一護|Kurosaki Ichigo}} or {{Nihongo|…}}
const leadJa = t => (t.match(/\{\{\s*(?:Translation|Nihongo)\s*\|[^|{}]*\|([^|{}]*)/i) || [])[1]?.trim() || "";
const tplRe = new RegExp(`\\{\\{\\s*(${TPL[wiki] || "Infobox[ /_]?Character|Character[ _]Infobox"})\\s*(\\||\\n|\\}\\})`, "i");
const box = t => { const i = t.search(tplRe); if (i < 0) return null; let d = 0;
  for (let k = i; k < t.length - 1; k++) { if (t[k] === "{" && t[k + 1] === "{") { d++; k++; } else if (t[k] === "}" && t[k + 1] === "}") { d--; k++; if (!d) return params(t.slice(i + 2, k - 1)); } } return null; };
const plain = s => (s || "").replace(/<!--[\s\S]*?-->/g, "").replace(/\{\{Q?Ref[^{}]*\}\}/gi, "").replace(/\{\{(?:Sub|Small)\|([^{}]*)\}\}/gi, "$1").replace(/\{\{Ruby\|([^|{}]*)\|[^{}]*\}\}/gi, "$1").replace(/<ref[\s\S]*?(<\/ref>|\/>)/g, "").replace(/<sup>[\s\S]*?<\/sup>/g, "")
  .replace(/<br\s*\/?>/gi, "; ").replace(/<[^>]+>/g, "").replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/'''?/g, "").replace(/\s+/g, " ").trim();
const out = [];
for (let i = 0; i < T.length; i += 20) {
  const j = await get(`${api}?action=query&prop=revisions|langlinks&lllimit=500&rvprop=content|ids&rvslots=main&format=json&titles=${encodeURIComponent(T.slice(i, i + 20).join("|"))}`);
  for (const pg of Object.values(j.query.pages)) {
    const t = pg.revisions?.[0]?.slots.main["*"] || "", p = box(t); if (!p) { out.push({ title: pg.title, box: false }); continue; }
    out.push({ title: pg.title, revid: pg.revisions[0].revid, box: true, kanji: plain(fld(p, "kanji", "japanese", "japanese name", "jname", "kana")) || plain(leadJa(t)), romaji: plain(fld(p, "romaji", "rname", "romanized name")), english: plain(fld(p, "english", "english name", "ename")),
      gender: plain(p.gender), species: plain(fld(p, "species", "race")), status: plain(p.status),
      manga: plain(fld(p, "manga", "manga debut", "mangadebut", "debut", "lesson")), anime: plain(fld(p, "anime", "anime debut", "animedebut", "debutanime", "episode")),
      langs: Object.fromEntries((pg.langlinks || []).map(l => [l.lang, l["*"]])) });
  }
}
// language links count only if they link back (see fandom-story-arcs.mjs)
const key = t => t.replace(/_/g, " ").trim().replace(/^./, c => c.toUpperCase());
// one request per language and 50 titles: one per character and language took Demon Slayer (about 20 editions) past 50 minutes
const byLang = {};
for (const c of out.filter(c => c.box)) { for (const [l, t] of Object.entries(c.langs)) (byLang[l] ||= []).push([c, t]); c.langs = {}; }
for (const [l, pairs] of Object.entries(byLang)) for (let i = 0; i < pairs.length; i += 50) {
  const part = pairs.slice(i, i + 50);
  const q = await get(`https://${wiki}.fandom.com/${l}/api.php?action=query&prop=langlinks&lllang=en&lllimit=max&redirects=1&format=json&titles=${encodeURIComponent(part.map(p => p[1]).join("|"))}`).catch(() => null);
  if (!q?.query) continue;
  const to = {}; for (const m of [...(q.query.normalized || []), ...(q.query.redirects || [])]) to[m.from] = m.to;
  const fin = t => { let x = t; for (let k = 0; k < 3 && to[x]; k++) x = to[x]; return x; };
  const pages = Object.fromEntries(Object.values(q.query.pages || {}).map(p => [p.title, p]));
  for (const [c, t] of part) { const f = fin(t), pg = pages[f], back = pg?.langlinks?.[0]?.["*"];
    if (pg && !("missing" in pg) && pg.ns === 0 && back && key(back.split("#")[0]) === key(c.title)) c.langs[l] = f; } }
const ids = await sparql(`SELECT ?i ?id WHERE { VALUES ?p { ${prefixes.map(p => `"${p}"`).join(" ")} } ?i wdt:P6262 ?id FILTER(STRBEFORE(?id, ":") = ?p) }`, { fresh: true });
const byId = {}; for (const b of ids) byId[key(b.id.slice(b.id.indexOf(":") + 1))] = b.i.split("/").pop();
for (const c of out) c.item = byId[key(c.title)] || null;
fs.mkdirSync("../_data/characters", { recursive: true });
fs.writeFileSync(`../_data/characters/${wiki}.json`, JSON.stringify({ wiki, cats, characters: out }, null, 0).replace(/\},\{"title"/g, '},\n{"title"'));
const C = out.filter(c => c.box), count = f => Object.entries(C.reduce((m, c) => (m[f(c)] = (m[f(c)] || 0) + 1, m), {})).sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k || "(none)"} ${n}`).join(", ");
console.log(`${wiki}: pages ${out.length} | with box ${C.length} | with item ${C.filter(c => c.item).length} | kanji ${C.filter(c => c.kanji).length} | manga debut ${C.filter(c => c.manga).length}`);
console.log("gender:", count(c => c.gender)); console.log("species:", count(c => c.species).slice(0, 600));
