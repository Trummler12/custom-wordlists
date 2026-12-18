// P4584 for a manga's character items that lack it, from the debut chapter in the franchise's Fandom wiki's character box, sourced
// to the manga chapter itself (P248 the manga, P792 the chapter). The page is the item's English wiki ID (P6262) where it has one,
// else its English label as a page title on that wiki, else (no English label) the page whose box `kanji` is its Japanese label; a
// page found by label counts only if its box has the debut field (a
// namesake's page, a list or a disambiguation has none), and its ID is added beside. One config per wiki: the field that holds the
// manga debut as "[[Chapter 12]]", or (`byTitle`) as a link to the chapter's page, whose box gives the number and whose category
// tells the manga from its sequels. Items: those of the manga, and those carrying the wiki's ID.
//   node fandom-char-debuts.mjs <mha|kny|db|jojo>
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const CFG = {
  mha: { host: "myheroacademia.fandom.com", prefix: "myheroacademia", manga: "Q18047903", field: "debut", name: "My Hero Academia" },   // not debutvigilantes: the spin-off
  kny: { host: "kimetsu-no-yaiba.fandom.com", prefix: "kimetsu-no-yaiba", manga: "Q24862683", field: "manga_debut", name: "Demon Slayer: Kimetsu no Yaiba" },
  // "manga debut = "[[Bloomers and the Monkey King]]"", that page "chapter=196 (DBZ 2)": the original numbering (1 to 519) first;
  // a Dragon Ball Super chapter sits in another category and is left out
  db: { host: "dragonball.fandom.com", prefix: "dragonball", manga: "Q15051307", field: "manga debut", byTitle: { field: "chapter", category: "Dragon Ball manga chapters" }, name: "Dragon Ball" },
  // jojowiki.com (no Wikidata ID): Parts 1 to 5 count their chapters through ("[[Chapter 440]]" opens Golden Wind), so the debut is
  // the Part, cited as the whole series' chapter; from Part 6 each Part counts its own ("[[SBR Chapter 2]]")
  jojo: { host: "jojowiki.com", series: "Q696918", field: "mangadebut", name: "JoJo's Bizarre Adventure",
    where: "{ ?i wdt:P1441 wd:Q696918 } UNION { ?i wdt:P1441 ?p . ?p wdt:P179 wd:Q696918 }",
    chapter: v => { const S = "Q696918", m = v.match(/\[\[(?:(SO|SBR|JJL|TJL) )?Chapter (\d+)\]\]/); if (!m) return null;
      const own = { SO: "Q3083883", SBR: "Q2738699", JJL: "Q22343522", TJL: "Q116795917" }[m[1]], n = +m[2];
      if (own) return [own, `|S248|${own}|S792|"${m[2]}"`];
      const part = n <= 44 ? "Q2608646" : n <= 113 ? "Q763781" : n <= 265 ? "Q963289" : n <= 439 ? "Q3026116" : n <= 594 ? "Q2558642" : null;
      return part && [part, `|S248|${S}|S792|"${m[2]}"`]; } } };
const C = CFG[process.argv[2]]; if (!C) throw new Error("config: " + Object.keys(CFG).join(" | "));
// the debut work and its reference, from the box's field value (and, byTitle, the chapter page's number)
const chapterOf = (v, num) => C.chapter ? C.chapter(v) : num ? [C.manga, `|S248|${C.manga}|S792|"${num}"`] : null;
const T = new Date().toLocaleDateString("sv-SE"), sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async q => { for (let a = 0; ; a++) { try { return await fetch(`https://${C.host}/api.php?format=json&${q}`, { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" }, signal: AbortSignal.timeout(60000) }).then(r => r.json()); } catch (e) { if (a >= 5) throw e; await sleep(5000 * (a + 1)); } } };
const rows = await sparql(`SELECT ?i ?l (SAMPLE(?jl) AS ?j) (SAMPLE(?fw) AS ?w) WHERE { ${C.where || `{ ?i wdt:P1441 wd:${C.manga} } UNION { ?i wdt:P6262 ?x FILTER(STRSTARTS(?x, "${C.prefix}:")) }`}
  ?i wdt:P31/wdt:P279* wd:Q95074 . FILTER NOT EXISTS { ?i wdt:P4584 [] }
  OPTIONAL { ?i rdfs:label ?l FILTER(LANG(?l) = "en") } OPTIONAL { ?i rdfs:label ?jl FILTER(LANG(?jl) = "ja") } ${C.prefix ? `OPTIONAL { ?i wdt:P6262 ?fw FILTER(STRSTARTS(?fw, "${C.prefix}:")) }` : ""} } GROUP BY ?i ?l`, { fresh: true });
const items = rows.map(b => ({ q: b.i.split("/").pop(), id: b.w, ja: b.j, title: b.w ? decodeURIComponent(b.w.slice(C.prefix.length + 1)).replace(/_/g, " ") : b.l }));
const text = {}, fetchTexts = async titles => { titles = [...new Set(titles)].filter(t => !text[t]);
  for (let k = 0; k < titles.length; k += 50) { const part = titles.slice(k, k + 50);
    const j = await api(`action=query&prop=revisions&rvprop=content&rvslots=main&redirects=1&titles=${encodeURIComponent(part.join("|"))}`);
    const red = Object.fromEntries([...(j.query.normalized || []), ...(j.query.redirects || [])].map(r => [r.from, r.to]));
    const page = Object.fromEntries(Object.values(j.query.pages).map(p => [p.title, p.revisions?.[0]?.slots?.main?.["*"] || ""]));
    for (const t of part) { let f = t; while (red[f]) f = red[f]; text[t] = [f, page[f] || ""]; }
    await sleep(300); } };
// items with only a Japanese label (our own CREATEs from the official Japanese site): the wiki page whose box gives that name in
// `kanji` (spaces and ruby readings aside), among the wiki's search hits for it
const jaKey = s => (s || "").replace(/\{\{Ruby\|([^|}]*)\|[^}]*\}\}/gi, "$1").replace(/[\s・·＝=]/g, "");
for (const o of items.filter(o => !o.title && o.ja)) { const hits = (await api(`action=query&list=search&srlimit=5&srsearch=${encodeURIComponent(o.ja)}`)).query.search.map(h => h.title);
  await fetchTexts(hits); o.title = hits.find(t => jaKey((text[t][1].match(/\|\s*kanji\s*=([^\n]*)/) || [])[1]) === jaKey(o.ja)); o.byJa = true; await sleep(300); }
const noPage = items.filter(o => !o.title).map(o => o.ja || o.q);
await fetchTexts(items.filter(o => o.title).map(o => o.title));
// a chapter that only mentions the character is no appearance (jojowiki: "[[Chapter 113]] {{Mo}}<br />[[Chapter 114]] {{Full}}")
const debutField = o => ((text[o.title][1].match(new RegExp(`\\|\\s*${C.field}\\s*=([^\\n]*)`)) || [])[1] || "").split(/<br\s*\/?>/i).filter(p => !/\{\{Mo\}\}|mention/i.test(p)).join("<br />");
const link = v => (v.match(/\[\[([^\]|#]+)/) || [])[1]?.trim();
// byTitle: the chapter page's number, if the page is in the manga's category
const NUM = {};
if (C.byTitle) { const targets = [...new Set(items.filter(o => o.title).map(o => link(debutField(o))).filter(Boolean))]; await fetchTexts(targets);
  const finals = [...new Set(targets.map(t => text[t][0]))], inCat = new Set();
  for (let k = 0; k < finals.length; k += 50) { const j = await api(`action=query&prop=categories&cllimit=max&clcategories=${encodeURIComponent("Category:" + C.byTitle.category)}&titles=${encodeURIComponent(finals.slice(k, k + 50).join("|"))}`);
    for (const p of Object.values(j.query.pages)) if (p.categories?.length) inCat.add(p.title); await sleep(300); }
  for (const t of targets) { const [f, w] = text[t], n = (w.match(new RegExp(`\\|\\s*${C.byTitle.field}\\s*=\\s*(\\d+)`)) || [])[1]; if (n && inCat.has(f)) NUM[t] = n; } }
const L = [`${C.name}: the first appearance of its characters, each sourced to the manga chapter that introduces them`], none = [], ids = new Map();
for (const o of items) { if (!o.title) continue; const [f] = text[o.title], v = debutField(o), d = chapterOf(v, C.byTitle ? NUM[link(v)] : (v.match(/\[\[Chapter (\d+)\]\]/) || [])[1]);
  if (!d) { none.push(`${o.title}${o.id ? "" : " (by label)"}`); continue; }
  // two items on one page (a label shared by two characters): neither is sure
  if (!o.id) { if (ids.has(f)) { ids.set(f, null); continue; } ids.set(f, o); }
  o.line = `${o.q}|P4584|${d[0]}${d[1]}`; o.page = f; }
// a page another item already holds by its ID: the label match is a duplicate item or a namesake, left for a look
const held = new Set(items.filter(o => o.id).map(o => text[o.title][0])), dup = items.filter(o => o.line && !o.id && held.has(o.page)).map(o => `${o.q} ${o.page}`);
for (const o of items) if (o.line && (o.id || (ids.get(o.page) === o && !held.has(o.page)))) { L.push(o.line); if (!o.id && C.prefix) L.push(`${o.q}|P6262|"${C.prefix}:${o.page.replace(/ /g, "_")}"`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_${process.argv[2]}-character-debuts.txt`, import.meta.url), L.join("\n") + "\n");
console.log("items", items.length, "| P4584", L.filter(l => l.includes("|P4584|")).length, "| new wiki IDs", L.filter(l => l.includes("|P6262|")).length, "| no debut chapter:", none.join("; ") || "none", "| page held by another item:", dup.join("; ") || "none", "| no page found (Japanese name):", noPage.join(" ") || "none");
