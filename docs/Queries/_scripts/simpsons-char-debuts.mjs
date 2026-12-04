// The Simpsons: first appearance (P4584) of its characters, from the Simpsons Wiki's infobox field "appearance" (labelled "First
// appearance" in Template:Character), the episode linked there matched to its Wikidata item; sourced to the episode itself.
// Only characters of The Simpsons (P1441 the series, P8345 the franchise or P1080 the universe): for guests from elsewhere
// (Kool-Aid Man, Family Guy's cast) the field holds their first Simpsons appearance, not their debut.
//   node simpsons-char-debuts.mjs
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const SERIES = "Q886", FR = "Q7764350", UNIV = "Q61468436", sleep = ms => new Promise(r => setTimeout(r, ms));
// characters and the fictional places, groups and things of the show; its episodes, games and albums carry a wiki ID too
const items = await sparql(`SELECT DISTINCT ?i ?fw WHERE { ?i wdt:P6262 ?fw FILTER(STRSTARTS(?fw, "simpsons:")) FILTER NOT EXISTS { ?i wdt:P4584 [] }
  { ?i wdt:P1441|wdt:P8345|wdt:P1080 ?t VALUES ?t { wd:${SERIES} wd:${FR} wd:${UNIV} } } UNION { ?i schema:description ?d FILTER(LANG(?d) = "en" && REGEX(?d, "(from|in|of) (the )?Simpsons", "i")) }
  ?i wdt:P31 ?c . ?c rdfs:label ?cl FILTER(LANG(?cl) = "en" && REGEX(?cl, "fictional|character|extraterrestrial|chimera|group of", "i")) }`, { fresh: true });
const byPage = {}; for (const b of items) (byPage[decodeURIComponent(b.fw.slice(9)).replace(/_/g, " ")] ||= new Set()).add(b.i.split("/").pop());
// episodes and other works of the franchise, by en label
const W = {}; for (const b of await sparql(`SELECT ?w ?l WHERE { { ?w wdt:P179 wd:${SERIES} } UNION { ?w wdt:P8345 wd:${FR} } UNION { ?w wdt:P361 wd:${SERIES} } ?w rdfs:label ?l FILTER(LANG(?l) = "en") }`, { fresh: true }))
  (W[b.l.toLowerCase()] ||= new Set()).add(b.w.split("/").pop());
const pages = Object.keys(byPage), text = {};
for (let k = 0; k < pages.length; k += 50) {
  const j = await (await fetch(`https://simpsons.fandom.com/api.php?format=json&action=query&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(pages.slice(k, k + 50).join("|"))}`, { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } })).json();
  const red = Object.fromEntries([...(j.query.normalized || []), ...(j.query.redirects || [])].map(r => [r.from, r.to]));
  const got = Object.fromEntries(Object.values(j.query.pages).map(p => [p.title, p.revisions?.[0]?.slots?.main?.["*"] || ""]));
  for (const t of pages.slice(k, k + 50)) { let x = t; for (let i = 0; red[x] && i < 4; i++) x = red[x]; text[t] = got[x] || ""; } await sleep(400); }
const T = new Date().toLocaleDateString("sv-SE"), L = ["The Simpsons: the episode each character first appeared in, as the Simpsons Wiki gives it, sourced to the episode"];
const skip = {}, note = (k, s) => (skip[k] ||= []).push(s), out = [];
for (const [page, qs] of Object.entries(byPage)) {
  if (qs.size > 1) { note("several items on one page", page); continue; }
  const q = [...qs][0], m = text[page].match(/\|\s*appearance\s*=([^\n|]*(?:\|[^\n=|]*)?)/i);
  if (!m) { note("no appearance field", page); continue; }
  const links = [...m[1].matchAll(/\[\[([^\]|#]+)(?:\|[^\]]*)?\]\]/g)].map(x => x[1].trim());
  if (!links.length) { note("no link in the field", `${page}: ${m[1].trim().slice(0, 60)}`); continue; }
  const ep = links[0], w = W[ep.toLowerCase()] || W[ep.replace(/ \((episode|film)\)$/i, "").toLowerCase()];
  if (!w || w.size !== 1) { note(w ? "work ambiguous" : "work without an item", `${page}: ${ep}`); continue; }
  const e = [...w][0]; L.push(`${q}|P4584|${e}|S248|${e}`); out.push({ q, page, ep, e }); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_simpsons-character-debuts.txt`, import.meta.url), L.join("\n") + "\n");
fs.writeFileSync(new URL("../_data/simpsons-debuts.json", import.meta.url), JSON.stringify({ out, skip }, null, 1));
console.log("characters", pages.length, "| P4584", out.length, "|", Object.entries(skip).map(([k, v]) => `${k} ${v.length}`).join(", "));
for (const [k, v] of Object.entries(skip)) console.log(" ", k, ":", v.slice(0, 12).join("; "));
