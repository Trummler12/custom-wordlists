// Naruto: the arc pages' summary sections state what their boxes don't ("covers chapters 34 to 115 of the manga and episodes 20
// to 67 of the Naruto anime", "spans through volumes 4-13" with a databook reference, the 編 name in {{translation}}, "preceded by
// … followed by …"). Reads them for the arcs of _data/arcs/naruto.json and writes the fields into it (ja, chapters, episodes
// per anime, volumes, prev, next, part, filler), so fandom-arc-creates.mjs can build the items as for the other wikis.
//   node naruto-arc-summaries.mjs
import "./ua.mjs"; import fs from "node:fs";
const F = new URL("../_data/arcs/naruto.json", import.meta.url), J = JSON.parse(fs.readFileSync(F, "utf8")), sleep = ms => new Promise(r => setTimeout(r, ms));
const UA = { headers: { "User-Agent": "wordlists-analysis/1.0 (https://www.wikidata.org/wiki/User:Trummler12)" }, signal: AbortSignal.timeout(60000) };
const num = s => +s.replace(/,/g, "");
const link = s => s && (s.match(/\[\[([^\]|#]+)/) || [])[1]?.trim();
for (const a of J.arcs) { if (/^Plot of/.test(a.title)) continue;
  const j = await fetch(`https://naruto.fandom.com/api.php?action=parse&page=${encodeURIComponent(a.title)}&prop=wikitext&section=0&format=json&formatversion=2&redirects=1`, UA).then(r => r.json());
  const w = j.parse?.wikitext || "", s = (w.match(/<section begin=summary \/>([\s\S]*?)<section end=summary \/>/) || [, w])[1];
  const flat = s.replace(/<ref[\s\S]*?(<\/ref>|\/>)/g, "").replace(/\{\{translation\|([^|}]*)\|[^}]*\}\}/gi, "$1").replace(/'''?/g, "");
  const tr = s.match(/\{\{translation\|[^|}]*\|([^|}]*)\|/i); a.ja = tr ? tr[1].trim() : null;
  const ch = flat.match(/chapters?\s+(\d[\d,]*)\s*(?:to|through|-|–)\s*(?:chapter\s+)?(\d[\d,]*)/i);
  a.chapters = ch ? [num(ch[1]), num(ch[2])] : null;
  // episodes: every span ("episodes 152 to 169, as well as episodes 172 to 175", "episode 188 to episode 205", "episodes 144 to 151")
  // and the anime the summary names ("of the Naruto: Shippūden anime", "an arc of the … anime"); without a name, the part decides
  const an = (flat.match(/(Naruto: Shipp[uū]den|Boruto: Naruto Next Generations|Boruto|Naruto)(?:'')?\s+anime/i) || [])[1];
  a.anime = an ? (/shipp/i.test(an) ? "Shippuden" : /boruto/i.test(an) ? "Boruto" : "Naruto") : null;
  a.episodeParts = []; for (const m of flat.matchAll(/episodes?\s+((?:(?:from\s+)?(?:episode\s+)?\d+\s*(?:to|through|-|–|and)\s*(?:episode\s+)?\d+(?:\s*(?:,|and|as well as|, and)\s*)?)+)/gi))
    for (const p of m[1].matchAll(/(\d+)\s*(?:to|through|-|–)\s*(?:episode\s+)?(\d+)|(\d+)\s+and\s+(\d+)/g)) a.episodeParts.push(p[1] ? [+p[1], +p[2]] : [+p[3], +p[4]]);
  a.episodeParts = [...new Map(a.episodeParts.map(p => [p.join("-"), p])).values()];
  a.episodes = a.episodeParts.length ? [Math.min(...a.episodeParts.map(p => p[0])), Math.max(...a.episodeParts.map(p => p[1]))] : null;
  const v = s.match(/volumes?\s+(\d+)\s*(?:-|–|to)\s*(\d+)/i); a.vols = v ? [+v[1], +v[2]] : null; a.volRef = (s.match(/volumes?[^<]{0,40}<ref>([^<]*)<\/ref>/i) || [])[1] || null;
  a.prev = link((s.match(/preceded by (\[\[[^\]]+\]\])/i) || [])[1]); a.next = link((s.match(/followed by (\[\[[^\]]+\]\])/i) || [])[1]);
  a.part = (flat.match(/from (Part I{1,3}|Boruto|the Blank Period)/i) || [])[1] || null; a.filler = /filler|anime[- ]only|anime original/i.test(flat);
  a.summary = flat.replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/\{\{[^}]*\}\}/g, "").trim().slice(0, 900);
  await sleep(200); }
fs.writeFileSync(F, JSON.stringify(J, null, 1));
for (const a of J.arcs) console.log([a.title, a.ja, a.chapters?.join("–"), a.anime + " " + (a.episodeParts || []).map(p => p.join("–")).join(","), a.vols?.join("–"), a.prev, a.next, a.part, a.filler ? "filler" : ""].join(" | "));
