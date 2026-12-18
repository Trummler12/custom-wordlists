// Apex Legends: its weapons, none of which had an item (Wikidata's list item Q109600055 had no member). The wiki's Weapon page
// lists the seven firearm types and the three ordnances; game-mode and April Fools' weapons, skins and the Mythic / kitted
// variants stay out. Modelled as Wikidata has Team Fortress' and Strinova's weapons: P31 *video game weapon* (Q124980912) and
// the fictional class of its type, P1441 the game. Source: the game itself (P248, primary-source rule; EA has no weapon page)
// with the weapon's wiki page beside it. Labels as mul (product names, the same in every release) with en / de descriptions.
//   node apex-weapons.mjs
import fs from "node:fs";
const T = new Date().toLocaleDateString("sv-SE"), GAME = "Q61478103", UA = { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } };
const j = await fetch("https://apexlegends.wiki.gg/api.php?format=json&action=query&prop=revisions&rvprop=content&rvslots=main&titles=Weapon", UA).then(r => r.json());
const w = Object.values(j.query.pages)[0].revisions[0].slots.main["*"];
// type section => [class, en description noun, de description noun]
const TYPE = { "ARs": ["Q70253089", "assault rifle", "Sturmgewehr"], "SMGs": ["Q66687816", "submachine gun", "Maschinenpistole"], "LMGs": ["Q70253071", "light machine gun", "leichtes Maschinengewehr"],
  "Marksmen": ["Q70253165", "marksman weapon", "Präzisionswaffe"], "Snipers": ["Q70253054", "sniper rifle", "Scharfschützengewehr"], "Shotguns": ["Q70224885", "shotgun", "Schrotflinte"],
  "Pistols": ["Q69911510", "pistol", "Pistole"], "Ordnance": ["Q70495197", "grenade", "Granate"] };
const OWN = { "Bocek Compound Bow": ["Q83471536", "bow", "Bogen"], "Arc Star": ["Q124466848", "throwable weapon", "Wurfwaffe"] };
const out = [], seen = new Set();
for (const [, head, body] of w.matchAll(/^===\s*([^={]+?)\s*(?:\{\{[^}]*\}\})?\s*===\n([\s\S]*?)(?=^==)/gm)) { const t = TYPE[head.trim()]; if (!t) continue;
  for (const m of body.matchAll(/'''\[\[([^\]|]+)\]\]'''/g)) if (!seen.has(m[1])) { seen.add(m[1]); out.push([m[1], OWN[m[1]] || t]); } }
const L = ["Apex Legends: an item for each of its weapons (firearms by type, and the three ordnances)"];
for (const [name, [cls, en, de]] of out) { const R = `|S248|${GAME}|S854|"https://apexlegends.wiki.gg/wiki/${encodeURI(name.replace(/ /g, "_"))}"|S813|+${T}T00:00:00Z/11`;
  L.push("CREATE", `LAST|Lmul|${JSON.stringify(name)}`, `LAST|Den|${JSON.stringify(`${en} in Apex Legends`)}`, `LAST|Dde|${JSON.stringify(`${de} in Apex Legends`)}`);
  for (const s of ["P31|Q124980912", `P31|${cls}`, `P1441|${GAME}`]) L.push(`LAST|${s}${R}`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_apex-weapons-create.txt`, import.meta.url), L.join("\n") + "\n");
console.log("weapons", out.length, "|", out.map(([n, [, e]]) => `${n} (${e})`).join(", "));
