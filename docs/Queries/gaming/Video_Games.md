# Wikidata Query Analysis: Video Games

What Wikidata offers for the Video Games topics, and how far it can serve as their source.

## Legend

✅ Wikidata **already in use** as Source  
☑️ Wikidata **approved** as Source  
🔵 Good Wikidata Coverage expected (**not checked yet**)  
➕ Wikidata only has **minor Gaps**  
✖️ Wikidata has **LOTS of Gaps**  
❌ Wikidata **not viable** at all  
❓ Viability not yet clear

## Navigation

[Gaming](../README.md#gaming)
- ✖️[Characters](#characters)

To be replaced by a "General Gaming" category whose child topics ("Franchises", "Characters", "Genres" and other casual or meta topics) belong to no single franchise.

## ✖Characters

**Associated List:** -  
**Definition:** -  
**Check (2026-10-29):** the class *video game character* (Q1569167) holds 9,788 items, but it marks anyone who ever appeared in a game: Mickey Mouse (179 sitelinks), Darth Vader and the Joker top it, as with *comics character* in Other Comics. All 30 of our characters are in it (Sonic as *Sonic the Hedgehog*; Pikachu only through a stray item, the real one is a Pokémon species). Four narrower bases, against our 30 and against Mickey, Vader, the Joker, Naruto, Wolverine and Tux:
- *franchise or universe is a video game series* (P8345 / P1080): 220 items, 27 of ours missing; the link is rarely set.
- *present in a video game* (P1441): 7,984 items, keeps Mickey and Vader; no filter at all.
- *no other character class* (not also animated, film, comics, literary, anime or TV character): 7,805, drops the non-game icons but also Mario, Luigi, Sonic, Kirby, Master Chief, Lara Croft (games that became films and cartoons).
- *first appearance (P4584) is a video game*: 2,637, exact where set: Mario, Luigi, Lara Croft, Bowser in, every probe out. But 258 of the 398 members with 10 or more sitelinks have no first appearance; 17 of ours fall out that way (Sonic, Kirby, Master Chief, Samus, Cloud, …).
- (*earliest dated work among P1441 is a game* fails the same way the other direction: Naruto, Deadpool and the Riddler come in because their manga and comics are not linked.)

So the base is *first appearance is a video game*, and the gap is P4584. Deep Research asks for the missing first appearances. Part 1 (`_data/Prompts/done/First_Appearances_Video_Game_Characters_1.md`) took the 29 with the most sitelinks as they came: all answered, 9 of them game debuts, 8 with a page naming the game, so batch `2026-10-30_first-appearances-1.txt` (P4584 for Sonic, Peach, Donkey Kong, Kirby, Gordon Freeman, Wario, Niko Bellic, Carl Johnson; imported and verified 2026-10-30). The other 20 came from comics, manga, books and TV; they need no first appearance, since without one the rule leaves them out anyway. Parts 2 to 4 (`_data/Prompts/done/First_Appearances_Video_Game_Characters_2.md` to `_4.md`, 35, 21 and 21) held only characters likely to come from a game, down to 15 sitelinks, and asked for the platform as well: all 77 rows answered, 72 pages checked and naming the work (Bulbapedia and warcraft.wiki.gg refuse scripted requests), so batch `2026-10-30_first-appearances-2.txt` (68 lines; left out: Alcina Dimitrescu, Rain and Tracer, whose first work's item is dated a year off, and Captain Price, whose cited page is on another Captain Price; imported and verified 2026-10-30).
Optional parts 5 to 7 (`_data/Prompts/done/First_Appearances_Video_Game_Characters_5.md` to `_7.md`, 10 to 14 sitelinks and the ones left open, 87 rows): batch `2026-11-03_first-appearances-3-part-1.txt` to `-3.txt` (64 lines, imported and verified 2026-11-03), with a stricter check: the page ties the work to the debut. By that check 10 of the 68 lines of parts 2 to 4 are weak references (Scorpion, Chun-Li, Fox McCloud …), though the facts stand.
Part 8 (`_data/Prompts/done/First_Appearances_Video_Game_Characters_8.md`, 39 characters with 8 or 9 sitelinks, run twice): batch `2026-11-11_first-appearances-4.txt` (11 lines, the pages that state the debut).
Part 9 (`_data/Prompts/done/First_Appearances_Video_Game_Characters_9.md`, 37 characters with 8 sitelinks): batch `2026-11-29_first-appearances-5.txt` (20 lines). Left out: Tracer (the debut is the 2014 cinematic trailer, not a game), Venom Snake and Mr. Game & Watch (the pages disagree), and the 14 with no page found (Tom Nook, K.K. Slider, Thrall, Zeratul, Edward Kenway, Motaro, Quiet, Dixie Kong, Navi, Wolf O'Donnell, Ivy, Ghost, Elena Fisher, Rayne).
Part 10 (`_data/Prompts/First_Appearances_Video_Game_Characters_10.md`, 2026-11-29): the 48 characters with 7 sitelinks still without P4584, sent with their Wikidata description as the hint. Genshin Impact's characters get theirs from the official HoYoWiki instead (`2026-11-29_genshin-first-appearance.txt`, 117 lines: the game itself, each character's HoYoWiki page as source; `gaming/Genshin_Impact.md`).
Part 10 (2026-11-29): 16 debuts with a page that states them (`2026-11-29_first-appearances-10.txt`: Arno Dorian, Aurra Sing, Cranky Kong, Joker, KOS-MOS, Kira, Lee Everett, Layton, Reiko Nagase, Rikku, Terra, William Afton, Xenia Onatopp, Zidane, James, Kari Kamiya). Seven rows rested on Neo Encyclopedia, a Fandom copy of Wikipedia, and were dropped; Gemini's visible thinking showed a budget of about 40 search/open units for 48 characters. The 32 left went out again as two prompts of 16 (`First_Appearances_Video_Game_Characters_11a.md`, `_11b.md`).
Parts 11a and 11b (2026-11-30): 11 rows usable, each checked on the page itself (Larry Laffer's rested on Codex Gamicus without a debut line, Max Caulfield's on a tag index, SHODAN's on a list of games, Asta's and Jason Duval's on pages that name an earlier one-shot or trailer: out), and 6 more found by reading the fan wikis directly where Gemini found none (B.B. Hood, Chloe Frazer, Franziska von Karma, and three One Piece characters); the One Piece debut chapters read from the One Piece Wiki's infobox (on the big characters it sits in the page's *Tabs Top* template, not on the page). Batch `2026-11-30_first-appearances-11.txt` (17 lines): Arbiter => *Halo 2* (Halopedia marks *Halo: First Strike* as a mention only), B.B. Hood => *Vampire Savior*, Blackbeard / Big Mom / Eustass Kid / Kaido => the manga, chapters 223, 651, 498, 795 (sourced to the chapter and its pages, as the One Piece places), Chloe Frazer => *Uncharted 2*, Franziska von Karma => *Justice for All* (the page names its case *Reunion, and Turnabout*), Jaina Proudmoore => *Warcraft III: Reign of Chaos* (Blizzard's own news page), Lillie => *Sun and Moon*, Moloch => *Deadly Alliance*, Psycho Mantis => *Metal Gear Solid*, Red => *Pokémon Red and Green* (1996, not the 1998 *Red and Blue*), Sophitia => *Soul Edge*, Sora Takenouchi and Takeru Takaishi => the 1999 short film *Digimon Adventure* (a day before the series), William Birkin => *Resident Evil 2* (1998). Epona already had hers (the Zelda batch). Left for part 12 (`First_Appearances_Video_Game_Characters_12.md`, each with the likely work to check): April Ryan, Asta (the 2014 one-shot may come first), Barney Calhoun, Dandelion, Dog, Gold Ship, Jason Duval (the 2023 trailer may come first), Larry Laffer, Max Caulfield, Sakura Matō, SHODAN, Trish, Tyrande Whisperwind, Ventus: their wikis list the work among the appearances but no page says "first".
Part 12 (2026-11-30): giving the likely work turned the search into a check and found 7 pages; 5 hold up on the page itself, `2026-11-30_first-appearances-12.txt`: April Ryan => *The Longest Journey* (Gamepressure: "Debuted: 1999"), Barney Calhoun => *Half-Life* (1998, not *Blue Shift*: the Valve wiki's `first_appearance`), Dog => *Half-Life 2* (`{{1st}}`), Max Caulfield => *Life Is Strange* (the Heroes Wiki's `first = "Chrysalis"`, its first episode), Tyrande Whisperwind => *Warcraft III: Reign of Chaos* (Engadget: "When Tyrande was introduced in Warcraft III"). Out: Larry Laffer (the Sierra wiki answers 511 to scripts, so the page can't be checked), Asta (only TV Tropes, and the 2014 one-shot unanswered). Still open, no page found in three rounds: Asta, Dandelion, Gold Ship, Jason Duval, Larry Laffer, Sakura Matō, SHODAN, Trish, Ventus.
The next tier (2026-12-01): 66 game characters with 6 sitelinks and no P4584. 14 have a fan wiki whose first-appearance field (`first appearance`, `firstgame`, `first`, `debut`) names the game. These go in `2026-12-01_first-appearances-13.txt`: Adon => *Street Fighter* (1987), Cody and Guy => *Final Fight*, Mother Brain => *Metroid*, Peppy Hare and Slippy Toad => *Star Fox* (1993), Sherry Birkin => *Resident Evil 2*, Soma Cruz => *Aria of Sorrow*, Tiny Tiger => *Crash Bandicoot 2*, Urien => *Street Fighter III: 2nd Impact*, Rose and Gouken => *Street Fighter Alpha*, Lucas => *Mother 3*, Mia Fey => *Phoenix Wright: Ace Attorney* (its case *The First Turnabout*). 14 come from comics, film, novels, anime or the web and stay out: Cletus Kasady, Marrow, Copperhead, Shiera Sanders Hall, Gwen Stacy (the film's), Tatiana Romanova, Gogeta, Haruna Sairenji, Leafa, Sinon, Barriss Offee, Jessie, SCP-173, and the generic *Sim*. The other 38 went out as optional prompts of 12 to 13, each with the likely work to check (`First_Appearances_Video_Game_Characters_14a.md` to `_14c.md`).
Parts 14a to 14c (2026-12-01): 16 rows hold up on the page itself, and 9 more come from reading the fan wikis directly where Gemini found none. Part 14b's run had almost no browsing budget left ("no pages … available to check" for 7 of 13). Batch `2026-12-01_first-appearances-14.txt` (25 lines):
- Angeal => *Crisis Core*
- Armor King => *Tekken*
- Cal Kestis => *Fallen Order*
- Charlie Nash => *Street Fighter Alpha* (only named in *II*)
- Darth Sion => *KOTOR II*
- Fujin => *Mythologies: Sub-Zero* (unnamed boss, before *MK4*)
- Genesis => *Dirge of Cerberus* (secret ending)
- Hakan => *Super Street Fighter IV*
- Haytham Kenway => *Assassin's Creed III*
- Heather Mason => *Silent Hill* (the infant)
- Khameleon => *MK Trilogy*
- Pigma Dengar => *Star Fox 64*
- Poison => *Final Fight*
- Proto Man => *Mega Man 3*
- Vault Boy => *Fallout*
- Voldo => *Soul Edge*
- found on the fan wikis directly: Axl => *X7*, Jedah => *Vampire Savior*, Klonoa => *Door to Phantomile*, Li Mei => *Deadly Alliance*, Makoto => *3rd Strike*, Marisa => *Story of Eastern Wonderland*, Mona Sax => *Max Payne*, Shay => *Rogue*, Panda => *Tekken 3*

Left out:
- Aqua and Terra: the wikis say *Birth by Sleep*, but both appear earlier in the secret endings of *Kingdom Hearts II* and *II Final Mix*.
- Axel Blaze and Mark Evans: the manga may come before the game.
- Jibanyan: the 2012 manga comes before the 2013 game.
- Genji: a teaser image and BlizzCon 2015 came before the beta.
- Rena Ryūgū: the card game *Leaf Fight* came before *Higurashi*.
- Rinoa: the 1998 demo came before the game.
- Teemo: the page gives a release date only.
- Sakuya: Touhou Wiki refuses scripts.
- Victor Vance: no debut wording on the page.
- Kael'thas and Luis Lopez: no page found.

Tiers 5 and 4 (2026-12-01):
- **5 sitelinks:** 95 characters without P4584.
  - 18 have the debut in their fan wiki's field: `2026-12-01_first-appearances-15.txt` (*Street Fighter III* trio, *Five Nights at Freddy's*, *Resident Evil 6*, *Perfect Dark*, *Punch-Out!!* arcade, *Persona 4* and *5*, Ace Attorney cases …).
  - 9 come from film, comics or manga and stay out.
  - 68 went out as optional prompts with a picked guess: `optional/First_Appearances_Video_Game_Characters_16a.md` to `_16e.md`.
- **4 sitelinks:** 144 characters without P4584.
  - 14 are found by the field: `2026-12-01_first-appearances-17.txt`. Piers Nivans => the manga *The Marhawa Desire*, before *Resident Evil 6*.
  - Moira Burton is out: her field names a file, a mention.
  - On the way: Bonnie (FNaF) carried Freddy Fazbear's Fandom ID, fixed in `2026-12-01_fnaf-bonnie-wiki-id-fix.txt`.
  - 21 come from comics, film, TV, anime, manga or novels and stay out (the Witcher's sorceresses and kings, Captain Sawada of the 1994 film …).
  - 109 went out as optional prompts, `_18a.md` to `_18h.md`. Their guess is Wikidata's earliest dated linked work, as a test of a mechanical hint.
- **Franchise sweeps (2026-12-01/02, `_scripts/fandom-game-debuts.mjs`):** answers 16a to 16c confirmed only a few characters each, but named fan wikis whose character box has a first-appearance field of its own. One pass reads that field for every character of the franchise without P4584. The page is found by the item's Fandom ID, else by its label, and then the ID goes in beside it.
  - Batches (`2026-12-01_` / `2026-12-02_<key>-wiki-debuts.txt`):
    - Fire Emblem 129 (the chapter's page names its game)
    - Pokémon 81 (game pages; the wiki's "Pokémon Gold Version and Pokémon Silver Version" undone to Wikidata's "… Gold and Silver"; Officer Jenny out, her item is the anime's too, where she came first)
    - Resident Evil 92
    - Street Fighter 46
    - Megami Tensei / Persona 37
    - Sonic 31
    - Ace Attorney 28 (the debut case leads to its game)
    - Mortal Kombat 25
    - Silent Hill 15
    - Crash 11
    - Soulcalibur 6
    - NieR 5
    - Castlevania 4
    - Tekken 4
    - Darkstalkers 1
  - In all, 515 first appearances from 15 wikis.
  - Rows the prompts confirmed outside a sweep:
    - `2026-12-02_first-appearances-19.txt` (11, answers 16a to 16c)
    - `-20.txt` (26, answers 16d, 16e, 18a to 18d: Touhou, Honkai: Star Rail, KOTOR, Thief, Mass Effect, Syberia, Guilty Gear …)
    - `2026-12-14_first-appearances-20abc.txt` (17, answers 20a to 20c, part 19's 40 left in three parts run in one session: 8 of 14, 13 of 13 and 6 of 13 rows with an opened page, against 8 of 45 for part 19, so the size broke part 19, not the parallel load). Left out: Gogeta (the page gives Super Saiyan 4 Gogeta's *GT* episode; the character came first in the 1995 film *Fusion Reborn*), Kael'thas (*The Frozen Throne* on Wowpedia, but he is in earlier works), Amanda Ripley (the *Aliens* Special Edition, which has no item), SCP-173 (a 4chan post), and the rows whose issue or volume has no item: Shiera Sanders Hall (*Flash Comics* #1), Copperhead (*The Brave and the Bold* #78), Electrocutioner (*Batman* #331), Atom (*Showcase* #34, three Atom items), Leafa and Sinon (light novel volumes 3 and 5). Genji: the wiki gives the game (May 2016); the animated short *Dragons* came a week earlier.
  - Open doubt: Vector the Crocodile got *Knuckles' Chaotix* from the Sonic Wiki's box, but its prose has the band in the 1992 *Story Comic* first (answer 16e). No item for the comic yet.
  - Prompts 18e to 18h are still out. Per franchise, also in `optional/`: Final Fantasy (4), Honkai: Star Rail (3), Touhou (3), Kingdom Hearts (1).
  - Also swept: Pixar 20, Looney Tunes 5, SpongeBob 42.
  - Disney was tried in prose and left: the debut sentence links a year or the studio.
  - **Open (2026-12-02, evening):** Marvel and DC.
    - Marvel: of 882 characters with a "First" field, 847 lack an item for the issue (686 issues in 305 series).
    - `_scripts/marvel-issues.mjs 1` builds into `backlog/`:
      - the issue CREATE `_marvel-first-issues-create_PRE1` from the Grand Comics Database API: series => P3589 => issue list => on-sale and cover date, P11308
      - the debuts `_POST1_marvel-character-debuts` (`GCD:<id>` placeholders, to be resolved by P11308)
      - the debuts on issues that exist `_marvel-character-debuts-existing-issues`
      - the leftovers (series without an item or without P3589) in `_data/sweeps/marvel-issues-later.txt`
    - Not checked yet. DC: 36 with a field, all lacking the work, the same way.
    - Every sweep now dumps its works without an item to `_data/sweeps/<key>-missing-works.json`, as CREATE candidates (Trummler, 2026-12-02: a missing target with a good source is a CREATE).
  - **2026-12-03:**
    - Super Mario Wiki (mariowiki.com, an independent wiki: its own ID property P8256 with the bare title, `idProp`) gives 49 (Petey Piranha => *Super Mario Sunshine*, Geno => *Super Mario RPG*, Mr. Game & Watch => *Ball*).
    - Pokémon part 2 gives 19: the Kanto and Johto gym leaders and Elite Four. They were missed because the class *Pokémon paired versions* failed the class filter and the anime codes ("TB001: ") stayed on the titles. Ethan is out: he is the player of *Gold and Silver*, only named in *HeartGold and SoulSilver*.
    - Two filter bugs, fixed:
      - "series" anywhere in a class name excluded *television series episode* and *manga series*. Now only *video game / film / book series*, franchises and characters are kept out. Sonic X episodes (Cosmo => "A Cosmic Call") and *The Marhawa Desire* manga match now.
      - Of an episode and its "English dubbing" item, the original wins.
    - All sweeps rerun with both fixes.
    - **Pokémon anime episodes** (`_scripts/pokemon-episodes.mjs`, on the model of EP001 Q7208759): 25 episodes that characters debut in had no item.
      - Created in `_pokemon-episodes-create_PRE2` (13) and `_PRE3` (12).
      - The debuts follow with `ID:P6262:…` placeholders, resolved by `_scripts/resolve-id.mjs` after the import (30 lines).
      - The two wikis count apart: the Pokémon Wiki's TB085 "Poké Ball Peril" is Bulbapedia's EP083, RS181 is AG180. So the Bulbapedia ID (P4845) is taken only where Bulbapedia's page aired on the same Japanese date (its title's redirect, else the derived code ±4). PRE2 had gone out with derived codes; `2026-12-03_pokemon-episode-bulbapedia-ids.txt` corrects five.
    - **Marvel issues:** the Grand Comics Database API throttles anonymous reads ("Expected available in 188 seconds"). `marvel-issues.mjs` now waits as told and caches every answer in `_data/cache/gcd/`, so a run resumes where it stopped.
    - **Research strategy (Trummler, 2026-12-03):** sources first. The root holds one prompt per franchise asking for general sources with a coverage ledger (`vg-franchise-prompts.mjs <key> --sources`: LoL, Final Fantasy, Honkai: Star Rail, Touhou, Tales, Warcraft); the per-character prompts in `optional/` get cut down to what those leave.
    - **Answers (2026-12-03):**
      - *League of Legends:* the League of Legends Wiki's `Module:ChampionData/data` ("date", shown as "Release date" on `<Name>/LoL`) => `lol-release.mjs` (155), P4584 = the game; the 14 left are in `optional/First_Appearances_LOL_1.md`. Held back: Mel (Arcane first), the champions with a Legends of Runeterra page released after LoR (the card may be older), Locke, Yunara, Zaahen and Norra (not in the module yet).
      - *Honkai: Star Rail:* the wiki's box field `release_date` or `{{Change History|<version>}}` => `hsr-release.mjs` (71). Held back: Welt (Honkai Impact 3rd and its comics first), Pom-Pom (no field).
      - *Final Fantasy:* answered on the old per-character template; no list or field names a debut (the Spanish wiki's `debut=` is on the FFIX boxes only). The English wiki's `{{infobox character}}` has `release=` (the game the page is themed by, with "Other appearances" apart): a home game, not a stated first appearance. Open: whether that counts.
      - *Kingdom Hearts (2026-12-04):* Kingdom Hearts Insider's character pages ("First Appearance: …", curl only, Node gets a 403) => 19. Held back: Xehanort (named in Kingdom Hearts), Aqua / Terra / Ventus / Vanitas (secret-ending cameos; others name Birth by Sleep).
      - *Tales (2026-12-04):* the filter "Tales of" had caught six works (Miraculous 38, The Tales of Hoffmann 24, Wedding Rings 6, Tales of the City 4, a manhwa 2; the Bandai Namco series only 16); `vg-franchise-prompts.mjs` now excludes them. Wedding Rings: the wiki's `debut=` (manga volume first) => 4. Miraculous: the wiki's `first=` names an episode, but Wikidata has no episode items yet (an episode family to build first). Aselia's box field "Appearance" (later games under "Other Appearances"): the same open question as FF's `release=`.
      - *Touhou (2026-12-04):* THBWiki's official character list (官方角色列表) files every character under the work it first appeared in; its data page `官方角色列表/角色数据` holds the sections => `touhou-thwiki.mjs` (52; characters matched by the 日文名 of their THBWiki page, works by zh label). Aya => the book *Bohemian Archive in Japanese Red* (THBWiki and Moegirlpedia say so in words; the Touhou Wiki names *Phantasmagoria of Flower View*, three days later), with P8345 Touhou on the book (`touhou-aya-debut`). Held back: Yuuka (THBWiki files her Windows form under *Phantasmagoria of Flower View* and the PC-98 one apart; one item for both?). Left: Renko and Maribel (the music CD *Ghostly Field Club*, ZUN's Music Collection vol. 2, 2003-12-30, has no item; none of the series has one: a CREATE family), Yukkuri and Scuttle (no official character).
      - *Warcraft (2026-12-04):* no source; Wowpedia has no field and spreads the debut over patch notes, prose and categories. The per-character prompts stay.
      - *Final Fantasy, second answer (2026-12-04, new template):* the Square Enix Wiki's "First appearance" box. Of the 88, 31 have a page there, 2 show the field (`first_game`; 15 more fill `firstgame`, which the box doesn't print) => `ff-se-wiki-debuts` (Steiner, Red XIII).
      - *LoL leftovers (`First_Appearances_LOL_1`, answered):* Mel => *Arcane*, Yone and Norra => *Legends of Runeterra* (Norra only "teased" in Yuumi's lore before), Locke => the game (Leaguepedia's release date) => `lol-debuts-2` (4). Open: Vex (the *Sentinels of Light* event), Yunara and Zaahen (cinematic and story, no items), the six with only a release date and a Runeterra card that may be older.
      - *Per-character part 1 of FF, Warcraft, Tales (2026-12-04; Trummler ran only part 1 to see whether its sources carry over):* FF => MeowDB's Dissidia Duellum pages ("First Appearance: FINAL FANTASY XII", 23 characters, 6 of ours: Balthier, Celes, Rinoa, Y'shtola taken; Clive and Prompto were in trailers first), IGN's Dissidia NT wiki (Ultimecia), KHWiki (Cid Highwind); Ultimecia had two items (Q3624195 *Artemisia*, itwiki only, and Q99321612 with the data), merged in the same batch `ff-tales-debuts`. Warcraft => Blizzard's Hero Week posts ("first appeared in 2003 with the release of …", only the early heroes; Thrall's says "in-game", the novel came first): Chen and Anub'arak (`warcraft-hero-week-debuts`). Tales => Marta Lualdi only. Held as trailer debuts: Ardyn (E3 2013), Cindy, Clive, Dion, Barnabas, Benedikta, Cidolfus, Alphen, Shionne. Garek Bandarion: *Forsaken Kingdom* (2026) has no item.
      - *The other parts (FF 2 to 4, Warcraft 2 and 3, HSR; 2026-12-07):* FF => 13 taken after opening each page (`ff-debuts-3`): retrogems.fr's character cards ("Locke Cole first appears in Final Fantasy VI": Locke, Relm, Hojo, Reno, Rude, Quina), the Nintendo Wiki's box `firstgame` (Edgar, Lenna), Heroes Wiki's `first` (Hope), Comic Vine (Fran), WhatCulture (Jecht), the FF Wiki (Ramuh => *Final Fantasy III*, Omega => *Final Fantasy V*). Not taken: Paine (KHWiki's "Origin" is the trio's), Shiva (no sentence that states it). Held as trailer debuts: Gladiolus, Ignis, Noctis, Regis, Lunafreya, Snow, Hugo, Jill, Joshua. Warcraft => Onyxia (`warcraft-debuts-2`; Wowpedia: her debut in *World of Warcraft*, a mention in *Warcraft: The Roleplaying Game* before); Malygos was introduced in Knaak's *Day of the Dragon* (2001), which has no item (a CREATE with Knaak's other Warcraft novels); Kael'thas' Hero Week post speaks of the hero model, held. HSR => none (HoYoDex names *Sakura Remembrance* for Welt: a fan index, no item).
    - CREATE candidates left: Resident Evil's *KITCHEN* (E3 2015 tech demo), *Beginning Hour* (2016 demo) and *Resident Evil: The Book* (1997 mail-order novella), the Pokémon anime episodes without items, the Archie Sonic issues (GCD, as for Marvel). Zelda Wiki lists games by code, not a first one. The Touhou Wiki answers only over HTTP/2 (Node's `http2`; plain `fetch` gets "an ancient version of HTTP"), and its box lists the official games (`appOfficialgames`) without naming a first one, so Touhou stays with the prompts. Metal Gear in prose: 5 (`mg`).
  - Wikis without such a field (Mortal Kombat, Tekken, Darkstalkers, Soulcalibur) are read in prose: the article's first "first appeared in ''[[X]]''" / "made his debut in". "Playable debut" doesn't count.
  - The series is taken from the data (the P179 / P8345 most of the wiki's characters' works share), with no QID typed in.
  - Rules found on the way:
    - A work already on the item that came out earlier: the wiki speaks of its own franchise (Gnasty Gnorc, from *Spyro the Dragon*, "first appears" in a Crash game).
    - A mention is no appearance (the Resident Evil Wiki's "(File)", "(1996, mentioned)").
    - A year in the title's bracket picks the work of that year, a game over the film of the same title ("Resident Evil (2002 game)"). Without one, a remake (P144) gives way to its original.
    - A match by label counts only for an item tied to the franchise by its description or a work's name, read in `mul` too. Trish of *Devil May Cry* had matched Persona's Trish through the crossover series.
    - Unpublished works don't count, nor works not out yet.
    - Guests are left out: an item whose franchise or universe (P8345 / P1080) is another one (Spawn), or a character of other media only (Leatherface, typed film character, no video game character) whose debut would be a game here.
    - A label match through a redirect is another page ("Cyber Sub-Zero" => Kuai Liang).
    - A bracket comes off a title only for a game or a year ("Mortal Kombat X (Comic Series)" is not the game).
    - The Street Fighter Wiki's field is `firstgame`: Karin came from the 1996 manga *Sakura Ganbaru!*, so she is out, as are Ingrid (the cancelled *Capcom Fighting All-Stars*) and Sheng Long.
  - No field: Mortal Kombat, BioShock, Star Fox, Soulcalibur, Darkstalkers, GTA, Final Fantasy, Halo, Warcraft, Tekken, Mega Man, Zelda, Metal Gear and others (they list games, not a first one). Rayman (raymanpc.com) and the Ultima Codex refuse scripts. The Kirby Wiki's field gave Meta Knight an anime episode and is left out.
**Second branch for the rule:** two characters of game franchises first appeared in a tie-in a little before their game: Master Chief in the novel *Halo: The Fall of Reach* (October 2001, *Halo* came in November), Ellie in the comic *The Last of Us: American Dreams* (April 2013, the game in June). Both are right, and with "first appearance is a video game" alone both would fall out. Proposed: the first appearance is a video game, **or** a work that belongs to a video game franchise (its P8345 is a video game series or franchise, or it is *based on*, P144, a video game); *The Fall of Reach* and *American Dreams* carry both. Agreed (Trummler, 2026-10-30). Cortana (the same novel) and Quan Chi (the animated *Defenders of the Realm*, 1996) are cases too.
**Rating:** ✖️ until P4584 is filled; then ➕.

## [to Navigation](#navigation)

**Franchise ties of the games (2026-11-29, `_scripts/franchise-games.mjs`: the games a Wikipedia list article links, against P8345 / P179 / P144):** SpongeBob 39 of 55 tied (the rest guest appearances), Simpsons 24 of 32, Star Wars 117 of 153, Naruto 19 of 31, Harry Potter 20 of 29, Dragon Ball 13 of 64, One Piece 7 of 35, JoJo 1 of 18, Middle-earth 5 of 45. Batches: `2026-11-29_dragonball-onepiece-games-franchise.txt` (53), `2026-11-29_franchise-games-links.txt` (17: Naruto, JoJo, Star Wars, Harry Potter games named after their franchise). Middle-earth open (no franchise item).
