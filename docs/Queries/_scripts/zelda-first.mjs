// The Legend of Zelda: each character's first appearance from the Zelda Wiki (zeldawiki.wiki): its Infobox Character lists
// the games it appears in by code (|game= TLoZ, TAoL, OoT …; spin-offs and comics go in |other=); each code is a template whose
// Article, ReleaseDate and Canonicity the wiki's API expands. The earliest released game is the debut. Matched by exact en label
// to the items of the Zelda universe (Q1399781) that lack P4584, no humans, no species (the category holds individuals);
// the game by its en label among video games. Source: the character's wiki page. Writes _data/zelda/first.json and a batch
// into backlog/.
//   node zelda-first.mjs
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const UA = { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } }, sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async q => { for (let a = 0; ; a++) { try { return await fetch(`https://zeldawiki.wiki/w/api.php?format=json&${q}`, { ...UA, signal: AbortSignal.timeout(60000) }).then(r => r.json()); } catch (e) { if (a >= 5) throw e; await sleep(5000 * (a + 1)); } } };
const T = new Date().toLocaleDateString("sv-SE");
const pages = []; let cont = "";
do { const j = await api(`action=query&list=categorymembers&cmtitle=Category:Characters&cmnamespace=0&cmlimit=500${cont}`); pages.push(...j.query.categorymembers.map(m => m.title)); cont = j.continue ? `&cmcontinue=${encodeURIComponent(j.continue.cmcontinue)}` : ""; await sleep(300); } while (cont);
const games = {};
for (let k = 0; k < pages.length; k += 50) { const j = await api(`action=query&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(pages.slice(k, k + 50).join("|"))}`);
  for (const p of Object.values(j.query.pages)) { const w = p.revisions?.[0]?.slots?.main?.["*"] || "", g = (w.match(/^\|\s*game\s*=([^\n]*)/m) || [])[1];
    if (g) games[p.title] = g.replace(/<[^>]+>|\{\{[^}]*\}\}|\[\[|\]\]/g, "").split(/[,;]/).map(s => s.trim()).filter(s => /^[A-Za-z0-9]+$/.test(s)); }
  await sleep(400); }
// each code's article, date and canonicity, many codes per expandtemplates call
const codes = [...new Set(Object.values(games).flat())], info = {};
for (let k = 0; k < codes.length; k += 25) { const part = codes.slice(k, k + 25), text = part.map(c => `{{${c}|Article}}§{{${c}|ReleaseDate}}§{{${c}|Canonicity}}`).join("¶");
  const j = await api(`action=expandtemplates&prop=wikitext&text=${encodeURIComponent(text)}`);
  j.expandtemplates.wikitext.split("¶").forEach((s, i) => { const [a, d, c] = s.split("§"); info[part[i]] = { article: a?.trim(), date: d?.trim(), canon: c?.trim() }; }); await sleep(400); }
const day = s => { const m = (s || "").match(/(\d{4})-(\d\d)-(\d\d)/) || (s || "").match(/(\d{4})/); return m ? m.slice(1).join("-") : "9999"; };
// a Smash game counts only where it is all there is (Young Link the Melee fighter): Ultimate lists characters added years after
// its release (Terrako, 2020, from Age of Calamity)
const first = Object.fromEntries(Object.entries(games).map(([t, cs]) => { let ok = cs.filter(c => info[c]?.article && !/error/i.test(info[c].article));
  if (ok.some(c => !/^Super Smash Bros/.test(info[c].article))) ok = ok.filter(c => !/^Super Smash Bros/.test(info[c].article)); ok.sort((a, b) => day(info[a].date).localeCompare(day(info[b].date))); return [t, ok[0] || null]; }));
fs.mkdirSync(new URL("../_data/zelda/", import.meta.url), { recursive: true });
fs.writeFileSync(new URL("../_data/zelda/first.json", import.meta.url), JSON.stringify({ info, games, first }, null, 1));
// Wikidata: universe characters without P4584 (no humans, no species), and the games by title
const chars = {}; for (const b of await sparql(`SELECT ?i ?l WHERE { ?i wdt:P1080 wd:Q1399781 ; rdfs:label ?l FILTER(LANG(?l)="en") FILTER NOT EXISTS { ?i wdt:P4584 [] } FILTER NOT EXISTS { ?i wdt:P31 wd:Q5 }
  FILTER NOT EXISTS { VALUES ?sp { wd:Q21192438 wd:Q15702752 wd:Q15831596 wd:Q1047113 } ?i wdt:P31/wdt:P279* ?sp } }`, { fresh: true })) (chars[b.l] ||= new Set()).add(b.i.split("/").pop());
const titles = [...new Set(Object.values(info).map(o => o.article).filter(Boolean))], G = {};
// by en or mul label or alias (the 1986 game and The Wind Waker have their title as mul only); of a game and its remake under one title, the earlier
// (the wiki's codes tell them apart: LA is the 1993 game, LANS the remake)
const GD = {};
for (let k = 0; k < titles.length; k += 40) for (const b of await sparql(`SELECT ?i ?l (MIN(?d) AS ?d0) WHERE { VALUES ?l { ${titles.slice(k, k + 40).flatMap(t => [JSON.stringify(t) + "@en", JSON.stringify(t) + "@mul"]).join(" ")} } ?i rdfs:label|skos:altLabel ?l ; wdt:P31/wdt:P279* wd:Q7889 . OPTIONAL { ?i wdt:P577 ?d } } GROUP BY ?i ?l`, { fresh: true })) {
  const q = b.i.split("/").pop(), d = b.d0 || "9999"; if (!GD[b.l] || d < GD[b.l].d) GD[b.l] = { q, d }; }
for (const [l, o] of Object.entries(GD)) G[l] = new Set([o.q]);
const L = ["The Legend of Zelda: the game each character first appears in, as its Zelda Wiki page lists its games"], miss = { game: new Set(), amb: [] };
// the wiki's "Dark Link" page leaves out Zelda II's final boss, which the item (Link's evil reflection) includes
const SKIP = new Set(["Dark Link", "Young Link"]); // Young Link: the item is the Smash fighter (Melee), the page the child form
for (const [t, c] of Object.entries(first)) { const s = chars[t]; if (!c || !s || SKIP.has(t)) continue; if (s.size > 1) { miss.amb.push(t); continue; }
  const g = G[info[c].article]; if (!g || g.size !== 1) { miss.game.add(info[c].article); continue; }
  L.push(`${[...s][0]}|P4584|${[...g][0]}|S854|"https://zeldawiki.wiki/wiki/${encodeURI(t.replace(/ /g, "_"))}"|S813|+${T}T00:00:00Z/11`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_zelda-first-appearance.txt`, import.meta.url), L.join("\n") + "\n");
console.log("character pages", pages.length, "with games", Object.keys(games).length, "| codes", codes.length, "| universe items without P4584", Object.keys(chars).length,
  "| P4584 lines", L.length - 1, "| debut game without an item:", [...miss.game].join(", ") || "none", "| two items:", miss.amb.join(", ") || "none");
