// A franchise sweep (memory "exhaust-each-source"): one fan wiki whose character box names the first appearance in a field of its
// own ("first appearance", "firstgame", "debut", "first_appearance"), read for every character of the franchise on Wikidata that
// lacks P4584. The page: the item's wiki ID (P6262) on that wiki, else its en label as a title (taken only if the page has the
// field; the ID then goes in beside). A box kept in a template of its own ({{Big the Cat infobox}} on the Sonic wiki) is read
// there. The work: the field's first link (or plain text), matched by its own wiki ID (P6262 on the same wiki, never a series
// item), else by en label among works tied to the franchise (label, description or P8345/P179 naming it). A case or episode page
// with a field naming its game (`via`) leads to the game. Sourced to the wiki page (S854 + S813), as parts 1 to 17.
//   node fandom-game-debuts.mjs <key> [--dry]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const CFG = {
  sonic: { name: "Sonic the Hedgehog", host: "sonic.fandom.com", prefix: "sonic", field: "first", tie: "Sonic" },
  crash: { name: "Crash Bandicoot", host: "crashbandicoot.fandom.com", prefix: "crashbandicoot", field: "first appearance", tie: "Crash|Spyro" },
  sf: { name: "Street Fighter", host: "streetfighter.fandom.com", prefix: "streetfighter", field: "firstgame", tie: "Street Fighter|Final Fight|Capcom",
    // Ingrid: Capcom Fighting All-Stars was cancelled (its item has a date all the same); Sheng Long: a 1991 mistranslation, a figure only in 2023; Karin: "firstgame" is the first game, she came from the 1996 manga Sakura Ganbaru!
    drop: ["Ingrid", "Sheng Long", "Karin Kanzuki"] },
  nier: { name: "NieR", host: "nier.fandom.com", prefix: "nier", field: "first_appearance", tie: "NieR|Drakengard|Drag-On" },
  aa: { name: "Ace Attorney", host: "aceattorney.fandom.com", prefix: "aceattorney", field: "debut", tie: "Ace Attorney|Gyakuten|Phoenix Wright|Apollo Justice|Investigations", via: "release" },
  sh: { name: "Silent Hill", host: "silenthill.fandom.com", prefix: "silenthill", field: "debut", tie: "Silent Hill" },
  re: { name: "Resident Evil", host: "residentevil.fandom.com", prefix: "residentevil", field: "first", tie: "Resident Evil|Biohazard" },
  cv: { name: "Castlevania", host: "castlevania.fandom.com", prefix: "castlevania", field: "first_appearance", tie: "Castlevania|Akumajō|Vampire Killer" },
  persona: { name: "Megami Tensei", host: "megamitensei.fandom.com", prefix: "megamitensei", field: "first appearance", tie: "Persona|Megami Tensei|Shin Megami|Metaphor|Atlus" },
  // "firstseen=Prologue: [[A Girl from the Plains]] (The Blazing Blade)": the chapter, whose page names the game ("game = [[Fire
  // Emblem: The Blazing Blade]]"), as Ace Attorney's case pages do
  fe: { name: "Fire Emblem", host: "fireemblem.fandom.com", prefix: "fireemblem", field: "firstseen", tie: "Fire Emblem", via: "game" },
  // game pages only: the anime's characters have pages of their own ("Cynthia (anime)") with the episode as debut
  // an independent wiki with its own ID property (P8256, the bare page title) and no /wiki/ in its URLs
  mario: { name: "Super Mario", host: "www.mariowiki.com", prefix: "mario", idProp: "P8256", pageUrl: "https://www.mariowiki.com/", field: "first_appearance", tie: "Mario|Luigi|Yoshi|Wario|Waluigi|Donkey Kong|Peach|Bowser|Koopa|Nintendo" },
  pokemon: { name: "Pokémon", host: "pokemon.fandom.com", prefix: "pokemon", field: "debut", tie: "Pokémon|Pokemon", fix: [[/^[A-Z]{2}\d{3}: /, ""], [/ Version\b/g, ""], [/ and Pokémon /, " and "]],
    // Officer Jenny: the item is the anime's too, where she came first (1997, before Yellow)
    // Ethan: named in HeartGold and SoulSilver, but the player of Gold and Silver (2000) already
    drop: ["Officer Jenny", "Ethan"] },
  // animation (films, shorts and episodes have items)
  pixar: { name: "Pixar", host: "pixar.fandom.com", prefix: "pixar", field: "first", prefer: "film", tie: "Pixar|Toy Story|Cars|Incredibles|Monsters|Finding Nemo|Finding Dory|Inside Out|Coco|Ratatouille|WALL-E|Brave|Luca|Elemental|Onward|Turning Red|Lightyear|A Bug's Life" },
  looney: { name: "Looney Tunes", host: "looneytunes.fandom.com", prefix: "looneytunes", field: "debut appearance", tie: "Looney Tunes|Merrie Melodies|Warner" },
  spongebob: { name: "SpongeBob SquarePants", host: "spongebob.fandom.com", prefix: "spongebob", field: "first-appearance", tie: "SpongeBob" },
  // the box labels "appearance" as "First" under "Appearances" (Template:South Park character)
  sp: { name: "South Park", host: "southpark.fandom.com", prefix: "southpark", field: "appearance", tie: "South Park" },
  digimon: { name: "Digimon", host: "digimon.fandom.com", prefix: "digimon", field: "debut", tie: "Digimon|Digital Monster" },
  // television and novels (2026-12-07): the stories, episodes and novels have items
  doctorwho: { name: "Doctor Who", host: "tardis.fandom.com", prefix: "tardis", field: "first", tie: "Doctor Who|Whoniverse|Torchwood|Sarah Jane|Class", series: ["Q34316", "Q39243484"],
    // a "TV story" is the serial, not its first episode of the same name
    // only "(TV story)" comes off: "Tooth and Claw (comic story)" is no TV episode "Tooth and Claw" (other media match by wiki ID)
    map: { "An Unearthly Child": "Q1768718" }, fix: [[/ \(TV story\)$/, ""]] },
  // films, novels, games and the ride (1967); the field links the film
  // Sao Feng: the field names the At World's End video game, which the bracket strip would turn into the film
  pirates: { name: "Pirates of the Caribbean", host: "pirates.fandom.com", prefix: "pirates", field: "first", tie: "Pirates of the Caribbean|Jack Sparrow|Disney", drop: ["Sao Feng"] },
  // the box field is "appearance" (the first one: "appearance = \"[[I, Roommate]]\""); Deep Research 2026-12-08 found no other franchise-wide source
  futurama: { name: "Futurama", host: "futurama.fandom.com", prefix: "futurama", field: "appearance", tie: "Futurama" },
  csi: { name: "CSI", host: "csi.fandom.com", prefix: "csi", field: "firstappearance", tie: "CSI" },
  // the 2003 miniseries' two nights are one item (Q746240)
  bsg: { name: "Battlestar Galactica", host: "galactica.fandom.com", prefix: "galactica", field: "first", tie: "Battlestar|Galactica|Caprica",
    date: { Q746240: "2003-12-08T00:00:00Z" },
    map: { "Miniseries, Night I": "Q746240", "Miniseries, Night 1": "Q746240", "Miniseries, Night II": "Q746240", "Miniseries, Night 2": "Q746240" } },
  // Tio Holtzman: the page itself says Frank Herbert's novels mention him before the prequel the field names
  dune: { name: "Dune", host: "dune.fandom.com", prefix: "dune", field: "debut", tie: "Dune|Herbert", drop: ["Tio Holtzman"] },
  // comics, tried 2026-12-02 and left: few first issues have items, many pages are a film incarnation's (Earth-199999), and the
  // universes are named "Earth-616", not "Marvel" (the guest rule misfires)
  // the field names the issue as "Amazing Fantasy Vol 1 15"; Wikidata's issues read "Amazing Fantasy #15"
  marvel: { name: "Marvel", host: "marvel.fandom.com", prefix: "marvel", field: "First", tie: "Marvel|Earth-[0-9]", fix: [[/ Vol \d+ (\d+)$/, " #$1"]] },
  dc: { name: "DC", host: "dc.fandom.com", prefix: "dc", field: "First", tie: "DC Comics|DC Universe|Earth|Batman|Superman|Wonder Woman|Justice League|Green Lantern|Flash|Aquaman|Teen Titans", fix: [[/ Vol \d+ (\d+)$/, " #$1"]] },
  // tried 2026-12-02, left: the prose links a year or the studio in its debut sentence (Nick Wilde "first appeared" in Big Hero 6)
  disney: { name: "Disney", host: "disney.fandom.com", prefix: "disney", field: "-", text: true, tie: "Disney|Mickey|Donald Duck|Goofy|Winnie|Lilo|Aladdin|Frozen|Moana|Zootopia|Encanto|Lion King|Little Mermaid|Beauty and the Beast|Tangled|Hercules|Mulan|Pocahontas|Peter Pan|Cinderella|Snow White|Alice|Pinocchio|Dumbo|Bambi|Robin Hood|Gargoyles|DuckTales|Gravity Falls|Phineas|Kim Possible|Owl House|Amphibia" },
  // prose only (`text`): no first-appearance field on these wikis
  mk: { name: "Mortal Kombat", host: "mortalkombat.fandom.com", prefix: "mortalkombat", field: "-", text: true, tie: "Mortal Kombat" },
  tekken: { name: "Tekken", host: "tekken.fandom.com", prefix: "tekken", field: "-", text: true, tie: "Tekken" },
  ds: { name: "Darkstalkers", host: "darkstalkers.fandom.com", prefix: "darkstalkers", field: "-", text: true, tie: "Darkstalkers|Vampire" },
  sc: { name: "Soulcalibur", host: "soulcalibur.fandom.com", prefix: "soulcalibur", field: "-", text: true, tie: "Soul ?calibur|Soul Edge|Soul Blade" },
  mg: { name: "Metal Gear", host: "metalgear.fandom.com", prefix: "metalgear", field: "-", text: true, tie: "Metal Gear|Konami|Kojima" },
}[process.argv[2]];
if (!CFG) throw new Error("config?");
// the wiki ID: Fandom's P6262 "prefix:Page_Title", or a wiki's own property with the bare title (`idProp`: Super Mario Wiki P8256)
const IDP = CFG.idProp || "P6262", PFX = CFG.idProp ? "" : CFG.prefix + ":", PAGE = CFG.pageUrl || `https://${CFG.host}/wiki/`;
const dry = process.argv.includes("--dry"), sleep = ms => new Promise(r => setTimeout(r, ms)), UA = { "User-Agent": "wordlists-analysis/1.0 (research script)" };
const api = async q => { for (let a = 0; ; a++) { try { return await (await fetch(`https://${CFG.host}/api.php?format=json&${q}`, { headers: UA, signal: AbortSignal.timeout(60000) })).json(); } catch (e) { if (a >= 4) throw e; await sleep(4000 * (a + 1)); } } };
// (titles with characters MediaWiki refuses, "|firstjoined =" from a broken field, are dropped: one of them fails the whole request)
const text = async all => { const out = {}, titles = all.filter(t => t && !/[|{}[\]#<>]/.test(t)); for (let k = 0; k < titles.length; k += 50) {
  const j = await api(`action=query&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(titles.slice(k, k + 50).join("|"))}`);
  if (!j.query) { console.error("pages refused:", JSON.stringify(j.error || j).slice(0, 200)); continue; }
  const red = Object.fromEntries([...(j.query.normalized || []), ...(j.query.redirects || [])].map(r => [r.from, r.to]));
  const got = Object.fromEntries(Object.values(j.query.pages).map(p => [p.title, p.revisions?.[0]?.slots?.main?.["*"] || ""]));
  for (const t of titles.slice(k, k + 50)) { let x = t; for (let i = 0; red[x] && i < 4; i++) x = red[x]; out[t] = { page: x, w: got[x] || "" }; } await sleep(400); } return out; };
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const fieldOf = w => { const m = w.match(new RegExp("^\\s*\\|\\s*" + esc(CFG.field).replace(/[ _]/g, "[ _]") + "[ \\t]*=[ \\t]*(.+)$", "im")); return m && !m[1].trim().startsWith("|") ? m[1].trim() : null; };   // an empty field is no value (not the next line, "|firstjoined =")
// the work named: the first link, else the plain text before any markup
const workOf = v => { const l = v.match(/\[\[([^\]|#]+)(?:\|[^\]]*)?\]\]/); if (l) return l[1].trim();
  const t = v.replace(/''+/g, "").replace(/<[^>]+>.*$/, "").replace(/\{\{[^}]*\}\}/g, "").replace(/\(.*?\)/g, "").trim(); return t || null; };
// characters of the franchise without P4584: by the wiki's ID, or present in a work of the series
// the series from the data (no QID by hand): the P179 / P8345 values that the works of the wiki's characters share most, those
// that hold at least a third of them (a crossover series shared by a few is no tie)
const sc = await sparql(`SELECT ?s (COUNT(DISTINCT ?g) AS ?n) WHERE { ?i wdt:${IDP} ?fw FILTER(STRSTARTS(?fw, "${PFX}")) ?i wdt:P1441 ?g . ?g wdt:P179|wdt:P8345 ?s } GROUP BY ?s ORDER BY DESC(?n)`, { fresh: true });
// `series`: by hand where a crossover outweighs the franchise (the TARDIS Wiki has pages for Star Trek's Kirk and Picard)
const top = +(sc[0]?.n || 0), SER = CFG.series || sc.filter(b => +b.n * 3 >= top).map(b => b.s.split("/").pop());
const ser = SER.map(s => "wd:" + s).join(" ") || "wd:Q0"; console.log("series:", SER.join(" "), sc.slice(0, 4).map(b => b.s.split("/").pop() + ":" + b.n).join(" "));
// in steps (one query over all series timed out for DC's nine): the candidates by the wiki's ID and per series, then the
// characters among them without P4584, with their label and every ID they hold on this wiki
const cand = new Set((await sparql(`SELECT DISTINCT ?i WHERE { ?i wdt:${IDP} ?fw FILTER(STRSTARTS(?fw, "${PFX}")) }`, { fresh: true })).map(b => b.i.split("/").pop()));
for (const s of SER) for (const b of await sparql(`SELECT DISTINCT ?i WHERE { { ?i wdt:P1441 wd:${s} } UNION { ?i wdt:P1441 ?g . ?g wdt:P179|wdt:P8345 wd:${s} } UNION { ?i wdt:P8345|wdt:P1080 wd:${s} } }`, { fresh: true })) cand.add(b.i.split("/").pop());
const candL = [...cand], rows = [];
for (let k = 0; k < candL.length; k += 200) rows.push(...await sparql(`SELECT ?i ?l ?fw WHERE { VALUES ?i { ${candL.slice(k, k + 200).map(q => "wd:" + q).join(" ")} } ?i wdt:P31/wdt:P279* wd:Q95074 . FILTER NOT EXISTS { ?i wdt:P4584 [] }
  OPTIONAL { ?i rdfs:label ?l FILTER(LANG(?l) = "en") } OPTIONAL { ?i wdt:${IDP} ?fw FILTER(STRSTARTS(?fw, "${PFX}")) } }`, { fresh: true }));
const items = {}; for (const b of rows) { const q = b.i.split("/").pop(); const x = items[q] ||= { q, l: b.l, ids: new Set() }; if (b.fw) x.ids.add(decodeURIComponent(b.fw.slice(PFX.length)).replace(/_/g, " ")); }
const want = [...new Set(Object.values(items).flatMap(x => x.ids.size ? [...x.ids] : x.l ? [x.l] : []))];
const P = await text(want);
// a box in a template of its own: {{X infobox}} / {{Infobox X}} at the top
const tpl = {}; for (const [t, p] of Object.entries(P)) { if (fieldOf(p.w)) continue; const m = p.w.slice(0, 600).match(/\{\{\s*([^|}\n]*infobox[^|}\n]*)\s*\}\}/i); if (m) tpl[t] = "Template:" + m[1].trim(); }
const TP = await text([...new Set(Object.values(tpl))]);
// `text`: a wiki without such a field (Mortal Kombat lists games, not a first one) says it in prose: the first sentence of the
// article body that reads "first appeared in ''[[X]]''" or "made his debut in ''[[X]]''", its link taken as the field
const DEBUT = /\b(?:first appear(?:ed|s|ing|ance)?(?: was)?|(?<!playable )debut(?:ed|s)?|made (?:his|her|its|their) (?:first appearance|debut))(?: as [^.\n[]{0,60})? in (?:the )?(?:''+)?(\[\[[^\]]+\]\])/i;
const prose = w => { const body = w.replace(/\{\{[^{}]*(?:\{\{[^{}]*\}\}[^{}]*)*\}\}/g, "").replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/g, ""); const m = body.match(DEBUT); return m ? m[1] : null; };
const field = t => fieldOf(P[t].w) || (tpl[t] ? fieldOf(TP[tpl[t]].w) : null) || (CFG.text ? prose(P[t].w) : null);
const found = []; const skip = {}, note = (k, s) => (skip[k] ||= []).push(s);
for (const x of Object.values(items)) { const ts = x.ids.size ? [...x.ids] : x.l ? [x.l] : []; if (!ts.length) { note("no page", x.q); continue; }
  if (ts.length > 1) { note("several wiki IDs", x.q); continue; }
  const t = ts[0], v = P[t]?.w ? field(t) : null; if (!v) { note(P[t]?.w ? "no field" : "no page", `${x.l || x.q}`); continue; }
  // a mention is no appearance (Resident Evil Wiki: "(1996, mentioned)", "(File)", "(File only)")
  // (in brackets only: "Resident Evil Outbreak File #2" is a title)
  if (/\([^)]*\b(mention(ed)?|files?|file only|documents?|notes? only)\b[^)]*\)/i.test(v)) { note("a mention, no appearance", `${x.l}: ${v.slice(0, 80)}`); continue; }
  const pv = CFG.paren && v.split(/<br\s*\/?>/i)[0].match(/\(([^()]+)\)\s*$/)?.[1];
  const w = pv ? CFG.paren + pv.replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").trim() : workOf(v); if (!w) { note("field without a work", `${x.l}: ${v.slice(0, 60)}`); continue; }
  // a page reached by label through a redirect is another one's ("Cyber Sub-Zero" => Kuai Liang)
  if (!x.ids.size && P[t].page !== t) { note("by label, a redirect", `${x.l} => ${P[t].page}`); continue; }
  found.push({ ...x, page: P[t].page, byLabel: !x.ids.size, v, w }); }
// found by label only: the item must belong to the franchise, by its en description or a work of the series (Trish of Devil May
// Cry is no Trish of Persona)
const byL = found.map(f => f.q), tied = new Set();   // every item, not only those by label: a guest has the wiki's ID too (Leatherface)
for (let k = 0; k < byL.length; k += 150) for (const b of await sparql(`SELECT DISTINCT ?i WHERE { VALUES ?i { ${byL.slice(k, k + 150).map(q => "wd:" + q).join(" ")} }
    { ?i schema:description ?d FILTER(LANG(?d) = "en" && REGEX(?d, "${CFG.tie}", "i")) } UNION { ?i wdt:P1441|wdt:P8345 ?g . ?g rdfs:label ?gl FILTER(LANG(?gl) IN ("en", "mul") && REGEX(?gl, "${CFG.tie}", "i")) } }`, { fresh: true })) tied.add(b.i.split("/").pop());
// (by name, not by the series found: a crossover series passes the third, Devil May Cry for Megami Tensei by Dante)
for (let i = found.length - 1; i >= 0; i--) if (!tied.has(found[i].q)) { note("not tied to the franchise", `${found[i].l} (${found[i].q})`); found.splice(i, 1); }
// a guest: the item's franchise or universe (P8345 / P1080) is known and none of them is this one (Leatherface: The Texas
// Chainsaw Massacre; Freddy Krueger: A Nightmare on Elm Street), whatever game of this franchise it also appears in
const own = {}, fq = found.map(f => f.q);
for (let k = 0; k < fq.length; k += 150) for (const b of await sparql(`SELECT ?i ?fl WHERE { VALUES ?i { ${fq.slice(k, k + 150).map(q => "wd:" + q).join(" ")} } ?i wdt:P8345|wdt:P1080 ?f .
    OPTIONAL { ?f rdfs:label ?fl FILTER(LANG(?fl) IN ("en", "mul")) } }`, { fresh: true })) { const q = b.i.split("/").pop(); own[q] ||= false; if (new RegExp(CFG.tie, "i").test(b.fl || "")) own[q] = true; }
// …or a character of other media only (Leatherface: film character, no video game character) whose debut would be a game here
const media = {};
for (let k = 0; k < fq.length; k += 150) for (const b of await sparql(`SELECT ?i (GROUP_CONCAT(?cl; separator = "|") AS ?cls) WHERE { VALUES ?i { ${fq.slice(k, k + 150).map(q => "wd:" + q).join(" ")} } ?i wdt:P31 ?c . ?c rdfs:label ?cl FILTER(LANG(?cl) = "en") } GROUP BY ?i`, { fresh: true }))
  media[b.i.split("/").pop()] = /film character|comics character|literary character|television character/i.test(b.cls) && !/video game character/i.test(b.cls);
// (applied below, once the work is known: only where it is a video game; Luther West's debut is the film Afterlife)
for (let i = found.length - 1; i >= 0; i--) if (own[found[i].q] === false) { note("a guest (another franchise or universe)", `${found[i].l} (${found[i].q})`); found.splice(i, 1); }
// one wiki page for several items: none of them (a namesake)
const pc = {}; for (const f of found) pc[f.page] = (pc[f.page] || 0) + 1;
// `via`: a case page's field names its game
let works = [...new Set(found.map(f => f.w))];
if (CFG.via) { const VP = await text(works); for (const f of found) { const g = VP[f.w]?.w && (VP[f.w].w.match(new RegExp("^\\s*\\|\\s*" + CFG.via + "\\s*=\\s*(.+)$", "im")) || [])[1]; if (g) f.w = workOf(g) || f.w; } works = [...new Set(found.map(f => f.w))]; }
// by the work's own wiki ID first; else by label, the title as it stands or without its bracket ("Crash Bandicoot (game)")
// a wiki's own way of naming works, undone (`fix`: "Pokémon Gold Version and Pokémon Silver Version" => "Pokémon Gold and Silver")
const fix = t => (CFG.fix || []).reduce((s, [re, by]) => s.replace(re, by), t);
// only a game or year bracket comes off: "Mortal Kombat X (Comic Series)" names another work than the game
const bare = t => t.replace(/\s*\((?:[^)]*\bgame|\d{4}[^)]*)\)$/i, ""), WI = {}, WL = {};
for (let k = 0; k < works.length; k += 25) {
  for (const b of await sparql(`SELECT ?v ?w WHERE { VALUES ?v { ${works.slice(k, k + 25).map(t => JSON.stringify(PFX + t.replace(/ /g, "_"))).join(" ")} } ?w wdt:${IDP} ?v .
      FILTER NOT EXISTS { ?w wdt:P31 ?s . ?s rdfs:label ?sl FILTER(LANG(?sl) = "en" && REGEX(?sl, "(video game series|game series|film series|book series|franchise|character)$", "i")) } }`, { fresh: true }))
    (WI[b.v.slice(PFX.length).replace(/_/g, " ")] ||= new Set()).add(b.w.split("/").pop());
  const ls = [...new Set(works.slice(k, k + 25).flatMap(t => [t, bare(t), fix(t)]))];
  for (const b of await sparql(`SELECT ?l ?w WHERE { VALUES ?l { ${ls.flatMap(t => [JSON.stringify(t) + "@en", JSON.stringify(t) + "@mul"]).join(" ")} } ?w rdfs:label|skos:altLabel ?l .
      ?w wdt:P31 ?c . ?c rdfs:label ?cl FILTER(LANG(?cl) = "en" && REGEX(?cl, "video game|game|episode|anime|manga|comic|film|novel|television series|visual novel|paired versions|serial|miniseries", "i") && !REGEX(?cl, "(video game series|game series|film series|book series|franchise|character)$", "i"))
      FILTER(EXISTS { ?w rdfs:label|schema:description ?tie FILTER(LANG(?tie) = "en" && REGEX(?tie, "${CFG.tie}", "i")) } || EXISTS { VALUES ?s { ${ser} } ?w wdt:P179|wdt:P8345 ?s }) }`, { fresh: true }))
    (WL[b.l] ||= new Set()).add(b.w.split("/").pop()); }
// spellings apart ("NieR:Automata" / "Nier: Automata"): the series' works, compared without case, spaces and punctuation
// (classes ending in series/franchise/character are left out; "television series episode" stays in)
const norm = s => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g, ""), WN = {};
for (const b of await sparql(`SELECT DISTINCT ?w ?l WHERE { VALUES ?s { ${ser} } ?w wdt:P179|wdt:P8345 ?s . ?w rdfs:label ?l FILTER(LANG(?l) IN ("en", "mul"))
    FILTER NOT EXISTS { ?w wdt:P31 ?c . ?c rdfs:label ?cl FILTER(LANG(?cl) = "en" && REGEX(?cl, "(series|franchise|character)$", "i")) } }`, { fresh: true }))
  (WN[norm(b.l)] ||= new Set()).add(b.w.split("/").pop());
const W = {}; for (const t of works) { if (!(WI[t] || WL[t]) && WL[fix(t)]) WL[t] = WL[fix(t)]; const yr = t.match(/\((\d{4})(?: [^)]*)?\)$/)?.[1];
  // a year in the bracket ("Sonic the Hedgehog (2006)"): the bare title only for the work of that year (checked below)
  // `map`: a wiki title for a part that has no item of its own ("Miniseries, Night I" => the miniseries)
  const s = (CFG.map?.[t] && [CFG.map[t]]) || WI[t] || WL[t] || WN[norm(t)] || WL[bare(t)] || WN[norm(bare(t))]; W[t] = s && new Set(s);   // a copy: titles share sets
  if (W[t] && yr && !WI[t] && !WL[t]) { W[t].year = yr; W[t].game = /game/i.test(t); } }
// "(2002 game)": of the works of that year, the video games (not the film of the same title and year)
const yq = [...new Set(works.filter(t => W[t]?.game).flatMap(t => [...W[t]]))], isGame = new Set();
if (yq.length) for (const b of await sparql(`SELECT DISTINCT ?w WHERE { VALUES ?w { ${yq.map(q => "wd:" + q).join(" ")} } ?w wdt:P31/wdt:P279* wd:Q7889 }`, { fresh: true })) isGame.add(b.w.split("/").pop());
for (const t of works) if (W[t]?.game) { const y = W[t].year, g = [...W[t]].filter(q => isGame.has(q)); W[t] = new Set(g); W[t].year = y; }
// a work already on the item that came out before the debut found: the wiki speaks of its own franchise (Gnasty Gnorc, from
// Spyro the Dragon 1998, "first appears" in Crash Purple 2004)
const qs = found.map(f => f.q), wq = [...new Set(Object.values(W).flatMap(s => s ? [...s] : []))], when = {}, earliest = {};
for (let k = 0; k < wq.length; k += 150) for (const b of await sparql(`SELECT ?w (MIN(?t) AS ?d) WHERE { VALUES ?w { ${wq.slice(k, k + 150).map(q => "wd:" + q).join(" ")} } ?w wdt:P577 ?t FILTER(isLiteral(?t)) } GROUP BY ?w`, { fresh: true })) when[b.w.split("/").pop()] = b.d;
// `date`: a work's date that a PRE batch is adding (the BSG miniseries), so the POST can be written before it is in
for (const [w, d] of Object.entries(CFG.date || {})) when[w] ||= d;
// (works only: a series item carries its first game's date)
for (let k = 0; k < qs.length; k += 150) for (const b of await sparql(`SELECT ?i (MIN(?t) AS ?d) WHERE { VALUES ?i { ${qs.slice(k, k + 150).map(q => "wd:" + q).join(" ")} } ?i wdt:P1441 ?g . ?g wdt:P577 ?t
    FILTER NOT EXISTS { ?g wdt:P31 ?c . ?c rdfs:label ?cl FILTER(LANG(?cl) = "en" && REGEX(?cl, "(series|franchise|universe)$", "i")) } } GROUP BY ?i`, { fresh: true })) earliest[b.i.split("/").pop()] = b.d;
// several works of one title: the one whose year the wiki's own page of the work gives near its top (the 1996 Crash Bandicoot,
// not the 2003 mobile game); a year bracket picks by its year
// a dub is no debut: of an episode and its "English dubbing" item, the original (Sonic X's "Sonic to the Rescue")
{ const dq = [...new Set(works.filter(t => W[t]?.size > 1).flatMap(t => [...W[t]]))], dub = new Set();
  if (dq.length) for (const b of await sparql(`SELECT ?w WHERE { VALUES ?w { ${dq.map(q => "wd:" + q).join(" ")} } ?w schema:description ?d FILTER(LANG(?d) = "en" && REGEX(?d, "dub", "i")) }`, { fresh: true })) dub.add(b.w.split("/").pop());
  for (const t of works) if (W[t]?.size > 1) { const keep = [...W[t]].filter(q => !dub.has(q)); if (keep.length && keep.length < W[t].size) { const y = W[t].year; W[t] = new Set(keep); if (y) W[t].year = y; } } }
// a remake is based on (P144) the original, and the original is the debut (Silent Hill 2, 2001 / 2024)
const ambQ = [...new Set(works.filter(t => W[t]?.size > 1).flatMap(t => [...W[t]]))], basedOn = {};
if (ambQ.length) for (const b of await sparql(`SELECT ?w ?o WHERE { VALUES ?w { ${ambQ.map(q => "wd:" + q).join(" ")} } ?w wdt:P144 ?o }`, { fresh: true })) (basedOn[b.w.split("/").pop()] ||= new Set()).add(b.o.split("/").pop());
// (not where the title's bracket gives a year: "Resident Evil (2002 game)" is the remake)
for (const t of works) if (W[t]?.size > 1 && !W[t].year) { const keep = [...W[t]].filter(q => ![...W[t]].some(o => basedOn[q]?.has(o))); if (keep.length && keep.length < W[t].size) { const y = W[t].year; W[t] = new Set(keep); if (y) W[t].year = y; } }
// `prefer: "film"` (Pixar): of several works of one title, the film ("Ratatouille": the film, not its game)
if (CFG.prefer === "film") { const pq = [...new Set(works.filter(t => W[t]?.size > 1).flatMap(t => [...W[t]]))], film = new Set();
  if (pq.length) for (const b of await sparql(`SELECT DISTINCT ?w WHERE { VALUES ?w { ${pq.map(q => "wd:" + q).join(" ")} } ?w wdt:P31/wdt:P279* wd:Q11424 }`, { fresh: true })) film.add(b.w.split("/").pop());
  for (const t of works) if (W[t]?.size > 1) { const f = [...W[t]].filter(q => film.has(q)); if (f.length === 1) { const y = W[t].year; W[t] = new Set(f); if (y) W[t].year = y; } } }
const amb = works.filter(t => W[t]?.size > 1 || W[t]?.year), AP = await text(amb.filter(t => !W[t].year));
for (const t of amb) { const ys = W[t].year ? [W[t].year] : [...new Set((AP[t]?.w || "").slice(0, 2500).match(/\b(19[7-9]\d|20[0-3]\d)\b/g) || [])];
  const fit = [...W[t]].filter(q => when[q] && ys.includes(when[q].slice(0, 4))); W[t] = fit.length === 1 ? new Set(fit) : W[t].year ? new Set() : W[t]; }
// the works that are video games (the "other media" rule above)
const gameW = new Set(), fw = [...new Set(Object.values(W).flatMap(s => s ? [...s] : []))];
for (let k = 0; k < fw.length; k += 150) for (const b of await sparql(`SELECT DISTINCT ?w WHERE { VALUES ?w { ${fw.slice(k, k + 150).map(q => "wd:" + q).join(" ")} } ?w wdt:P31/wdt:P279* wd:Q7889 }`, { fresh: true })) gameW.add(b.w.split("/").pop());
const missingWork = [];
const T = new Date().toLocaleDateString("sv-SE"), L = [`${CFG.name}: the work each character first appeared in, as the franchise's fan wiki states it on the character's page`], out = [];
for (const f of found) { if (pc[f.page] > 1) { note("one page, several items", f.page); continue; }
  const ws = [...(W[f.w] || [])]; if (ws.length !== 1) { if (!ws.length) missingWork.push({ q: f.q, label: f.l, page: f.page, work: f.w, field: f.v }); note(ws.length ? "work ambiguous" : "work without an item", `${f.l}: ${f.w}${ws.length ? " " + ws.join("/") : ""}`); continue; }
  if (CFG.drop?.includes(f.l)) { note("left out by hand", f.l); continue; }
  // a first appearance is a published work: none without a date (Capcom Fighting All-Stars was cancelled)
  if (media[f.q] && gameW.has(ws[0])) { note("a character of other media", `${f.l} (${f.q}) => ${f.w}`); continue; }
  if (when[ws[0]] && when[ws[0]].slice(0, 10) > new Date().toLocaleDateString("sv-SE")) { note("work not out yet", `${f.l}: ${f.w} ${when[ws[0]].slice(0, 10)}`); continue; }
  if (!when[ws[0]]) { note("work without a publication date", `${f.l}: ${f.w}`); continue; }
  if (earliest[f.q] && when[ws[0]] && earliest[f.q].slice(0, 10) < when[ws[0]].slice(0, 10)) { note("an earlier work on the item", `${f.l}: ${f.w} ${when[ws[0]].slice(0, 4)}, item has ${earliest[f.q].slice(0, 4)}`); continue; }
  const url = `"${PAGE}${encodeURI(f.page.replace(/ /g, "_"))}"`;
  // the work itself as "stated in" beside the wiki page (primary-source rule, the notability note on the Naruto items)
  L.push(`${f.q}|P4584|${ws[0]}|S248|${ws[0]}|S854|${url}|S813|+${T}T00:00:00Z/11`); if (f.byLabel) L.push(`${f.q}|${IDP}|"${PFX}${f.page.replace(/ /g, "_")}"`);
  out.push(`${f.l} => ${f.w} (${ws[0]})${f.byLabel ? " [by label]" : ""}`); }
// the works a debut needs that have no item: candidates for a CREATE (memory "exhaust-each-source")
fs.mkdirSync(new URL("../_data/sweeps/", import.meta.url), { recursive: true });
fs.writeFileSync(new URL(`../_data/sweeps/${process.argv[2]}-missing-works.json`, import.meta.url), JSON.stringify(missingWork, null, 1));
if (!dry) fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_${process.argv[2]}-wiki-debuts.txt`, import.meta.url), L.join("\n") + "\n");
console.log("characters", Object.keys(items).length, "| with field", found.length, "| P4584", out.length, "|", Object.entries(skip).map(([k, v]) => `${k} ${v.length}`).join(", "));
for (const o of out) console.log("  +", o); for (const [k, v] of Object.entries(skip)) if (!/no page|no field/.test(k)) console.log(" ", k, ":", v.slice(0, 25).join("; "));
