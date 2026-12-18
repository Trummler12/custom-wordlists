// CREATEs for the characters of _data/characters/<wiki>.json that have no item yet (usage: node fandom-characters-create.mjs <wiki>)
// Modelled as the wiki's characters already on Wikidata (Black Clover: Asta Q108935450, Yami Sukehiro Q110895968 …): P31 the species'
// fictional class + manga character / anime character, P21, P1441 the works it appears in, the fan wiki IDs. P1441 manga cites the
// debut chapter (S248 manga, S792 chapter: the work itself); everything else cites the wiki page (oldid).
// Labels: en the page title, ja the infobox kanji, other languages the editions' titles that link back; en aliases the official
// English names the box lists ("Brocks (VIZ, Funimation)").
import fs from "fs";
import { sparql } from "./wd.mjs";
import { charactersByJa, norm } from "./franchise-characters.mjs";
const wiki = process.argv[2];
const CFG = {
  blackclover: { manga: "Q20638503", anime: "Q70331950", film: { "Black Clover: Sword of the Wizard King": "Q116691876" },
    ja: "ブラッククローバー", paren: { elf: { ja: "エルフ" } }, species: { Human: "Q15632617", Elf: "Q3050815", Devil: "Q34315358", Dragon: "Q30170627" } },
  // cursed spirits, Simurians, cursed wombs: no class of their own on Wikidata; Jujutsu Kaisen 0's characters through its film
  "jujutsu-kaisen": { manga: "Q55522899", anime: "Q98836216", film: { "Jujutsu Kaisen 0: The Movie": "Q109914608" }, ja: "呪術廻戦",
    species: { Human: "Q15632617" },
    // the Meiji-era Noritoshi Kamo (加茂憲倫) beside the student (加茂憲紀); the French wiki's title says "Ère Meiji"
    paren: { Ancestor: { en: "Meiji era", ja: "明治時代", fr: "ère Meiji", de: "Meiji-Zeit" } } },
  // only humans get a species class: the franchises' demons, oni and the like have no item that fits them all
  "kimetsu-no-yaiba": { manga: "Q24862683", anime: "Q63350570", ja: "鬼滅の刃", species: { Human: "Q15632617" } },
  "dr-stone": { manga: "Q38275959", anime: "Q61041618", ja: "Dr.STONE", species: { Human: "Q15632617" } },
  myheroacademia: { manga: "Q18047903", anime: "Q63686324", ja: "僕のヒーローアカデミア", species: { Human: "Q15632617" } },
  reborn: { manga: "Q862850", anime: "Q120411944", ja: "家庭教師ヒットマンREBORN!", species: { Human: "Q15632617" } },
  kenshin: { manga: "Q216439", anime: "Q11281548", ja: "るろうに剣心", species: { Human: "Q15632617" } },
  // Shinigami, Hollows, Quincy …: no class of their own that fits; "Human (Fullbringer-Quincy hybrid; …)" is human
  bleach: { manga: "Q12685666", anime: "Q5362638", ja: "BLEACH", species: { Human: "Q15632617" },
    film: { "Memories of Nobody": "Q804434", "DiamondDust Rebellion": "Q804429", "Fade to Black": "Q1363909", "Hell Verse": "Q24673" } },
  // the box's "japanese name" / "english name" (Rachel Moore: the English dub's name, an alias)
  // its films by number ("Movie 13"), from the film series ordinals on Wikidata (P179/P1545)
  detectiveconan: { manga: "Q3853685", anime: "Q5363072", ja: "名探偵コナン", species: { Human: "Q15632617" },
    movie: {1: "Q1195711", 2: "Q1193711", 3: "Q260821", 4: "Q2840937", 5: "Q287096", 6: "Q1196712", 7: "Q1195701", 8: "Q1195724", 9: "Q1207384", 10: "Q1317462", 11: "Q1300513", 12: "Q1300488", 13: "Q1207394", 14: "Q1204889", 15: "Q512262", 16: "Q717510", 17: "Q218516", 18: "Q15279283", 19: "Q18601583", 20: "Q21600367", 21: "Q27918415", 22: "Q43984092", 23: "Q59418140", 24: "Q76769702", 25: "Q109844247", 26: "Q115182766", 27: "Q123354230", 28: "Q131358956", 29: "Q136049243", 30: "Q142350648"} },
};
const C = CFG[wiki]; if (!C) throw new Error(`no settings for ${wiki}`);
// a character already on Wikidata without this wiki's ID (found by its Japanese name in the franchise): the ID, no CREATE
const byJa = await charactersByJa(C.manga);
const J = JSON.parse(fs.readFileSync(`../_data/characters/${wiki}.json`, "utf8")), today = new Date().toISOString().slice(0, 10);
const wl = {}; for (const b of await sparql(`SELECT ?l (LANG(?l) AS ?g) WHERE { wd:${C.manga} rdfs:label ?l }`)) wl[b.g] = b.l;
const W = wl.en;
const D = { en: `fictional character from ${W}`, de: `Figur aus ${W}`, ja: `『${C.ja}』の登場人物`, es: `personaje de ${W}`, fr: `personnage de ${W}`,
  pl: `postać z ${W}`, "pt-br": `personagem de ${W}`, ru: `персонаж ${wl.ru ? `«${wl.ru}»` : W}`, id: `tokoh dalam ${W}`, it: `personaggio di ${W}` };
const label = t => t.replace(/\s*\([^)]*\)\s*$/, "").trim();
// the first chapter of the work itself: "Chapter 12", also with a note on how ("Chapter 1 (Cover Only)", "(mentioned)",
// "(flashback)"); not another work's ("Chapter 1 (Quartet Knights)")
// Bleach writes "Volume 1, Chapter 1"
const chapter = s => { for (const p of s.split(";")) { const m = p.trim().replace(/^Volume \d+,\s*/, "").match(/^(?:Chapter|Lesson|Act) (\d+)\s*(?:\(([^)]*)\))?$/);   // Gintama counts in lessons, Kenshin in acts
  if (m && (!m[2] || /cover|mention|flashback|silhouette|cameo|picture|photo|voice/i.test(m[2]))) return m[1]; } return null; };
const out = [], skipped = [], gap = [];
for (const c of J.characters.filter(c => c.box && !c.item)) {
  // subpages of a character ("Luppi Antenor/Expanded Universe", "…/Anime Continuity") and list pages (Bleach)
  if (/\//.test(c.title) || /^(?:List of|Miscellaneous|Unnamed)\b/.test(c.title)) { skipped.push(`${c.title} (subpage or list)`); continue; }
  // group pages in a character box ("Males", "Male & Female", "Lumina: Female ; Verona: Male", Reborn's "Male (and) Female members")
  if (/&|\band\b|;|:|\b(?:Males|Females|members)\b/i.test(c.gender || "")) { skipped.push(`${c.title} (a group: gender "${c.gender}")`); continue; }
  const hit = c.kanji && byJa[norm(c.kanji.split(/[;(]/)[0])];
  if (hit?.size === 1) { const q = [...hit][0]; gap.push(`${q}|P6262|"${wiki}:${c.title.replace(/ /g, "_")}"`); continue; }
  if (hit) { skipped.push(`${c.title} (ja name on ${[...hit].join(", ")})`); continue; }
  const ch = chapter(c.manga || ""), ep = /\bEpisode \d+/.test(c.anime || ""), film = Object.entries(C.film || {}).find(([t]) => (c.anime || "").includes(t))?.[1]
    || C.movie?.[(c.anime || "").match(/^Movie (\d+)\b/)?.[1]];
  if (!ch && !ep && !film) { skipped.push(`${c.title} (manga "${c.manga}", anime "${c.anime}")`); continue; }
  const url = `https://${wiki}.fandom.com/wiki/${encodeURIComponent(c.title.replace(/ /g, "_"))}?oldid=${c.revid}`, R = `|S854|"${url}"|S813|+${today}T00:00:00Z/11`;
  // a title the wiki had to disambiguate ("Fana (elf)" beside Fana) carries its bracket into every description
  // (paren: the bracket in a language's words, where the wiki's own word would not do)
  // "(character)" only parts the character from the episode or film of the same name: no bracket in the description
  const par = c.title.match(/\(([^)]*)\)\s*$/)?.[1]?.replace(/^character$/i, "") || null, pl = l => C.paren?.[par]?.[l] || par,
    dsc = l => par ? (l === "ja" ? `${D.ja}（${pl(l)}）` : `${D[l]} (${pl(l)})`) : D[l];
  const L = ["CREATE", `LAST|Len|"${label(c.title)}"`, `LAST|Den|"${dsc("en")}"`];
  for (const a of new Set((c.english || "").replace(/\([^)]*\)/g, "").split(/[,;]/).map(x => x.trim()).filter(x => x && x !== label(c.title)))) L.push(`LAST|Aen|"${a}"`);
  // "竈門 炭治郎" => 竈門炭治郎 (Japanese names are written without the space between family and given name)
  if (c.kanji) L.push(`LAST|Lja|"${c.kanji.split(/[;(]/)[0].trim().replace(/(?<=[\p{sc=Han}\p{sc=Hiragana}])[\s　]+(?=[\p{sc=Han}\p{sc=Hiragana}\p{sc=Katakana}])|(?<=[\p{sc=Katakana}])[\s　]+(?=[\p{sc=Han}\p{sc=Hiragana}])/gu, "")}"`, `LAST|Dja|"${dsc("ja")}"`);
  for (const [l, t] of Object.entries(c.langs)) if (D[l]) L.push(`LAST|L${l}|"${label(t)}"`, `LAST|D${l}|"${dsc(l)}"`);
  // "Human (Initially, currently)" is human; "Human (Former)" no longer
  const s0 = (c.species || "").split(/[;,]/)[0]; const sp = /former/i.test(s0) ? null : C.species[s0.replace(/\([^)]*\)/g, "").replace(/\(.*$/, "").trim()];   // a bracket the split cut open: "Human (Fullbringer-Quincy hybrid"
  if (sp) L.push(`LAST|P31|${sp}${R}`);
  if (ch) L.push(`LAST|P31|Q87576284${R}`);
  if (ep || film) L.push(`LAST|P31|Q80447738${R}`);
  // "♂ Male", "Female♀", "male"; a bare "♂ ♀" is the Conan box's unfilled default
  const g = { male: "Q6581097", female: "Q6581072" }[(c.gender || "").replace(/[♂♀]/g, "").trim().toLowerCase()]; if (g) L.push(`LAST|P21|${g}${R}`);
  if (ch) L.push(`LAST|P1441|${C.manga}|S248|${C.manga}|S792|"${ch}"|S813|+${today}T00:00:00Z/11`);
  if (ep) L.push(`LAST|P1441|${C.anime}${R}`);
  if (film) L.push(`LAST|P1441|${film}${R}`);
  L.push(`LAST|P6262|"${wiki}:${c.title.replace(/ /g, "_")}"`);
  for (const [l, t] of Object.entries(c.langs)) L.push(`LAST|P6262|"${l}.${wiki}:${t.replace(/ /g, "_")}"`);
  out.push(...L);
}
const f = `../_data/QuickStatements/backlog/${today}_${wiki}-characters-create.txt`;
fs.writeFileSync(f, [`${W}: characters from the fan wiki's character pages, with their debut chapter`, ...out].join("\n") + "\n");
console.log(`${wiki}: ${out.filter(l => l === "CREATE").length} CREATE => ${f}`); if (skipped.length) console.log("left out:", skipped.join("; "));
if (gap.length) { const g = `../_data/QuickStatements/backlog/${today}_${wiki}-character-wiki-ids.txt`;
  fs.writeFileSync(g, [`Fan wiki article IDs (${wiki}.fandom.com) for characters found by their Japanese name`, ...gap].join("\n") + "\n"); console.log(`wiki IDs by ja name ${gap.length} => ${g}`); }
