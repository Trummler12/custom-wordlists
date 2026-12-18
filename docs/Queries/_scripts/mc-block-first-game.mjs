// Minecraft blocks and items left open by mc-block-first-wiki.mjs because the game alone gives the version and the item sits on a
// shared wiki page whose story starts earlier (Bamboo Door on "Wooden Door"). The game's version V is taken where V's own wiki page
// names the item and none of its lines speaks of a rename of it (Grimstone => Deepslate 21w08a, shards => sherds 23w16a, Chain =>
// Iron Chain 25w35a); never on the item's own page (Stone's key is from 14w02a, the block from rd), never before 13w16a (Mojang's
// manifest lacks the earlier snapshots). Writes the decisions into blocks-items-first-final.json (final + why).
//   node mc-block-first-game.mjs [--dry]
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const J = f => JSON.parse(fs.readFileSync(new URL(f, import.meta.url), "utf8")), sleep = ms => new Promise(r => setTimeout(r, ms));
const FF = new URL("../_data/minecraft/blocks-items-first-final.json", import.meta.url), O = J(FF.href.replace(/^.*\/_data/, "../_data"));
const IB = J("../_data/minecraft/infobox.json"), MISS = J("../_data/minecraft/missing-versions.json");
const wikiOf = Object.fromEntries([...IB, ...MISS].map(v => [v.id, v.wiki])), dated = Object.fromEntries([...IB, ...MISS].map(v => [v.id, Date.parse(v.time || v.date)]));
const api = async q => { for (let a = 0; ; a++) { try { return await (await fetch(`https://minecraft.wiki/api.php?format=json&${q}`, { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" }, signal: AbortSignal.timeout(60000) })).json(); } catch (e) { if (a >= 4) throw e; await sleep(4000 * (a + 1)); } } };
const text = async titles => { const out = {}; for (let k = 0; k < titles.length; k += 50) {
  const j = await api(`action=query&redirects=1&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(titles.slice(k, k + 50).join("|"))}`);
  const red = Object.fromEntries([...(j.query.normalized || []), ...(j.query.redirects || [])].map(r => [r.from, r.to]));
  const pages = Object.fromEntries(Object.values(j.query.pages).map(p => [p.title, p.revisions?.[0]?.slots?.main?.["*"] || ""]));
  for (const t of titles.slice(k, k + 50)) { let x = t; for (let i = 0; red[x] && i < 5; i++) x = red[x]; out[t] = pages[x] || ""; } await sleep(400); } return out; };
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), plain = w => w.replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1");
const open = Object.values(O).filter(r => !r.final && r.game && /^game .* only, not trusted \(the page's history starts/.test(r.why));
// keys that began with the Flattening (17w47a): the wiki's table of old and new translation keys gives the old key, and with it
// the game's version (Acacia Wood Stairs, tile.stairsWoodAcacia.name, 13w43a); a key without an old one ("―") whose ID the ID
// table doesn't list either is new in 17w47a (the other woods' buttons); one the ID table lists had another ID (spawn eggs)
const H = J("../_data/minecraft/lang-history.json"), FL = (await text(["Java Edition 1.13/Flattening"]))["Java Edition 1.13/Flattening"];
const ids = FL.slice(FL.indexOf("== Block and item IDs =="), FL.indexOf("== Entity IDs ==")), oldOf = {};
{ const rows = FL.slice(FL.indexOf("=== Block translation strings ==="), FL.indexOf("=== Entity translation strings ===")).split("\n").filter(l => /^\|(<code>|―)/.test(l));
  for (let i = 0; i + 1 < rows.length; i += 2) { const o = rows[i].match(/<code>([^<]+)<\/code>/)?.[1], n = rows[i + 1].match(/<code>([^<]+)<\/code>/)?.[1]; if (n) oldOf[n] = o || null; } }
for (const r of Object.values(O).filter(r => !r.final && r.gameNote === "wiki 17w47a")) {
  const key = (/^block\./.test(Object.keys(oldOf).find(k => k.endsWith("minecraft." + r.id)) || "") ? "block" : "item") + ".minecraft." + r.id, old = oldOf[key];
  if (old) { const g = H.first[old]; if (g && g !== "b1.0" && dated[g] >= dated["13w16a"]) { r.game = g; r.gameKey = old; open.push(r); } }
  else if (old === null && !ids.includes(`<code>${r.id}</code>`)) { r.game = "17w47a"; r.gameKey = key; open.push(r); } }
const VP = await text([...new Set(open.map(r => wikiOf[r.game]).filter(Boolean))]);
const c = {}, dry = process.argv.includes("--dry"), log = [];
for (const r of open) { const w = plain(VP[wikiOf[r.game]] || ""), nm = new RegExp("\\b" + esc(r.name).replace(/ /g, "[ _-]") + "(s|es)?\\b", "i");
  // bug rows ("|107398|… Blue Shulker Box") name items without adding them
  const noun = r.name.split(" ").at(-1), lines = w.split("\n").filter(l => !/^\|\s*\d{5,}\s*\|/.test(l));
  const nounRe = new RegExp("\\b" + esc(noun) + "(s|es)?\\b", "i");
  // ID tables of renames ("| cod_mob_spawn_egg || cod_spawn_egg"), "changed from <code>…</code> to <code>minecraft:…</code>"
  const idRen = new RegExp("(\\|\\||\\bto)\\s*<code>(minecraft:)?" + esc(r.id) + "</code>", "i").test(w);
  // the version must add it: an "added" line naming it or its group ("Added colored beds", "which adds coral fans")
  const adds = lines.some(l => /\badd(s|ed)?\b/i.test(l) && (nm.test(l) || nounRe.test(l)));
  // a rename line names the item or its noun ("Renamed pottery shards to pottery sherds", "Renamed grimstone to deepslate")
  // by its noun only where the line doesn't rename a sibling instead ("Wooden Trapdoor" => "Oak Trapdoor" in 17w47a, which added
  // the Acacia Trapdoor): its own first word must be in the line, or no other "<word> <noun>" pair
  const q1 = r.name.split(" ")[0], sib = new RegExp("\\b(?!" + esc(q1) + "\\b)\\w+ " + esc(noun) + "s?\\b", "i");
  const ren = w.split("\n").find(l => /renam|now called|changed the (id|name)|now named/i.test(l) && (nm.test(l) || new RegExp(esc(r.id).replace(/_/g, "[ _]"), "i").test(l)
    || (nounRe.test(l) && (new RegExp("\\b" + esc(q1) + "\\b", "i").test(l) || !sib.test(l) || q1 === noun))));
  let k;
  // an old key whose version is where the item's own page begins
  if (r.gameKey && r.page === r.name && r.pageStart === r.game) { k = "old key, where its own page begins"; r.final = r.game; r.why = "game (its key before the Flattening); its own wiki page begins there"; }
  else if (r.page === r.name) k = "own page, its story starts earlier";
  // oak is the default wood: Oak Boat is the Boat of Indev under the key of 15w41a, which added the other woods
  else if (/^oak_/.test(r.id)) k = "oak, the original of its page under a new key";
  // a release's page sums up its snapshots (Acacia Planks: key from 1.7, the planks from 13w43a)
  else if (!/w\d+[a-z]|-pre|-rc|snapshot/i.test(r.game)) k = "a release, its snapshots come first";
  else if (!w) k = "no version page";
  else if (ren || idRen) k = "version page speaks of a rename";
  else if (!nm.test(lines.join("\n")) || !adds) k = "version page doesn't add it by name";
  else { k = "game, its version page names it"; r.final = r.game; r.why = "game; on a shared wiki page, the version page names it and speaks of no rename"; }
  c[k] = (c[k] || 0) + 1; log.push(`${r.id} ${r.game}: ${k}${ren ? " | " + ren.trim().slice(0, 140) : ""}`); }
// still open, on its own wiki page: the page's first versioned Java line is where its story starts (End Crystal b1.9-pre6, Block
// of Redstone 13w01a), taken where that version's own page names it under today's name and the game's key is no older. Not where
// the name is shared (the music discs are all "Music Disc", on one page), nor for Air and Light, whose pages are about the concept.
const nameCount = {}; for (const r of Object.values(O)) nameCount[r.name] = (nameCount[r.name] || 0) + 1;
const own = Object.values(O).filter(r => !r.final && r.page === r.name && r.pageStart && nameCount[r.name] === 1 && !["air", "light"].includes(r.id));
const VS = await text([...new Set(own.map(r => wikiOf[r.pageStart]).filter(Boolean))]);
for (const r of own) { const w = plain(VS[wikiOf[r.pageStart]] || "").split("\n").filter(l => !/^\|\s*\d{5,}\s*\|/.test(l)).join("\n");
  const nm = new RegExp("\\b" + esc(r.name).replace(/ /g, "[ _-]") + "(s|es)?\\b", "i");
  // the game's first key bounds it: "b1.0 or earlier" (the first language file), a key of the Flattening, a plain first key
  const bound = r.gameNote?.startsWith("wiki (b1.0") ? "b1.0" : r.gameNote === "wiki 17w47a" ? "17w47a" : r.game;
  let k;
  if (bound && !(dated[r.pageStart] <= dated[bound])) k = "own page starts after the game's key";
  else if (!w) k = "own page: no version page";
  else if (!nm.test(w)) k = "own page: its first version's page doesn't name it";
  else { k = "own page's first line, its version page names it"; r.final = r.pageStart; r.wikiQ = null; r.why = "wiki: the first Java line of its own page, whose version page names it"; }
  c[k] = (c[k] || 0) + 1; log.push(`${r.id} ${r.pageStart}: ${k}`); }
// the version item by its minecraft.wiki ID (P12473): early versions have no P348 the batch could match ("Indev 0.31 20100129-2332")
const WQ = Object.fromEntries((await sparql(`SELECT ?i ?w WHERE { ?i wdt:P31 wd:Q142327211 ; wdt:P12473 ?w }`, { fresh: true })).map(b => [b.w.replace(/^enmcw:/, "").replace(/_/g, " "), b.i.split("/").pop()]));
for (const r of Object.values(O)) if (r.why?.startsWith("wiki: the first Java line of its own page") && !r.wikiQ) { const t = wikiOf[r.final] || ""; r.wikiQ = WQ[t] || WQ[t.replace(/^Java Edition /, "")] || null; }
console.log(JSON.stringify(c, null, 1)); fs.writeFileSync(process.env.LOG || "mc-block-first-game.log", log.join("\n") + "\n");
if (!dry) fs.writeFileSync(FF, JSON.stringify(O, null, 1));
