// Arcane (Q85518571): its characters from the Arcane Wiki (arcane.fandom.com, pages with {{CharacterNav}}, no alternate-universe
// subpages). A page whose box links a League of Legends Wiki page ({{LW|Jinx}}) that an item carries as P6262
// "leagueoflegends:…" is that item (the champions: Jinx, Vi, Caitlyn …, one item for game and series): it gets the Arcane Wiki
// ID and P1441 Arcane where missing. The rest are CREATEs: P31 fictional human / fictional character, P21, P1441 Arcane and
// P4584 the debut episode (box "debut"), both sourced to the episode itself (S248) and the page; labels from the wiki's language
// editions, each with a description.
//   node arcane-characters.mjs
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const UA = { headers: { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" } }, sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async q => { for (let a = 0; ; a++) { try { return await fetch(`https://arcane.fandom.com/api.php?format=json&${q}`, { ...UA, signal: AbortSignal.timeout(60000) }).then(r => r.json()); } catch (e) { if (a >= 5) throw e; await sleep(5000 * (a + 1)); } } };
const T = new Date().toLocaleDateString("sv-SE"), ARCANE = "Q85518571";
const pages = (await api("action=query&list=embeddedin&eititle=Template:CharacterNav&eilimit=500&einamespace=0")).query.embeddedin.map(p => p.title).filter(t => !t.includes("/"));
// episodes by en label
const EP = {}; for (const b of await sparql(`SELECT ?e ?l WHERE { ?e (wdt:P179|wdt:P361)+ wd:${ARCANE} . ?e wdt:P31 wd:Q21191270 ; rdfs:label ?l FILTER(LANG(?l)="en") }`, { fresh: true })) EP[b.l.toLowerCase()] = b.e.split("/").pop();
// by season and number (P4908 + P1545), for a page whose debut field is empty: its {{S1Appearances|no|yes|…}} rows
const SE = {}; for (const b of await sparql(`SELECT ?e ?n ?k WHERE { ?e p:P4908 ?st . ?st ps:P4908 ?s ; pq:P1545 ?n . ?s p:P179 [ ps:P179 wd:${ARCANE} ; pq:P1545 ?k ] }`, { fresh: true })) SE[`${b.k}-${b.n}`] = b.e.split("/").pop();
// pages the champion matching misses: Ambessa's item has her full name; Vander is Warwick (his item already carries Arcane)
const HAND = { "Ambessa Medarda": "Q131611215", "Vander": "Q100255105" };
// items by their League of Legends Wiki page, and by an Arcane Wiki page already set
const LW = {}, AW = {}, P1441 = new Set();
for (const b of await sparql(`SELECT ?i ?v WHERE { ?i wdt:P6262 ?v FILTER(STRSTARTS(?v, "leagueoflegends:") || STRSTARTS(?v, "arcane:")) }`, { fresh: true }))
  (b.v.startsWith("arcane:") ? AW : LW)[b.v.replace(/^[^:]*:/, "").replace(/_/g, " ")] = b.i.split("/").pop();
for (const b of await sparql(`SELECT ?i WHERE { ?i wdt:P1441 wd:${ARCANE} }`, { fresh: true })) P1441.add(b.i.split("/").pop());
// champions by en label among the game's characters, for one without the fan wiki ID
const CH = {}; for (const b of await sparql(`SELECT ?i ?l WHERE { ?i wdt:P1441|wdt:P8345 wd:Q223341 ; rdfs:label ?l FILTER(LANG(?l)="en") }`, { fresh: true })) CH[b.l] ||= b.i.split("/").pop();
// a box parameter up to the next top-level pipe (boxes write one per line or several on one line)
const fld = (w, k) => { const m = new RegExp(`\\|\\s*${k}\\s*=`, "i").exec(w); if (!m) return ""; let d = 0, i = m.index + m[0].length, o = "";
  for (; i < w.length; i++) { const two = w.slice(i, i + 2);
    if (two === "{{" || two === "[[") { d++; o += two; i++; continue; }
    if (two === "}}" || two === "]]") { if (!d) break; d--; o += two; i++; continue; }
    if (w[i] === "|" && !d) break; o += w[i]; }
  return o.trim(); };
const plain = s => s.replace(/<small>[\s\S]*?<\/small>/g, "").replace(/<[^>]+>/g, "").replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/^\*/, "").replace(/["']/g, "").trim();
const D = { en: "fictional character from Arcane", de: "Figur aus Arcane", fr: "personnage d'Arcane", es: "personaje de Arcane", it: "personaggio di Arcane",
  pl: "postać z serialu Arcane", "pt-br": "personagem de Arcane", ru: "персонаж мультсериала «Аркейн»", ja: "『Arcane』の登場人物", zh: "《英雄联盟：双城之战》中的角色", uk: "персонаж мультсеріалу «Аркейн»" };
const L = ["Arcane: items for the series' characters that had none, sourced to the episode each first appears in, and the Arcane Wiki page on the rest"], G = ["Arcane: the Arcane Wiki page and the series on characters of League of Legends it shows"], left = [];
for (let k = 0; k < pages.length; k += 20) {
  const j = await api(`action=query&prop=revisions|langlinks&lllimit=500&rvprop=content|ids&rvslots=main&titles=${encodeURIComponent(pages.slice(k, k + 20).join("|"))}`);
  for (const p of Object.values(j.query.pages)) { const w = p.revisions[0].slots.main["*"], id = `"arcane:${p.title.replace(/ /g, "_")}"`;
    // {{LW|Smeech}} or a link to the official wiki's Universe page ("[https://wiki.leagueoflegends.com/en-us/Universe:Vi Vi]")
    const lf = fld(w, "LoL"), lw = ((lf.match(/\{\{LW\|([^|}]+)/) || lf.match(/Universe:([^\s\]]+)/) || [])[1] || "").replace(/_/g, " ").trim();
    const q = AW[p.title] || HAND[p.title] || (lw && (LW[lw] || CH[lw]));
    if (!q && /\[\[Category:League Champions\]\]/.test(w)) { left.push(`${p.title} (a champion, LoL "${lw}" without an item)`); continue; }
    const page = `https://arcane.fandom.com/wiki/${encodeURIComponent(p.title.replace(/ /g, "_"))}?oldid=${p.revisions[0].revid}`;
    // the first episode the field links ("as Powder", then "as Jinx")
    const df = fld(w, "debut"), app = k => { const m = w.match(new RegExp(`\\{\\{S${k}Appearances\\|([^}]*)\\}\\}`)); const i = m ? m[1].split("|").findIndex(x => x.trim() === "yes") : -1; return i < 0 ? null : SE[`${k}-${i + 1}`]; };
    const ep = EP[((df.match(/\[\[([^\]|]+)/) || [])[1] || plain(df)).trim().toLowerCase()] || (!df.trim() && (app(1) || app(2))) || null;
    if (q) { if (!AW[p.title]) G.push(`${q}|P6262|${id}`); if (!P1441.has(q) && ep) G.push(`${q}|P1441|${ARCANE}|S248|${ep}|S854|"${page}"|S813|+${T}T00:00:00Z/11`); continue; }
    if (!ep) { left.push(`${p.title} (debut "${fld(w, "debut")}")`); continue; }
    const R = `|S248|${ep}|S854|"${page}"|S813|+${T}T00:00:00Z/11`, g = { male: "Q6581097", female: "Q6581072" }[plain(fld(w, "gender")).toLowerCase()];
    L.push("CREATE", `LAST|Len|"${p.title}"`, `LAST|Den|"${D.en}"`, `LAST|Dde|"${D.de}"`);   // a de label only where a German edition attests it
    for (const l of p.langlinks || []) { const lg = l.lang === "pt" ? "pt-br" : l.lang; if (D[lg] && lg !== "en") { L.push(`LAST|L${lg}|"${l["*"].replace(/\s*\([^)]*\)$/, "")}"`); if (lg !== "de") L.push(`LAST|D${lg}|"${D[lg]}"`); } }
    L.push(`LAST|P31|${/^Human/.test(plain(fld(w, "species"))) ? "Q15632617" : "Q95074"}${R}`);
    if (g) L.push(`LAST|P21|${g}${R}`);
    L.push(`LAST|P1441|${ARCANE}${R}`, `LAST|P4584|${ep}${R}`, `LAST|P6262|${id}`); }
  await sleep(500); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_arcane-characters-create.txt`, import.meta.url), L.join("\n") + "\n");
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_arcane-character-ids.txt`, import.meta.url), G.join("\n") + "\n");
console.log("pages", pages.length, "| CREATE", L.filter(l => l === "CREATE").length, "| gap lines", G.length - 1, "\nleft out:", left.join("; ") || "none");
