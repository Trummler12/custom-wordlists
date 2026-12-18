// A franchise's animated works from Anime News Network's encyclopedia (research 2026-12-14, Anime_Specials_Sources_D: one
// "related" graph per franchise lists TV, OAV, movie, special and ONA together, more OVAs than the Media Arts Database).
// Walks the graph from a root record, then matches every anime record to Wikidata by P1985; the unmatched ones are the gap.
//   node ann-franchise-works.mjs <out.json> "Name=annId[,annId…]" …
// ANN asks API users for at most one request per second; 50 IDs go into one request.
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const UA = { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" }, sleep = ms => new Promise(r => setTimeout(r, ms));
const [out, ...args] = process.argv.slice(2);
const cache = fs.existsSync(out + ".ann.json") ? JSON.parse(fs.readFileSync(out + ".ann.json", "utf8")) : {};
// edges that stay inside the franchise; "related", "crossover" and magazines lead elsewhere, so they are recorded, not walked
const WALK = /^(adaptation|adapted from|sequel|sequel of|prequel|prequel of|side story|side story of|spinoff|spinoff of|compilation|compilation of|summary|summary of|alternate retelling|alternate retelling of|remake|remake of|remix|remix of|alternate version|alternate version of|follow-up|follow-up of|recap|recap of)$/i;
const dec = s => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, "&").replace(/<\/?cite>/g, "");
async function fetchRecords(ids) {
  const todo = ids.filter(i => !cache[i]);
  for (let k = 0; k < todo.length; k += 50) {
    const part = todo.slice(k, k + 50);
    for (let a = 0; ; a++) {
      try {
        const x = await (await fetch(`https://cdn.animenewsnetwork.com/encyclopedia/api.xml?title=${part.join("/")}`, { headers: UA })).text();
        for (const m of x.matchAll(/<(anime|manga) id="(\d+)"[^>]*type="([^"]*)"[^>]*name="([^"]*)"[^>]*>([\s\S]*?)<\/\1>/g)) {
          const [, kind, id, type, name, body] = m, info = t => [...body.matchAll(new RegExp(`<info [^>]*type="${t}"([^>]*)>([^<]*)`, "g"))].map(i => ({ attr: i[1], v: dec(i[2]).trim() }));
          cache[id] = { kind, type, name: dec(name), en: info("Main title")[0]?.v || dec(name), ja: info("Alternative title").find(i => /lang="JA"/.test(i.attr))?.v || "",
            vintage: info("Vintage").map(i => i.v), episodes: +(info("Number of episodes")[0]?.v || 0) || null,
            rel: [...body.matchAll(/<related-(prev|next) (?:rel="([^"]*)" id="(\d+)"|id="(\d+)" rel="([^"]*)")/g)].map(r => ({ rel: r[2] || r[5], id: r[3] || r[4] })) };
        }
        for (const i of part) cache[i] ||= { missing: true };
        break;
      } catch (e) { if (a > 4) throw e; await sleep(5000 * (a + 1)); }
    }
    fs.writeFileSync(out + ".ann.json", JSON.stringify(cache)); await sleep(1200);
  }
}
const result = {};
for (const arg of args) {
  const [name, roots] = arg.split("="), seen = new Set(), outside = new Set(), dist = {}; let front = roots.split(","), d = 0;
  while (front.length && seen.size < 600) {
    front.forEach(i => { seen.add(i); dist[i] = d; }); await fetchRecords(front); d++;
    const next = new Set();
    for (const i of front) for (const r of cache[i]?.rel || []) {
      if (seen.has(r.id)) continue;
      if (WALK.test(r.rel)) next.add(r.id); else outside.add(r.id);
    }
    front = [...next];
  }
  const anime = [...seen].map(i => ({ id: i, ...cache[i] })).filter(r => r.kind === "anime");
  result[name] = { anime, dist, outside: [...outside].filter(i => !seen.has(i)) };
}
// a record reached from several roots (One Piece's manga leads into Dragon Ball) belongs to the nearest one
for (const f of Object.values(result)) f.anime = f.anime.filter(a => Object.values(result).every(g => g.dist[a.id] === undefined || g.dist[a.id] >= f.dist[a.id]));
for (const f of Object.values(result)) delete f.dist;
// Wikidata items by P1985 (ANN anime ID)
const all = [...new Set(Object.values(result).flatMap(f => f.anime.map(a => a.id)))], byAnn = {};
for (let k = 0; k < all.length; k += 150) {
  const rows = await sparql(`SELECT ?i ?a WHERE { VALUES ?a { ${all.slice(k, k + 150).map(a => `"${a}"`).join(" ")} } ?i wdt:P1985 ?a }`);
  for (const r of rows) (byAnn[r.a] ||= []).push(r.i);
}
// no P1985: candidates by label (the item may exist without the ID), for a review by hand
const search = async (q, lang) => { let j; for (let t = 0; ; t++) { const x = await (await fetch(`https://www.wikidata.org/w/api.php?action=wbsearchentities&format=json&limit=7&type=item&language=${lang}&uselang=${lang}&search=${encodeURIComponent(q)}`)).text(); await sleep(700);
  try { j = JSON.parse(x); break; } catch { if (t > 5) throw new Error("search refused: " + x.slice(0, 80)); await sleep(30000 * (t + 1)); } }   // "too many requests" comes as plain text
  return (j.search || []).filter(h => /anime|film|movie|OVA|OAD|original video|special|episode|season|television|ONA|アニメ|映画/i.test(h.description || "") && !/video game|manga series|fictional|character/i.test(h.description || "")).map(h => `${h.id} ${h.label} (${h.description})`); };
for (const f of Object.values(result)) for (const a of f.anime) if (!byAnn[a.id]) {
  a.candidates = [...new Set([...(a.en ? await search(a.en, "en") : []), ...(a.ja ? await search(a.ja, "ja") : [])])];
}
for (const [name, f] of Object.entries(result)) {
  for (const a of f.anime) a.items = byAnn[a.id] || [];
  const miss = f.anime.filter(a => !a.items.length), types = {};
  for (const a of f.anime) { const t = a.type || "?"; types[t] ||= [0, 0]; types[t][0]++; if (!a.items.length) types[t][1]++; }
  console.log(`${name}: ${f.anime.length} anime records, ${miss.length} without item | ` + Object.entries(types).map(([t, [n, m]]) => `${t} ${n - m}/${n}`).join(", "));
}
fs.writeFileSync(out, JSON.stringify(result, null, 1));
