// Dragon Ball: the places the manga introduces that have no item yet (_data/dragonball/place-debuts.json, from
// dragonball-place-debuts.mjs: the chapter pages' {{D}} marks), on the One Piece places model: P31 the class the wiki's lead
// sentence names ("is a large megalopolis" => fictional city), P1080 the Dragon Ball universe, P1441 and P4584 the manga, every
// statement sourced to the manga chapter that introduces the place (S248 manga, S792 chapter); the wiki's page as P6262.
// Labels: en the page title, ja the lead's Japanese name, de the German wiki's title (its interlanguage link) where there is one.
// Left out: the Moon and Jupiter (real bodies), Tritek (only named, never shown).
//   node dragonball-places-create.mjs
import "./ua.mjs"; import fs from "node:fs";
const MANGA = "Q15051307", UNIV = "Q3551230";   // as in 2026-11-30_db-place-debuts.txt
const C = { city: "Q1964689", town: "Q106921111", village: "Q82551957", island: "Q6619693", planet: "Q2775969", house: "Q20751022", castle: "Q18058299",
  palace: "Q88675052", hospital: "Q15709963", school: "Q89375447", cave: "Q20080483", forest: "Q16363493", desert: "Q52446673", mountain: "Q19838114",
  road: "Q105672943", building: "Q15720793", location: "Q3895768" };   // WDQS, 2026-12-02, by en label (the most used item of each)
// the class by the wiki's lead sentence, read one by one
const KIND = { "Grandpa Gohan's House": "house", "Fire Mountain": "mountain", "Other World": "location", "Check-In Station": "building", "Southwest Forest": "forest",
  "General Blue's Camp": "location", "Wukong Hospital": "hospital", "East City": "city", "West City": "city", "Gengoro Island": "island", "Penguin Village": "village",
  "Nicky Town": "town", "Break Wasteland": "location", "Satan City": "city", "Orange Star High School": "school", "Majin Buu's house": "house", "Training Island": "island",
  "South City": "city", "Papaya Island": "island", "Cell Games Arena": "location", "Oolong's mansion": "house", "Fungus Town": "town", "Pirate Cave": "cave",
  "Northern Mountains": "mountain", "Dr. Gero's Lab": "building", "North City": "city", "Fortuneteller Baba's Palace": "palace", "Mountain Road": "road",
  "Yajirobe's Prairie": "location", "Zoon": "planet", "Planet Ankoku": "planet", "Red Ribbon Army Headquarters": "building", "Paprika Wasteland": "location",
  "Northern Wastelands": "location", "Devil's Toilet": "location", "Sacred Land of Korin": "location", "Spinach Wastes": "location", "Gizard Wasteland": "location",
  "Animal Village": "village", "New Namek": "planet", "Colonel Silver's Camp": "location", "Planet Frieza 79": "planet", "Jingle Village": "village", "Goku's House": "house",
  "Tropical Islands": "island", "Aru Village": "village", "City Street": "road", "Inside Buu": "location", "Rocky Canyon": "location", "Route 81": "road",
  "Diablo Desert": "desert", "Yamcha's hideout": "house", "Mushroom Forest": "forest", "Pilaf's Castle": "castle", "Central City": "city", "King Castle": "castle",
  "Nam's village": "village" };
const D = JSON.parse(fs.readFileSync(new URL("../_data/dragonball/place-debuts.json", import.meta.url), "utf8"));
const names = Object.keys(KIND), first = n => { const v = D[n]; return (Array.isArray(v) ? v : [v]).map(x => x.n).sort((a, b) => a - b)[0]; };
const H = { "User-Agent": "wordlists-analysis/1.0 (research script)" }, info = {};
for (let k = 0; k < names.length; k += 50) { const t = names.slice(k, k + 50);
  const r = await (await fetch(`https://dragonball.fandom.com/api.php?action=query&redirects=1&prop=revisions|langlinks&rvprop=content&rvslots=main&lllang=de&lllimit=500&format=json&titles=${encodeURIComponent(t.join("|"))}`, { headers: H })).json();
  const red = Object.fromEntries([...(r.query.normalized || []), ...(r.query.redirects || [])].map(x => [x.from, x.to]));
  const pages = Object.fromEntries(Object.values(r.query.pages).map(p => [p.title, p]));
  for (const n of t) { let x = n; for (let i = 0; red[x] && i < 4; i++) x = red[x]; const p = pages[x], w = p?.revisions?.[0]?.slots?.main?.["*"] || "";
    // {{Nihongo|'''West City'''|西の都|Nishi no Miyako}}: the second field, without ruby markup
    const nh = w.replace(/\{\{Ruby\|([^|}]+)\|[^}]*\}\}/gi, "$1").match(/\{\{\s*nihongo\s*\|[^|]*\|([^|}]+)/i)?.[1]?.replace(/'''?/g, "").trim();
    info[n] = { page: x, ja: nh && /[぀-ヿ一-鿿]/.test(nh) ? nh : null, de: p?.langlinks?.[0]?.["*"] || null }; } }
const T = new Date().toLocaleDateString("sv-SE"), L = ["Dragon Ball: the places the manga introduces, each sourced to the chapter that first shows it"];
for (const n of names) { const i = info[n], ch = first(n), ref = `|S248|${MANGA}|S792|"${ch}"`;
  L.push("CREATE", `LAST|Len|"${n}"`, `LAST|Den|"place in Dragon Ball"`);
  if (i.de) L.push(`LAST|Lde|"${i.de}"`, `LAST|Dde|"Ort in Dragon Ball"`);
  if (i.ja) L.push(`LAST|Lja|"${i.ja}"`);
  L.push(`LAST|P31|${C[KIND[n]]}${ref}`, `LAST|P1080|${UNIV}${ref}`, `LAST|P1441|${MANGA}${ref}`, `LAST|P4584|${MANGA}${ref}`, `LAST|P6262|"dragonball:${i.page.replace(/ /g, "_")}"`); }
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_dragonball-places-create.txt`, import.meta.url), L.join("\n") + "\n");
console.log("places", names.length, "| de", names.filter(n => info[n].de).length, "| ja", names.filter(n => info[n].ja).length);
for (const n of names) console.log(" ", n, "|", KIND[n], "| ch", first(n), "|", info[n].de || "-", "|", info[n].ja || "-");
