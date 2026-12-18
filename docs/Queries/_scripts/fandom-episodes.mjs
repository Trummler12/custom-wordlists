// An anime's episodes from its fan wiki's episode boxes (Trummler, 2026-12-03: complete the family), on the model of the
// Pokémon episodes (Q7208759): P31 anime television series episode, P179 the series with P1545 the overall number, P4908 the
// season with P1545 the number in it, P577 the first Japanese airing (P291 Japan), P495 Japan, P364 Japanese, P8345 the
// franchise, P57 / P58 director and writer where the box links them to Wikipedia ({{w|Tetsurō Araki}}: the item by its enwiki
// article), P6262 the wiki page; labels en (the page title, its "(Episode)" bracket off) and ja (the box's kanji). Sourced to
// the episode's wiki page. Only episodes of a numbered season; existing items (by P6262, or by en label within the series) are
// skipped. PRE: the CREATE; POST: P155 / P156 by the box's previous / next, as ID:P6262 placeholders (resolve-id.mjs).
//   node fandom-episodes.mjs <key> <n (the PRE/POST index)>
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs"; import { seriesJa, jaEpisode } from "./episode-desc.mjs";
const CFG = {
  // seasons: Wikidata's season items by their number (P179 the series, P1545)
  aot: { name: "Attack on Titan", host: "attackontitan.fandom.com", prefix: "attackontitan", cat: "Category:Episodes", series: "Q22126305",
    f: { season: "Season", inSeason: "Number (in season)", overall: "Number (overall)", ja: "Kanji", air: "Air date (JA)", director: "Director", writer: "Writer", prev: "Previous episode", next: "Next episode" } },
  // pages "Episode 12" with {{Episode |title= …}}; the season only by category ("Category:Season 2"), the place in it by order
  ds: { name: "Demon Slayer: Kimetsu no Yaiba", host: "kimetsu-no-yaiba.fandom.com", prefix: "kimetsu-no-yaiba", cat: "Category:Episodes", series: "Q63350570",
    box: /\{\{Episode\s*\n/, title: /^Episode (\d+)$/, seasonCat: /^Category:Season (\d+)$/,
    f: { en: "title", ja: "kanji", air: "air_date", prev: "Previous", next: "Next" } },
  // one wiki, a category per series (the box's Series field is spelled five ways); DBZ's category also holds FUNimation's 54
  // edited episodes, so its "Uncut" one. Wikidata's seasons for them are partial (DBZ: FUNimation's 1, 4, 7 to 9) or none, so
  // no P4908. prev / next are plain titles, not links
  ...Object.fromEntries([["db", "Dragon Ball", "Category:Dragon Ball episodes", "Q239506"], ["dbz", "Dragon Ball Z", "Category:Uncut Dragon Ball Z episodes", "Q477916"],
    ["dbgt", "Dragon Ball GT", "Category:Dragon Ball GT episodes", "Q735669"], ["dbs", "Dragon Ball Super", "Category:Dragon Ball Super episodes", "Q19839121"]].map(([k, name, cat, q]) =>
    [k, { name, host: "dragonball.fandom.com", prefix: "dragonball", cat, series: q, box: /\{\{EpisodeInfobox/, noSeason: true, labelFromTitle: true,
      f: { en: "Name", ja: "Japanese title", overall: "Number", air: "Airdate", prev: "Previous", next: "Next" } }])),
  // one category for three series, told apart by the box's yes / no fields; no prev / next in the box, so the order by number.
  // Wikidata's Naruto seasons 1 to 9 have no episode ranges the box could map to: no P4908
  ...Object.fromEntries([["naruto", "Naruto", "Q25929253", { shippuden: "No", "boruto anime": "No" }], ["shippuden", "Naruto: Shippūden", "Q12500134", { shippuden: "Yes" }],
    ["boruto", "Boruto: Naruto Next Generations", "Q100774832", { "boruto anime": "Yes" }]].map(([k, name, q, where]) =>
    [k, { name, host: "naruto.fandom.com", prefix: "naruto", cat: "Category:Episodes", series: q, box: /\{\{Infobox\/Naruto\/Episode/, noSeason: true, where, chainByNumber: true, franchise: "Q642", titleIfEmpty: true,
      f: { en: "english", ja: "kanji", romaji: "romaji", overall: "episode", air: "japanese airdate" } }])),
  // pages "Episode 12" with {{Episode Box}}; the Japanese airing is not in the box but in the template it calls
  // ({{WhichAnimeDate}}: "|Episode 12=02/02/2000"). en: the official English titles in turn, the wiki's own translation last.
  // Wikidata's seasons 1 to 22 (by arc) have no episode ranges: no P4908
  op: { name: "One Piece", host: "onepiece.fandom.com", prefix: "onepiece", embed: "Template:Episode Box", series: "Q710324", box: /\{\{Episode Box/, title: /^Episode (\d+)$/,
    noSeason: true, chainByNumber: true, dateTable: "Template:WhichAnimeDate", known: { "Episode 1071": "Q134006546" },
    f: { en: ["English", "funiTitle", "crunchyTitle", "netflixTitle", "toeiTitle", "vizTitle", "Translation"], ja: "Kanji", romaji: "Romaji" } },
  // a category per series; {{episode |ep= |title= |japanese= |airdate=('''Ja:''') [[March 7]], [[1999]]<br>('''En:''') …}}: the
  // Japanese date comes first. prev / next are titles without the pages' brackets, so the order by number
  ...Object.fromEntries([["da", "Digimon Adventure", "Digimon Adventure episodes", "Q689114"], ["da02", "Digimon Adventure 02", "Digimon Adventure 02 episodes", "Q715731"],
    ["tamers", "Digimon Tamers", "Digimon Tamers episodes", "Q696346"], ["frontier", "Digimon Frontier", "Digimon Frontier episodes", "Q311940"],
    ["savers", "Digimon Data Squad", "Digimon Data Squad episodes", "Q666569"], ["xros", "Digimon Fusion", "Digimon Fusion episodes", "Q275676"],
    ["appmon", "Digimon Universe: App Monsters", "Digimon Universe App Monsters episodes", "Q24862800"], ["da2020", "Digimon Adventure:", "Digimon Adventure: episodes", "Q83133117"],
    ["ghost", "Digimon Ghost Game", "Digimon Ghost Game episodes", "Q107746042"], ["beatbreak", "Digimon Beatbreak", "Digimon Beatbreak episodes", "Q133443442"]].map(([k, name, cat, q]) =>
    [k, { name, host: "digimon.fandom.com", prefix: "digimon", cat: "Category:" + cat, series: q, box: /\{\{episode\s*\n/i, noSeason: true, chainByNumber: true, titleIfEmpty: true, franchise: "Q193884",
      f: { en: "title", ja: "japanese", romaji: "romaji", overall: "ep", air: "airdate" } }])),
  // the TV anime (2012–): pages "The Sun (Episode)" with {{Episode box}}; "episode = 18 (44)"; prev / next link to redirects
  // ("SC Episode 17"), so the order by number. The box's title drops articles ("Sun"): the page title
  // JoJo's Bizarre Encyclopedia (jojowiki.com, not Fandom: no Wikidata ID property, so no P6262 and no ID-resolved POST; the
  // chain follows by the series ordinals once the CREATE is in). Its numbers are clean where jojo.fandom.com's have gaps
  jojowiki: { name: "JoJo's Bizarre Adventure", host: "jojowiki.com", urlBase: "https://jojowiki.com/", noId: true, embed: "Template:Episode Infobox", series: "Q28930028",
    box: /\{\{Episode Infobox/i, epPair: true, epPlain: true,
    // the TV episodes only: no language subpages ("…/it"), recaps ("GW Episode 13.5"), OVA or drama pages
    // Steel Ball Run (season 6) held: Netflix first, then cinemas, no Japanese TV airing to date it by
    only: /^(?:(?:SC|DU|GW|SO) )?Episode \d+$/, chainByNumber: true, f: { season: "season", overall: "episode", ja: "ja_kanji", romaji: "ja_romaji", air: "airdate", en: "title" } },
  jojo: { name: "JoJo's Bizarre Adventure", host: "jojo.fandom.com", prefix: "jojo", embed: "Template:Episode box", series: "Q28930028", box: /\{\{Episode box/i,
    labelFromTitle: true, epPair: true, chainByNumber: true, f: { season: "season", overall: "episode", ja: "ja_kanji", romaji: "ja_romaji", air: "airdate" } },
  // {{Episode |number = 27 |orig title = 誘拐 |en title = Abduction |ja = April 17, 2007}}; one season, no season items; an empty
  // "en title": the page title, which is the English one; the 2016 Hulu drama's pages share the box, with no "ja" date; "Glare" (8) has {{EpisodeInfo}}
  deathnote: { name: "Death Note", host: "deathnote.fandom.com", prefix: "deathnote", cat: "Category:Episodes", series: "Q718624", box: /\{\{Episode(Info)?\s*[\n|]/, noSeason: true, chainByNumber: true,
    needAir: true, titleIfEmpty: true,
    f: { en: "en title", ja: "orig title", overall: "number", air: "ja" } },
  // pages "Episode 12 (2009 Anime)" beside the 2003 series' ones; "japan airdate = 2009 April 5"; no Japanese title in the box
  // the 2003 anime (Q711257) on the same wiki: "Episode 12 (2003 Anime)", kanji "太陽に挑む者<br>''Taiyō ni Idomu Mono''"
  fma2003: { name: "Fullmetal Alchemist", host: "fma.fandom.com", prefix: "fma", cat: "Category:Episodes", series: "Q711257", box: /\{\{Episode Infobox/, title: /^Episode (\d+) \(2003 Anime\)$/,
    noSeason: true, chainByNumber: true, f: { en: "title", ja: "kanji", air: "japan airdate" } },
  fmab: { name: "Fullmetal Alchemist: Brotherhood", host: "fma.fandom.com", prefix: "fma", cat: "Category:Episodes", series: "Q437808", box: /\{\{Episode Infobox/, title: /^Episode (\d+) \(2009 Anime\)$/,
    noSeason: true, chainByNumber: true, f: { en: "title", air: "japan airdate" } },
  // pages "Episode 12" with {{Character Template (Episode)}}, numbered through all three runs (2009, 2014, 2018); en the FUNimation
  // dub's title, else the wiki's
  // 100 Years Quest (Q124817637) on the same wiki: pages "FT100YQ Episode 12", {{Character Template (100YQEpisode)}}
  ft100yq: { name: "Fairy Tail: 100 Years Quest", host: "fairytail.fandom.com", prefix: "fairytail", cat: "Category:Episodes", series: "Q124817637", box: /\{\{Character Template \(100YQEpisode\)/, title: /^FT100YQ Episode (\d+)$/,
    noSeason: true, chainByNumber: true, f: { en: ["Funimation Title", "Episode Title"], ja: "Story Kanji Title", romaji: "Story Romaji Title", air: "Air Date" } },
  // pages "Episode 27" ({{Episode Box |ename= |jname= |airdate=}}; written "Episode_Box" too); the wiki's seasons 1–4 are the broadcast
  // years (1–49, 50–99, 100–150, 151–201), as Wikidata's season items; 368 and 369 are the 2021 web episodes, out. "Episode 1-2" by hand
  gintama: { name: "Gintama", host: "gintama.fandom.com", prefix: "gintama", cat: "Category:Episodes", series: "Q709716", box: /\{\{(?:Template:)?Episode[ _]Box/i, title: /^Episode (\d+)$/,
    maxOverall: 367, seasonStart: [1, 50, 100, 151, 202, 253, 266, 317], chainByNumber: true, f: { en: ["ename", "title"], ja: "jname", romaji: "rname", air: "airdate" } },
  // Dragon Ball Kai (Q704651, the 2009 run): pages under their titles, {{EpisodeInfobox |Series=DBKai |Number= |Japanese title={{ruby|…}}}};
  // the wiki numbers The Final Chapters on in the international count (98–167); Japan aired 97 (MADB C12023 too): up to 97
  dbkai: { name: "Dragon Ball Kai", host: "dragonball.fandom.com", prefix: "dragonball", cat: "Category:Dragon Ball Z Kai episodes", series: "Q704651", box: /\{\{EpisodeInfobox/,
    where: { Series: /^DBZ?Kai$/i, Number: /^\d+$/ }, maxOverall: 97, noSeason: true, chainByNumber: true, f: { overall: "Number", en: "Name", ja: "Japanese title", romaji: "Rōmaji title", air: "Airdate" } },
  // Sailor Moon (Q704353, 1992–1997, 200 episodes in five season items): pages under their titles, {{Episode Anime |ep number= (overall)
  // |season number= |kanji= |j airdate=}}; 82 episodes have items already (P6262 = the page title), the rest are made here
  // (episode 156's box swaps the two numbers: out, by hand)
  // Black Clover (Q70331950, 2017–2021): pages "Episode N" with {{Infobox/Episode |episode= |title= |kanji= |romaji= |airdate=}};
  // Wikidata's "season 1" (Q60746544) holds all 170 episodes, the in-season number is the overall one
  blackclover: { name: "Black Clover", host: "blackclover.fandom.com", prefix: "blackclover", embed: "Template:Infobox/Episode", series: "Q70331950", box: /\{\{Infobox\/Episode/, title: /^Episode (\d+)$/,
    maxOverall: 170, seasonStart: [1], chainByNumber: true, f: { en: "title", ja: "kanji", romaji: "romaji", air: "airdate" } },
  sailormoon: { name: "Sailor Moon", host: "sailormoon.fandom.com", prefix: "sailormoon", cat: "Category:Anime episodes", series: "Q704353", box: /\{\{Episode Anime/,
    labelFromTitle: true, fieldsAnywhere: true, only: /^(?!Don't Lose Sight of Your Dreams)/, needOverall: true, overallLead: /the (\d+)(?:st|nd|rd|th) episode overall/, maxOverall: 200, seasonStart: [1, 47, 90, 128, 167], chainByNumber: true, f: { season: "season number", overall: "ep number", ja: "kanji", romaji: "romaji", air: "j airdate", en: "title" } },
  fairytail: { name: "Fairy Tail", host: "fairytail.fandom.com", prefix: "fairytail", cat: "Category:Episodes", series: "Q16510277", box: /\{\{Character Template \(Episode\)/, title: /^Episode (\d+)$/,
    noSeason: true, chainByNumber: true, f: { en: ["Funimation Title", "Episode Title"], ja: "Story Kanji Title", romaji: "Story Romaji Title", air: "Air Date" } },
  // pages "Episode 12" ({{Episode infobox |title= |Season= |Piece= (in the season) |Nihongo= |Airdate=}}); Yashahime's are "Episode 12
  // (Hanyō no Yashahime)"; the wiki numbers The Final Act on (168 to 193), Wikidata has it as a series of its own: up to 167 here
  inuyasha: { name: "Inuyasha", host: "inuyasha.fandom.com", prefix: "inuyasha", cat: "Category:Episodes", series: "Q21587460", box: /\{\{Episode infobox/i, title: /^Episode (\d+)$/,
    // seasonStart: the first episode of each season (the boxes that have the field; 12 lack it)
    maxOverall: 167, seasonStart: [1, 28, 55, 83, 111, 139], chainByNumber: true, f: { season: "Season", inSeason: "Piece", en: "title", ja: "Nihongo", romaji: "Romaji", air: "Airdate" } },
  // Yashahime (Q97171756) on the same wiki: "Episode 12 (Hanyō no Yashahime)", Season / Piece empty; season 2 (Second Act) from 25
  yashahime: { name: "Yashahime: Princess Half-Demon", host: "inuyasha.fandom.com", prefix: "inuyasha", cat: "Category:Episodes", series: "Q97171756", box: /\{\{Episode[ _]infobox/i, title: /^Episode (\d+) \(Hanyō no Yashahime\)$/,
    seasonStart: [1, 25], seasonSrc: n => `|S4656|"https://en.wikipedia.org/wiki/List_of_Yashahime:_Princess_Half-Demon_episodes"`, chainByNumber: true,
    f: { en: "title", ja: ["Nihongo", "nihongo"], romaji: ["Romaji", "romaji"], air: ["Airdate", "airdate"] } },
  // The Final Act (Q3728811): the same wiki numbers it on from the 2000 anime (168 to 193); its own count starts at 1, no seasons
  inuyashafa: { name: "Inuyasha: The Final Act", host: "inuyasha.fandom.com", prefix: "inuyasha", cat: "Category:Episodes", series: "Q3728811", box: /\{\{Episode infobox/i, title: /^Episode (\d+)$/,
    minOverall: 168, noSeason: true, chainByNumber: true, f: { en: "title", ja: ["Nihongo", "nihongo"], romaji: ["Romaji", "romaji"], air: ["Airdate", "airdate"] } },
  // pages "Episode 12" ({{Episode Infobox |season number= |ep number= (overall) |ep title= |kanji= |jp air date=2020-12-05}})
  jjk: { name: "Jujutsu Kaisen", host: "jujutsu-kaisen.fandom.com", prefix: "jujutsu-kaisen", cat: "Category:Episodes", series: "Q98836216", box: /\{\{Episode Infobox/, title: /^Episode (\d+)$/,
    chainByNumber: true, f: { season: "season number", en: "ep title", ja: "kanji", romaji: "romaji", air: "jp air date" } },
  // (2026-12-07, step 3 of the franchise order) titled pages, no season field: the season from Wikidata's seasons (Reborn's have neither counts nor dates). Bleach's
  // category also holds the Thousand-Year Blood War series: the first series' 366 only
  bleach: { name: "Bleach", host: "bleach.fandom.com", prefix: "bleach", cat: "Category:Episodes", series: "Q5362638", box: /\{\{Template:Bleach Wiki:Episode Template/,
    noSeason: true, seasonsFromWikidata: true, labelFromTitle: true, chainByNumber: true, maxOverall: 366, f: { ja: "kanji", romaji: "romaji", overall: "episodenumber", air: "japair" } },
  reborn: { name: "Reborn!", host: "reborn.fandom.com", prefix: "reborn", cat: "Category:Episodes", series: "Q120411944", box: /\{\{Infobox episode/,
    // the seasons by the English Wikipedia's season pages (EpisodeNumber rows 1–203, no gaps); Wikidata's 9 seasons have no
    // ranges, so the place in the season comes with them, sourced to the season page
    seasonStart: [1, 34, 66, 74, 102, 141, 154, 178, 190], seasonSrc: n => `|S4656|"https://en.wikipedia.org/wiki/Reborn!_season_${n}"`,
    noSeason: true, labelFromTitle: true, chainByNumber: true, f: { ja: "kanji", romaji: "romaji", overall: "episode", air: "release date" } },
  yyh: { name: "YuYu Hakusho", host: "yuyuhakusho.fandom.com", prefix: "yuyuhakusho", cat: "Category:Episodes", series: "Q286950", box: /\{\{(Template:)?Episode Infobox/,
    noSeason: true, seasonsFromWikidata: true, maxOverall: 112, chainByNumber: true, f: { en: "Episode Title", ja: "Kanji", romaji: "Romaji", overall: "Episode", air: "Japanese Air Date" } },
  kuroko: { name: "Kuroko's Basketball", host: "kurokonobasuke.fandom.com", prefix: "kurokonobasuke", cat: "Category:Episodes", series: "Q120118751", box: /\{\{Template:Infobox episode/,
    noSeason: true, seasonsFromWikidata: true, labelFromTitle: true, chainByNumber: true, f: { en: "title", ja: "kanji", romaji: "romaji", overall: "number", air: "airdate" } },
  // (2026-12-08) pages "Episode 12" ({{Episode |season number=[[Season 2|2]] |ep number= (overall) |ep title= |kanji= |air date=June 4, 2012}});
  // Wikidata's six seasons (P179 the series, P1545)
  kingdom: { name: "Kingdom", host: "kingdom.fandom.com", prefix: "kingdom", cat: "Category:Episodes", series: "Q103970675", box: /\{\{Episode\s*\n/, title: /^Episode (\d+)$/,
    chainByNumber: true, f: { season: ["season number", "season"], en: ["ep title", "name"], ja: "kanji", romaji: ["romaji", "romanji"], air: ["air date", "airdate"] } },
  // (2026-12-08) Wikidata has 35 of the 94 (the first season and a half, by title): the rest; the box as Jujutsu Kaisen's,
  // the wiki's four seasons are Wikidata's (P527 of the series, 1 to 4)
  drstone: { name: "Dr. Stone", host: "dr-stone.fandom.com", prefix: "dr-stone", cat: "Category:Episodes", series: "Q61041618", box: /\{\{Episode Infobox/, title: /^Episode (\d+)$/,
    chainByNumber: true, f: { season: "season number", en: "ep title", ja: "kanji", romaji: "romaji", air: "jp air date" } },
  // (2026-12-08) Wikidata has the first season's 24: the second's ({{Episode_box |title= |kanji= |airdate=}}, no season field;
  // the page's lead: "the thirtieth overall episode … and the sixth episode of Season 2")
  vinland: { name: "Vinland Saga", host: "vinlandsaga.fandom.com", prefix: "vinlandsaga", cat: "Category:Episodes", series: "Q64063188", box: /\{\{Episode_box/, title: /^Episode (\d+)$/,
    seasonStart: [1, 25], chainByNumber: true, f: { en: "title", ja: "kanji", romaji: "romaji", air: "airdate" } },
  // (2026-12-08) the 1999 series: pages "Episode 10 (1999)" ({{Hunterpedia:Episode (1999) |Episode Title= |Story Kanji Title=
  // |Air Date=December 18<sup>th</sup>, 1999 |Episode=10}}); no seasons. Wikidata has 61 of the 62 (without P1545: filled here);
  // the wiki numbers the OVAs on (63 to 92), works of their own
  hxh1999: { name: "Hunter × Hunter (1999)", host: "hunterxhunter.fandom.com", prefix: "hunterxhunter", cat: "Category:Episodes", series: "Q21232458", box: /\{\{Hunterpedia:Episode \(1999\)/,
    title: /^Episode (\d+) \(1999\)$/, maxOverall: 62, noSeason: true, chainByNumber: true, f: { en: "Episode Title", ja: "Story Kanji Title", romaji: "Story Romaji Title", air: "Air Date" } },
  // pages "Episode 12" ({{Template:Infobox episode |name= |kanji= |airdate=October 16, 1993}}); Wikidata has no seasons for it
  slamdunk: { name: "Slam Dunk", host: "slamdunk.fandom.com", prefix: "slamdunk", cat: "Category:Episodes", series: "Q100910749", box: /\{\{(Template:Infobox episode|Episode\s*\n)/, title: /^Episode (\d+)$/,
    noSeason: true, chainByNumber: true, range: [1, 101], f: { en: ["name", "title"], ja: "kanji", romaji: "romaji", air: ["airdate", "air date"] } },
}[process.argv[2]];
const N = process.argv[3]; if (!CFG || !/^\d$/.test(N || "")) throw new Error("key and PRE/POST index?");
const EPC = "Q102364578", JAPAN = "Q17", JA = "Q5287";   // as the Pokémon episodes (Q7208759), 2026-12-03
const H = { "User-Agent": "wordlists-analysis/1.0 (research script)" }, sleep = ms => new Promise(r => setTimeout(r, ms));
const api = async q => { for (let a = 0; ; a++) { try { return await (await fetch(`https://${CFG.host}/api.php?format=json&${q}`, { headers: H, signal: AbortSignal.timeout(60000) })).json(); } catch (e) { if (a >= 4) throw e; await sleep(4000 * (a + 1)); } } };
const titles = []; let cont = "";
do { const j = await api(CFG.embed ? `action=query&list=embeddedin&eititle=${encodeURIComponent(CFG.embed)}&eilimit=500&einamespace=0${cont}` : `action=query&list=categorymembers&cmtitle=${encodeURIComponent(CFG.cat)}&cmlimit=500&cmnamespace=0${cont}`);
  titles.push(...(j.query.embeddedin || j.query.categorymembers).map(m => m.title)); cont = j.continue ? "&" + new URLSearchParams(j.continue).toString() : ""; } while (cont);
// pages the category misses (Slam Dunk's 1 to 15): "Episode n" over a range; a page that does not exist has no box
if (CFG.range) for (let i = CFG.range[0]; i <= CFG.range[1]; i++) if (!titles.includes(`Episode ${i}`)) titles.push(`Episode ${i}`);
const P = {}, CAT = {};
for (let k = 0; k < titles.length; k += 20) { let cc = "";
  do { const j = await api(`action=query&prop=revisions|categories&cllimit=max&rvprop=content&rvslots=main&titles=${encodeURIComponent(titles.slice(k, k + 20).join("|"))}${cc}`);
    for (const p of Object.values(j.query.pages)) { if (p.revisions) P[p.title] = p.revisions[0].slots.main["*"] || ""; (CAT[p.title] ||= []).push(...(p.categories || []).map(c => c.title)); }
    // big pages: the API sends part of the texts and rvcontinue for the rest (Naruto: 31 episodes lost without it)
    cc = j.continue ? "&" + new URLSearchParams(j.continue).toString() : ""; } while (cc);
  await sleep(400); }
// k: a name, or names of two box versions on one wiki (Kingdom: "season number" / "season"), the first one with a value
const field = (w, k) => { if (Array.isArray(k)) return k.map(x => field(w, x)).find(Boolean) || ""; if (!k) return ""; const m = w.match(new RegExp(`^\\s*\\|\\s*${k.replace(/[()]/g, "\\$&")}\\s*=(.*)$`, "m"))
  // fieldsAnywhere: a box line broken inside a value ("…S⏎aigo|ep number = 13", Sailor Moon): the field after a "|" mid-line
  || (CFG.fieldsAnywhere ? w.match(new RegExp(`\\|\\s*${k.replace(/[()]/g, "\\$&")}\\s*=([^|\\n]*)`)) : null); return m ? m[1].replace(CFG.fieldsAnywhere ? /\s*\|\s*[^|=[\]{}]+=.*$/ : /\s+\|\s*[^|=[\]{}]+=.*$/, "").replace(/\}\}\s*$/, s => m[1].split("{{").length < m[1].split("}}").length ? "" : s).trim() : ""; };   // two fields on one line: "… |Rōmaji title = …"; the box closed on the field's line ("Spider Hunting}}")
const link = s => (s.match(/\[\[([^\]|#]+)/) || [])[1]?.trim() || (s && !/[[{<]/.test(s) ? s.trim() : null);
const MON = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const date = s0 => { const s = (s0 || "").replace(/(\d)(st|nd|rd|th)\b/g, "$1")   // "December 18th, 1999" (Hunter × Hunter)
  // "Feb 13, 2017", "Feburary 6, 2017" (Gintama): a month by its first three letters
  .replace(/\b([A-Z][a-z]{2})[a-z]*\.?(?= \d)/g, (w, p) => MON.find(m => m.startsWith(p)) || w)
  const y = (s || "").match(/(\d{4})[/-](\d{2})[/-](\d{2})/); if (y) return `${y[1]}-${y[2]}-${y[3]}`;   // 2002/10/03
  const m =(s || "").match(/([A-Z][a-z]+) (\d{1,2}), (\d{4})/); const mo = m && MON.indexOf(m[1]) + 1; if (mo) return `${m[3]}-${String(mo).padStart(2, "0")}-${m[2].padStart(2, "0")}`;
  const r = (s || "").match(/^\s*(\d{4}) ([A-Z][a-z]+) (\d{1,2})\b/); const ro = r && MON.indexOf(r[2]) + 1;   // "2009 April 5" (FMA)
  if (ro) return `${r[1]}-${String(ro).padStart(2, "0")}-${r[3].padStart(2, "0")}`;
  const d = (s || "").match(/^\s*(\d{1,2}) ([A-Z][a-z]+),? (\d{4})/); const dm = d && MON.indexOf(d[2]) + 1;   // "11 June 2001" (Inuyasha)
  return dm ? `${d[3]}-${String(dm).padStart(2, "0")}-${d[1].padStart(2, "0")}` : null; };
const people = s => [...(s || "").matchAll(/\{\{w\|([^}|]+)/g)].map(m => m[1].trim());
const DT = {}; if (CFG.dateTable) { const w = Object.values((await api(`action=query&prop=revisions&rvprop=content&rvslots=main&titles=${encodeURIComponent(CFG.dateTable)}`)).query.pages)[0].revisions[0].slots.main["*"];
  for (const m of w.matchAll(/^\|([^=\n]+)=(\d\d)\/(\d\d)\/(\d{4})\s*$/gm)) DT[m[1].trim()] = `${m[4]}-${m[2]}-${m[3]}`; }
const TODAY = new Date().toLocaleDateString("sv-SE");
const clean = s => s.replace(/<br\s*\/?>/gi, " ").replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/'''?/g, "").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()
  .replace(/^["“](.*)["”]$/, "$1");   // ""Everything is to Protect My Friends! …"": the quotes off
// "… (sub); … (dub)", "… (TV)<br>… (DVD)": versions side by side; the broadcast one (dub, TV, else the first), its tag off.
// An untagged <br> is a line break inside one title
const TAG = /\s*\((subs?|dub|TV|DVD|Home Video|Simulcast)\)\s*$/i;
const version = s => { const parts = s.split(/<br\s*\/?>|;\s*/i).map(x => x.trim()).filter(Boolean); if (!parts.some(x => TAG.test(x))) return s;
  return (parts.find(x => /\((dub)\)\s*$/i.test(x)) || parts.find(x => /\((TV)\)\s*$/i.test(x)) || parts[0]).replace(TAG, ""); };
const enOf = (w, k) => Array.isArray(k) ? k.map(x => clean(version(field(w, x)))).find(Boolean) || "" : clean(version(field(w, k)));
const eps = [];
for (const [t, w] of Object.entries(P)) { if (!(CFG.box || /\{\{Infobox episode/i).test(w)) continue; const f = CFG.f;
  const season = CFG.noSeason ? 0 : CFG.seasonCat ? +((CAT[t] || []).map(c => c.match(CFG.seasonCat)?.[1]).find(Boolean) || 0) : +(clean(field(w, f.season)).match(/\d+/) || [])[0]   // "2", "[[Season 2|2]]", "Season 2"
    || (CFG.seasonStart && CFG.title ? CFG.seasonStart.findLastIndex(n => n <= +t.match(CFG.title)?.[1]) + 1 : 0);   // a box without the field
  if ((!season && !CFG.noSeason) || (CFG.title && !CFG.title.test(t)) || (CFG.only && !CFG.only.test(t))) continue;
  if (CFG.where && Object.entries(CFG.where).some(([k, v]) => v instanceof RegExp ? !v.test(field(w, k)) : (field(w, k) || "No") !== v)) continue;   // the older pages lack "boruto anime"
  if (!date(clean(field(w, f.air))) && !(CFG.title || +field(w, f.overall || "-") || (CFG.epPair && /\d+\s*\(\d+\)/.test(field(w, f.overall || "-"))))) continue;   // neither date nor number
  if (CFG.needAir && !date(clean(field(w, f.air)))) continue;
  if (f.overall && /^\d+\.\d+$/.test(field(w, f.overall))) continue;   // 16.5: FUNimation's English-only recap "A Grand Problem", no Japanese episode
  // labelFromTitle: the box's name field has typos and gaps ("A Devasting Wish", empty), the page title not; its bracket off
  const jp = CFG.dateTable ? DT[t] || null : date(clean(field(w, f.air)));
  if (jp && jp > TODAY) continue;   // not aired yet
  eps.push({ page: t, en: CFG.labelFromTitle ? t.replace(/\s*\([^)]*\)$/, "") : f.en && (enOf(w, f.en) || !CFG.titleIfEmpty) ? enOf(w, f.en) : CFG.titleIfEmpty ? t.replace(/\s*\([^)]*\)$/, "") : t.replace(/\s*\(Episode\)$/, ""),
    ja: clean(field(w, f.ja).split(/<br\s*\/?>/i)[0]).replace(/\{\{Ruby\|([^|}]*)\|[^}]*\}\}/gi, "$1").replace(/<[^>]+>/g, "").trim(), season,
    // epPair: "18 (44)", the place in the season and the overall number in one field; epPlain: a lone number is both (jojowiki's season 1)
    ...(CFG.epPair ? (([, a, b]) => ({ inSeason: +a || null, overall: +b || null }))(field(w, f.overall).match(/(\d+)\s*\((\d+)\)/) || (CFG.epPlain && /^\s*\d+\s*$/.test(field(w, f.overall)) ? [, field(w, f.overall), field(w, f.overall)] : [])) :
    { inSeason: f.inSeason ? +field(w, f.inSeason) || null : null, overall: CFG.title ? +t.match(CFG.title)[1] : +field(w, f.overall) || (CFG.overallLead ? +(field(w, f.overall).match(/^(\d+)(?:st|nd|rd|th)?\s*(?:\}\}|$)/) || [])[1] || +(w.match(CFG.overallLead) || [])[1] || null : null) }),
    romaji: field(w, f.romaji), jp, director: f.director ? people(field(w, f.director)) : [], writer: f.writer ? people(field(w, f.writer)) : [],
    prev: link(field(w, f.prev)), next: link(field(w, f.next)) }); }
// copy errors in a wiki's boxes (Kingdom 2026-12-14: three episodes "In an Instant", one in season 1 past its end): a title two
// episodes share, a season number out of step with its neighbours
{ const by = [...eps].sort((x, y) => (x.overall || 0) - (y.overall || 0)), seen = new Map();
  for (const [i, e] of by.entries()) { if (e.en && seen.has(e.en)) console.error(`warning: "${e.en}" on ${seen.get(e.en)} and ${e.overall}`); else if (e.en) seen.set(e.en, e.overall);
    const p = by[i - 1], q = by[i + 1]; if (e.season && p?.season && q?.season && p.season === q.season && e.season !== p.season) console.error(`warning: ${e.overall} in season ${e.season} between two of season ${p.season}`); } }
// needOverall: pages without any overall number are specials (Sailor Moon), not episodes of the run
if (CFG.needOverall) eps.splice(0, eps.length, ...eps.filter(e => e.overall));
if (CFG.maxOverall) eps.splice(0, eps.length, ...eps.filter(e => !e.overall || e.overall <= CFG.maxOverall));
// minOverall: a sequel the wiki counts on from the first series; renumbered from 1
if (CFG.minOverall) eps.splice(0, eps.length, ...eps.filter(e => e.overall >= CFG.minOverall).map(e => ({ ...e, overall: e.overall - CFG.minOverall + 1 })));
// seasonsFromWikidata: a box without a season, but Wikidata's seasons say where they run: by their episode counts (P1113, all
// of them, summing to the episodes: Bleach 20 + 21 + … = 366), else by their dates (P580 / P582, all of them: Kuroko)
if (CFG.seasonsFromWikidata) { const S = (await sparql(`SELECT ?n ?c ?st ?en WHERE { ?s wdt:P31 wd:Q100269041 ; p:P179 [ ps:P179 wd:${CFG.series} ; pq:P1545 ?n ] .
    OPTIONAL { ?s wdt:P1113 ?c } OPTIONAL { ?s wdt:P580 ?st } OPTIONAL { ?s wdt:P582 ?en } }`, { fresh: true })).map(b => ({ n: +b.n, c: +b.c || 0, st: b.st?.slice(0, 10), en: b.en?.slice(0, 10) })).sort((a, b) => a.n - b.n);
  const max = Math.max(...eps.map(e => e.overall || 0));
  if (S.length && S.every(s => s.c) && S.reduce((a, s) => a + s.c, 0) === max) { let k = 1; CFG.seasonStart = S.map(s => { const f = k; k += s.c; return f; });
    for (const e of eps) if (e.overall) e.season = CFG.seasonStart.findLastIndex(n => n <= e.overall) + 1; }
  else if (S.length && S.every(s => s.st && s.en)) for (const e of eps) e.season = S.find(s => e.jp && s.st <= e.jp && e.jp <= s.en)?.n || 0;
  else console.log("seasonsFromWikidata: neither counts summing to", max, "nor dates on every season"); }
if (CFG.seasonStart) for (const e of eps) if (e.overall) { if (!e.season) e.season = CFG.seasonStart.findLastIndex(n => n <= e.overall) + 1;
  if (!e.inSeason) e.inSeason = e.overall - CFG.seasonStart[e.season - 1] + 1; }
if (CFG.chainByNumber) { const byN = Object.fromEntries(eps.filter(e => e.overall).map(e => [e.overall, e.page]));
  for (const e of eps) if (e.overall) { e.prev = byN[e.overall - 1] || null; e.next = byN[e.overall + 1] || null; } }
// no place in the season in the box: by the overall order
if (!CFG.f.inSeason && !CFG.epPair && !CFG.seasonStart) { const bySeason = {}; for (const e of eps) (bySeason[e.season] ||= []).push(e);
  for (const l of Object.values(bySeason)) l.sort((a, b) => a.overall - b.overall).forEach((e, i) => e.inSeason = i + 1); }
// seasons only: the series' P179 + P1545 is on its episodes too
const SJ = (await seriesJa([CFG.series]))[CFG.series];
const seasonQ = Object.fromEntries((await sparql(`SELECT ?s ?n WHERE { ?s wdt:P31 wd:Q100269041 ; p:P179 [ ps:P179 wd:${CFG.series} ; pq:P1545 ?n ] }`, { fresh: true })).map(b => [+b.n, b.s.split("/").pop()]));
const fr = CFG.franchise || (await sparql(`SELECT ?f WHERE { wd:${CFG.series} wdt:P8345 ?f }`, { fresh: true }))[0]?.f?.split("/").pop();
// existing episodes: by the wiki ID, the en label, the number in the series, or the first airing; what they lack is added
const ex = [];
for (const b of await sparql(`SELECT ?i ?l ?n ?d ?v WHERE { ?i wdt:P179 wd:${CFG.series} . ?i wdt:P31/wdt:P279* wd:Q1983062 . OPTIONAL { ?i rdfs:label ?l FILTER(LANG(?l) = "en") } OPTIONAL { ?i p:P179 [ ps:P179 wd:${CFG.series} ; pq:P1545 ?n ] } OPTIONAL { ?i wdt:P577 ?d } OPTIONAL { ?i wdt:P6262 ?v FILTER(STRSTARTS(?v, "${CFG.prefix}:")) } }`, { fresh: true }))
  ex.push({ q: b.i.split("/").pop(), l: b.l, n: b.n && +b.n, d: b.d?.slice(0, 10), v: b.v });
const nrm = s => (s || "").toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g, "");   // "Shutsugeki, Kakashi han" = "Shutsugeki! Kakashi Han"
// by date only where one episode aired that day (One Piece 6 to 8: all on 1999-12-29)
const dayCount = {}; for (const e of eps) if (e.jp) dayCount[e.jp] = (dayCount[e.jp] || 0) + 1;
const match = e => { if (CFG.known?.[e.page]) { const q = CFG.known[e.page]; return ex.filter(x => x.q === q).length ? ex.filter(x => x.q === q) : [{ q }]; }   // items with no label, number or date to match by
  const hit = [...new Set(ex.filter(x => x.v === id(e.page) || x.l === e.en || (e.romaji && nrm(x.l) === nrm(e.romaji)) || (e.overall && x.n === e.overall) || (e.jp && dayCount[e.jp] === 1 && x.d === e.jp)).map(x => x.q))];
  return hit.length === 1 ? ex.filter(x => x.q === hit[0]) : hit.length ? "several" : null; };
// directors and writers by their enwiki article
const names = [...new Set(eps.flatMap(e => [...e.director, ...e.writer]))], person = {};
for (let k = 0; k < names.length; k += 50) for (const b of await sparql(`SELECT ?t ?i WHERE { VALUES ?t { ${names.slice(k, k + 50).map(n => JSON.stringify(n) + "@en").join(" ")} } ?a schema:about ?i ; schema:isPartOf <https://en.wikipedia.org/> ; schema:name ?t }`, { fresh: true })) person[b.t] = b.i.split("/").pop();
const T = new Date().toLocaleDateString("sv-SE"), id = p => `${CFG.prefix}:${p.replace(/ /g, "_")}`;
const url = p => `"${CFG.urlBase ?? `https://${CFG.host}/wiki/`}${encodeURI(p.replace(/ /g, "_"))}"`, ref = p => `|S854|${url(p)}|S813|+${T}T00:00:00Z/11`;
const C = [`${CFG.name}: the anime's episodes, from the episode boxes of the franchise's fan wiki`], L = [`${CFG.name}: the anime's episodes in order`];
let made = 0, skipped = [], gaps = 0; const G = [];
for (const e of eps.sort((a, b) => (a.overall || 0) - (b.overall || 0))) { const r = ref(e.page), m = match(e);
  if (!CFG.noId && e.prev && P[e.prev] !== undefined) L.push(`ID:P6262:${id(e.page)}|P155|ID:P6262:${id(e.prev)}${r}`);
  if (!CFG.noId && e.next && P[e.next] !== undefined) L.push(`ID:P6262:${id(e.page)}|P156|ID:P6262:${id(e.next)}${r}`);
  if (m === "several") { skipped.push(e.en + " (several items)"); continue; }
  if (m) { const q = m[0].q; skipped.push(e.en); const g0 = G.length;
    if (!CFG.noId && !m.some(x => x.v)) G.push(`${q}|P6262|"${id(e.page)}"`);
    if (e.overall && !m.some(x => x.n)) G.push(`${q}|P179|${CFG.series}|P1545|"${e.overall}"${r}`);
    if (e.jp && !m.some(x => x.d)) G.push(`${q}|P577|+${e.jp}T00:00:00Z/11|P291|${JAPAN}${r}`);
    if (G.length > g0) gaps++; continue; }
  made++;
  // a title two episodes share ("Preliminary Peril"): label + description must differ, so the number goes into the description
  const twin = eps.filter(x => x.en === e.en).length > 1 && e.overall;
  // descriptions in more languages (patterned, they need no source; Trummler, 2026-12-08: a CREATE carries what it can)
  const nn = twin ? e.overall + " " : "";
  C.push("CREATE", `LAST|Len|"${e.en}"`, `LAST|Den|"episode ${nn}of the ${CFG.name} anime"`, `LAST|Dde|"Folge ${nn}von ${CFG.name}"`,
    `LAST|Dfr|"épisode ${nn}de la série d'animation ${CFG.name}"`, `LAST|Des|"episodio ${nn}de la serie de anime ${CFG.name}"`, `LAST|Dit|"episodio ${nn}della serie anime ${CFG.name}"`,
    `LAST|Dpt|"episódio ${nn}da série de anime ${CFG.name}"`, `LAST|Dnl|"aflevering ${nn}van de animeserie ${CFG.name}"`);
  if (e.ja) C.push(`LAST|Lja|"${e.ja}"`, `LAST|Dja|"${jaEpisode(SJ, e.overall)}"`);
  C.push(`LAST|P31|${EPC}${r}`, `LAST|P179|${CFG.series}` + (e.overall ? `|P1545|"${e.overall}"` : "") + r);
  if (seasonQ[e.season]) C.push(`LAST|P4908|${seasonQ[e.season]}` + (e.inSeason ? `|P1545|"${e.inSeason}"` : "") + (CFG.seasonSrc ? CFG.seasonSrc(e.season) : r));
  if (e.jp) C.push(`LAST|P577|+${e.jp}T00:00:00Z/11|P291|${JAPAN}${r}`);
  C.push(`LAST|P495|${JAPAN}`, `LAST|P364|${JA}`, ...(fr ? [`LAST|P8345|${fr}`] : []));
  for (const d of e.director) if (person[d]) C.push(`LAST|P57|${person[d]}${r}`);
  for (const w of e.writer) if (person[w]) C.push(`LAST|P58|${person[w]}${r}`);
  if (!CFG.noId) C.push(`LAST|P6262|"${id(e.page)}"`); }
C.splice(1, 0, ...G);
// one file however long (Trummler, 2026-12-08: CREATE batches never run side by side; split only by theme)
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_${process.argv[2]}-episodes-create_PRE${N}.txt`, import.meta.url), C.join("\n") + "\n");
fs.writeFileSync(new URL(`../_data/QuickStatements/backlog/${T}_POST${N}_${process.argv[2]}-episodes-order.txt`, import.meta.url), L.join("\n") + "\n");
console.log("pages", titles.length, "| episodes of a season", eps.length, "| CREATE", made, "| existing", skipped.length, "(gaps filled on", gaps + ")", skipped.filter(x => /several/.test(x)).join("; "), "| seasons", Object.keys(seasonQ).join(","), "| franchise", fr, "| people", Object.keys(person).length, "of", names.length);
