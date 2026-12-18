// League of Legends champions: first appearance = the game (Q223341), from the League of Legends Wiki (research answer
// _data/Prompts/First_Appearance_Sources_LOL.md, 2026-12-03): each champion's "<Name>/LoL" page shows "Release date" from
// Module:ChampionData/data ("date", "patch"). Held back, for a look by hand: champions of Arcane released in the game after
// Arcane's start (Mel), and those with a Legends of Runeterra page released in the game after LoR's launch (the card may be older).
//   node lol-release.mjs
import fs from "node:fs"; import { sparql } from "./wd.mjs";
const GAME = "Q223341", ARCANE = "2021-11-06", LOR = "2020-04-29";
const H = { "User-Agent": "wordlists-analysis/1.0 (research script)" }, sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async q => (await fetch(`https://leagueoflegends.fandom.com/api.php?format=json&${q}`, { headers: H, signal: AbortSignal.timeout(60000) })).json();
const text = async t => Object.values((await api(`action=query&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(t)}`)).query.pages)[0].revisions[0].slots.main["*"];
const data = await text("Module:ChampionData/data"), D = {};
// cut at the champions' heads ("  [\"Sona\"] = {"): a block-end pattern merged some blocks
const parts = data.split(/^  \["([^"]+)"\] = \{/m);
for (let i = 1; i < parts.length; i += 2) { const d = parts[i + 1].match(/\["date"\]\s*=\s*"([^"]+)"/)?.[1]; if (d) D[parts[i]] = { date: d }; }
const norm = s => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g, "");
const byN = Object.fromEntries(Object.keys(D).map(k => [norm(k), k]));
// the characters: as the prompt chose them (en description with "League of Legends", no P4584), not those a pending batch covers
const QS = new URL("../_data/QuickStatements/", import.meta.url), pending = new Set();
for (const d of ["", "checking/", "importing/"]) for (const f of fs.readdirSync(new URL(d, QS)).filter(f => f.endsWith(".txt")))
  for (const m of fs.readFileSync(new URL(d + f, QS), "utf8").matchAll(/^(Q\d+)\|P4584\|/gm)) pending.add(m[1]);
const rows = (await sparql(`SELECT DISTINCT ?i ?l WHERE { ?i wdt:P31/wdt:P279* wd:Q95074 . ?i schema:description ?de FILTER(LANG(?de) = "en" && CONTAINS(?de, "League of Legends"))
  FILTER NOT EXISTS { ?i wdt:P4584 [] } ?i rdfs:label ?l FILTER(LANG(?l) = "en") }`, { fresh: true })).filter(r => !pending.has(r.i.split("/").pop()));
const champ = rows.map(r => ({ q: r.i.split("/").pop(), l: r.l, k: byN[norm(r.l)] || byN[norm(r.l.replace(/ & .*$/, ""))] }));
// categories of the champions' main pages (Arcane) and whether a /LoR page exists
const found = champ.filter(c => c.k), cats = {}, lor = new Set();
for (let i = 0; i < found.length; i += 40) { const t = found.slice(i, i + 40); let cc = "";
  do { const j = await api(`action=query&prop=categories&cllimit=max&titles=${encodeURIComponent(t.map(c => c.k).join("|"))}${cc}`);
    for (const p of Object.values(j.query.pages)) (cats[p.title] ||= []).push(...(p.categories || []).map(c => c.title)); cc = j.continue ? "&" + new URLSearchParams(j.continue) : ""; } while (cc);
  const j2 = await api(`action=query&titles=${encodeURIComponent(t.map(c => c.k + "/LoR").join("|"))}`);
  for (const p of Object.values(j2.query.pages)) if (p.missing === undefined) lor.add(p.title.replace(/\/LoR$/, "")); await sleep(300); }
const T = new Date().toLocaleDateString("sv-SE"), L = ["League of Legends: the champions first appear in the game, released as the League of Legends Wiki states it"], held = [];
for (const c of found) { const d = D[c.k];
  if ((cats[c.k] || []).some(x => /Characters in Arcane/.test(x)) && d.date > ARCANE) { held.push(`${c.l} (Arcane; in the game ${d.date})`); continue; }
  if (lor.has(c.k) && d.date > LOR) { held.push(`${c.l} (Legends of Runeterra page; in the game ${d.date})`); continue; }
  L.push(`${c.q}|P4584|${GAME}|S854|"https://leagueoflegends.fandom.com/wiki/${encodeURI(c.k.replace(/ /g, "_"))}/LoL"|S813|+${T}T00:00:00Z/11`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_lol-release-debuts.txt`, import.meta.url), L.join("\n") + "\n");
console.log("characters", rows.length, "| champions matched", found.length, "| P4584", L.length - 1, "\nheld:", held.join("; "), "\nnot a champion:", champ.filter(c => !c.k).map(c => c.l).join(", "));
