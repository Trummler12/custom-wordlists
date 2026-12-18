// Pokémon: items for the game characters Bulbapedia has and Wikidata lacks (complete coverage, 2026-12-11). Pages of
// Category:Game characters, no trainer classes and no "(Masters)" or "(GO)" counterparts (the same character in Pokémon Masters EX or GO).
// {{Character Infobox}} gives jname and gender, {{Character Infobox/Game}} the games in release order: the first is the debut.
// An item that already carries the page (P4845) is skipped; one of the Pokémon universe or franchise with the page's name as
// en label gets the page as P4845 only. Model as the existing game characters: P31 video game character, P1080 Pokémon
// universe, P8345 Pokémon, P21, P1441 and P4584 the debut game (sourced to the game, S248, and the page), P4845.
//   node pokemon-characters.mjs
import "./ua.mjs"; import fs from "node:fs"; import { execFile } from "node:child_process"; import { promisify } from "node:util"; import { sparql } from "./wd.mjs";
const UA = { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } }, sleep = ms => new Promise(r => setTimeout(r, ms));
// through curl: Cloudflare answers Node's fetch with a challenge page (403), curl gets the API (2026-12-11)
const run = promisify(execFile);
const api = async q => { for (let a = 0; ; a++) { try { const { stdout } = await run("curl", ["-s", "-m", "60", "-A", UA.headers["User-Agent"], `https://bulbapedia.bulbagarden.net/w/api.php?format=json&${q}`], { maxBuffer: 64 << 20 }); return JSON.parse(stdout); } catch (e) { if (a >= 5) throw e; await sleep(5000 * (a + 1)); } } };
const T = new Date().toLocaleDateString("sv-SE"), log = s => console.error(s);
const pages = []; let cont = "";
do { const j = await api(`action=query&list=categorymembers&cmtitle=Category:Game_characters&cmnamespace=0&cmlimit=500${cont}`);
  pages.push(...j.query.categorymembers.map(m => m.title)); cont = j.continue ? `&cmcontinue=${encodeURIComponent(j.continue.cmcontinue)}` : ""; } while (cont);
const todoAll = pages.filter(t => !/\((?:Trainer class|Masters|GO)\)$/.test(t));
const have = new Set((await sparql(`SELECT ?v WHERE { ?i wdt:P4845 ?v }`, { fresh: true })).map(b => b.v.replace(/_/g, " ")));
const todo = todoAll.filter(t => !have.has(t));
log(`pages ${pages.length}, characters ${todoAll.length}, without an item by P4845 ${todo.length}`);
// a template's top-level parameters, and a box by its name
const box = (w, name) => { const i = w.indexOf(`{{${name}\n`) >= 0 ? w.indexOf(`{{${name}\n`) : w.indexOf(`{{${name}|`); if (i < 0) return null; let d = 0;
  for (let k = i; k < w.length - 1; k++) { const two = w.slice(k, k + 2); if (two === "{{") { d++; k++; } else if (two === "}}") { d--; k++; if (!d) return w.slice(i + 2, k - 1); } } return null; };
const split = (s, sep) => { const out = []; let d = 0, cur = "";
  for (let k = 0; k < s.length; k++) { const two = s.slice(k, k + 2);
    if (two === "{{" || two === "[[") { d++; cur += two; k++; continue; } if (two === "}}" || two === "]]") { d--; cur += two; k++; continue; }
    if (!d && sep.test(s[k])) { out.push(cur); cur = ""; continue; } cur += s[k]; }
  return [...out, cur]; };
const params = b => { const o = {}; for (const p of split(b, /\|/).slice(1)) { const m = p.match(/^\s*([\w ]+?)\s*=([\s\S]*)$/); if (m) o[m[1].toLowerCase()] = m[2].trim(); } return o; };
// "{{game3|Red and Blue|Red, Blue|s}}" => Pokémon Red and Blue; {{v2|Yellow}}, {{pkmn|Stadium}} the same; {{vg|…}} and links as they are
// the pair's item (Q116774927, "Pokémon X and Y"), whose label the wiki's link may extend ("… Versions", "(video game)")
const tidy = t => t.replace(/\s+Versions?$/, "").replace(/\s*\(video game\)$/, "").trim();
const game = tok => tidy(game0(tok) || "") || null;
// the wiki's short templates for a pair or a remake ({{B2W2|…}}, {{HGSS}}) and {{OBP|Detective Pikachu|video game}}
const SHORT = { B2W2: "Black 2 and White 2", FRLG: "FireRed and LeafGreen", HGSS: "HeartGold and SoulSilver", ORAS: "Omega Ruby and Alpha Sapphire",
  USUM: "Ultra Sun and Ultra Moon", BDSP: "Brilliant Diamond and Shining Pearl", LGPE: "Let's Go, Pikachu! and Let's Go, Eevee!", DP: "Diamond and Pearl",
  RSE: "Ruby and Sapphire", SV: "Scarlet and Violet", SwSh: "Sword and Shield", SM: "Sun and Moon", XY: "X and Y", BW: "Black and White" };
const game0 = tok => { tok = tok.replace(/<[^>]+>|\{\{sup\/[^}]*\}\}|''+/g, "").trim(); let m;
  if ((m = tok.match(/^\{\{(\w+)[|}]/)) && SHORT[m[1]]) return `Pokémon ${SHORT[m[1]]}`;
  if ((m = tok.match(/^\{\{OBP\|([^|}]+)\|video game/i))) return m[1].trim();
  if ((m = tok.match(/^\{\{(?:game3?|game2|v2|pkmn)\|([^|}]+)/i))) return /^Pokémon/.test(m[1]) ? m[1].trim() : `Pokémon ${m[1].trim()}`;
  if ((m = tok.match(/^\{\{vg\|([^|}]+)/i))) return m[1].trim();
  if ((m = tok.match(/^\[\[([^|\]]+)/))) return m[1].trim();
  return null; };
const info = {};
for (let k = 0; k < todo.length; k += 50) {
  const j = await api(`action=query&prop=revisions&rvprop=content|ids&rvslots=main&titles=${encodeURIComponent(todo.slice(k, k + 50).join("|"))}`);
  for (const p of Object.values(j.query.pages)) { const w = p.revisions?.[0]?.slots?.main?.["*"] || "", b = box(w, "Character Infobox") || box(w, "CharInfobox"),
      // {{CharInfobox}} carries the games itself
      g = box(w, "Character Infobox/Game") || (b && /\|\s*games\s*=/.test(b) ? b : null);
    // the warriors and warlords of Pokémon Conquest: a box of their own, no game list (the one game)
    const cq = box(w, "WarriorInfobox") || box(w, "WarlordInfobox");
    if (!b && cq) { const P = params(cq); info[p.title] = { ja: (P.jname || "").trim(), gender: (P.gender || "").toLowerCase().trim(), game: "Pokémon Conquest", raw: "(Conquest box)", revid: p.revisions[0].revid }; continue; }
    if (!b || !g) { info[p.title] = { skip: "no character or game box" }; continue; }
    const P = params(b), G = params(g), first = split((G.games || "").split(/<br\s*\/?>/i)[0], /,/)[0];
    info[p.title] = { ja: (P.jname || "").replace(/<[^>]+>|\{\{[^}]*\}\}|\[\[|\]\]/g, "").split(/[;(（]/)[0].trim(), gender: (P.gender || "").toLowerCase().trim(), game: game(first || ""), raw: first, revid: p.revisions[0].revid }; }
  if (k % 500 === 0) log(`read ${k}`); await sleep(300); }
// the games by en label among video games
const names = [...new Set(Object.values(info).map(o => o.game).filter(Boolean))], GQ = {};
for (let k = 0; k < names.length; k += 40) for (const b of await sparql(`SELECT ?l ?i WHERE { VALUES ?l { ${names.slice(k, k + 40).map(t => JSON.stringify(t) + "@en").join(" ")} } ?i rdfs:label|skos:altLabel ?l . { ?i wdt:P31/wdt:P279* wd:Q7889 } UNION { ?i wdt:P31 wd:Q116774927 } }`, { fresh: true }))
  (GQ[b.l] ||= new Set()).add(b.i);
// items of the universe or franchise by en label
const strip = t => t.replace(/\s*\([^)]*\)$/, ""), byLabel = {};
const V = [...new Set(todo.map(strip))];
for (let k = 0; k < V.length; k += 60) for (const b of await sparql(`SELECT ?l ?i WHERE { VALUES ?l { ${V.slice(k, k + 60).map(t => JSON.stringify(t) + "@en").join(" ")} } ?i rdfs:label ?l . { ?i wdt:P1080 wd:Q17562848 } UNION { ?i wdt:P8345 wd:Q864 } FILTER NOT EXISTS { ?i wdt:P4845 [] } }`, { fresh: true }))
  (byLabel[b.l] ||= new Set()).add(b.i);
// games the label query misses (another class, another title): looked up by hand, 2026-12-11
for (const [t, q] of Object.entries({ "Pokémon Trading Card Game 2: The Invasion of Team GR!": "Q18279981", "Detective Pikachu": "Q22635280", "Pokémon Champions": "Q132798308",
  "Pokémon UNITE": "Q96622951", "Pokémon GO": "Q20966579", "Pokémon HOME": "Q93807404", "Pokémon Omega Ruby and Alpha Sapphire": "Q16773658", "Pokémon HeartGold and SoulSilver": "Q611189",
  "Pokémon FireRed and LeafGreen": "Q609063", "Pokémon Black and White 2": "Q619694", "Pokémon Black 2 and White 2": "Q619694" })) GQ[t] = new Set([q]);
const L = ["Pokémon: items for the game characters Bulbapedia has, with their Japanese names and their debut game"], ids = ["Pokémon: the Bulbapedia page on game characters that lacked it"], left = [];
const DS = { en: "character in the Pokémon video games", de: "Figur aus den Pokémon-Videospielen", ja: "ポケットモンスターシリーズのゲームの登場人物" };
for (const t of todo) { const o = info[t]; if (!o) { left.push(`${t} (not read)`); continue; } if (o.skip) { left.push(`${t} (${o.skip})`); continue; }
  const ex = byLabel[strip(t)]; if (ex?.size === 1 && !/\(/.test(t)) { ids.push(`${[...ex][0]}|P4845|${JSON.stringify(t.replace(/ /g, "_"))}`); continue; }
  if (ex) { left.push(`${t} (named like ${[...ex].join("/")})`); continue; }
  const gq = o.game && GQ[o.game]; if (!gq || gq.size !== 1) { left.push(`${t} (game "${o.raw}" => ${o.game || "?"}${gq ? " " + [...gq].join("/") : ""})`); continue; }
  const g = [...gq][0], br = (t.match(/\(([^)]*)\)$/) || [])[1], bx = br ? ` (${br})` : "", page = `https://bulbapedia.bulbagarden.net/w/index.php?title=${encodeURIComponent(t.replace(/ /g, "_"))}&oldid=${o.revid}`;
  const R = `|S248|${g}|S854|"${page}"|S813|+${T}T00:00:00Z/11`;
  L.push("CREATE", `LAST|Len|${JSON.stringify(strip(t))}`, `LAST|Den|${JSON.stringify(DS.en + bx)}`, `LAST|Dde|${JSON.stringify(DS.de + bx)}`);
  if (o.ja && /[\p{sc=Katakana}\p{sc=Hiragana}\p{sc=Han}]/u.test(o.ja)) L.push(`LAST|Lja|${JSON.stringify(o.ja)}`, `LAST|Dja|${JSON.stringify(DS.ja + (br ? `（${br}）` : ""))}`);
  L.push(`LAST|P31|Q1569167${R}`, `LAST|P1080|Q17562848${R}`, `LAST|P8345|Q864${R}`);
  const gd = { male: "Q6581097", female: "Q6581072" }[o.gender]; if (gd) L.push(`LAST|P21|${gd}${R}`);
  L.push(`LAST|P1441|${g}${R}`, `LAST|P4584|${g}${R}`, `LAST|P4845|${JSON.stringify(t.replace(/ /g, "_"))}`); }
// one Japanese name on two characters (主人公, ケイ, ザック …): the en name in brackets keeps label + description unique
{ const n = {}; for (const l of L) if (l.startsWith("LAST|Lja|")) n[l] = (n[l] || 0) + 1; let en = "";
  for (let k = 0; k < L.length; k++) { if (L[k].startsWith("LAST|Len|")) en = JSON.parse(L[k].slice(9));
    if (L[k].startsWith("LAST|Dja|") && n[L[k - 1]] > 1 && !/（/.test(L[k])) L[k] = `LAST|Dja|${JSON.stringify(DS.ja + `（${en}）`)}`; } }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_pokemon-game-characters-create.txt`, import.meta.url), L.join("\n") + "\n");
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_pokemon-game-character-ids.txt`, import.meta.url), ids.join("\n") + "\n");
log(`CREATE ${L.filter(l => l === "CREATE").length} | ids ${ids.length - 1} | left ${left.length}\n` + left.join("\n"));
console.log(`CREATE ${L.filter(l => l === "CREATE").length} | ids ${ids.length - 1} | left ${left.length}`);
