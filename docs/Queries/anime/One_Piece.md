# Wikidata Query Analysis: One Piece

What Wikidata offers for the One Piece topics, and how far it can serve as their source.

## Legend

✅ Wikidata **already in use** as Source  
☑️ Wikidata **approved** as Source  
🔵 Good Wikidata Coverage expected (**not checked yet**)  
➕ Wikidata only has **minor Gaps**  
✖️ Wikidata has **LOTS of Gaps**  
❌ Wikidata **not viable** at all  
❓ Viability not yet clear

## Navigation

[Anime](../README.md#anime)
- ➕[Characters](#characters)
- ✖️[Animals/Species/Races](#animalsspeciesraces)
- ✖️[Affiliations](#affiliations)
- ➕[Devil Fruits](#devil-fruits)
- ✖️[Locations](#locations)
- ➕[Islands](#islands)
- ❌[Episodes](#episodes)
- ➕[Films](#films)
- ➕[Video Games](#video-games)

## ➕Characters

**Associated List:** [list of One Piece characters (Q83490)](https://www.wikidata.org/wiki/Q83490)  
**Definition:** [is a list of](https://www.wikidata.org/wiki/Property:P360): [character](https://www.wikidata.org/wiki/Q95074), [present in work](https://www.wikidata.org/wiki/Property:P1441): [One Piece](https://www.wikidata.org/wiki/Q28667972)

**Check (2026-10-07):** 1,090 characters are linked via *present in work* (P1441); the definition finds 0 without subclasses and 1,036 with them (they are typed *anime character* / *manga character*).  
**Rating:** ➕ (was ✖️): a large share of the named cast.

**Manga-only (2026-10-26, rule `manga-only` as designed in Dragon_Ball.md):** of 1,115 members, 1,079 carry P1441 to an anime work (the TV series Q710324, the films), 36 only to the manga. The 36 are mostly the newest manga arc (Elbaph: Bjorn, Ronja, Skaldi, …), so here the data already draws the line; a few are stale (Nika is in the anime since 2023). The anime's P1441 sits on 1,085 characters, nearly the manga's 1,088, so it may have been copied over in bulk rather than checked per character. No topic of ours yet, so no fame check.
**Anime-original (2026-10-27, rule `anime-original` as in Dragon_Ball.md):** the same P144 line holds: the TV series (Q710324) is *based on* the manga (Q28667972), the films carry no P144, so filler is what sits only in the series and in no manga. The One Piece Wiki has a page per filler arc and TV special that says so, with the episode range (`onepiece.fandom.com/wiki/G-8_Arc`, …: 16 arcs, from Warship Island, episodes 54 to 61, to Uta's Past, 1029 to 1030), and per anime-only character (Apis, Jonathan, Jessica, Shuzo, …); a reference site, not an official one, for the node's own pass. one-piece.com has no page per film to cite. Found through Gemini's Deep Research (`_data/Prompts/done/Animation_Anime_Comics.md`, Answer 2c, task 2), whose pages were checked one by one.
**Data for it:** already there. The wiki files its anime-only characters under *Non-Canon* categories (820 pages, films and games included); matched against the 1,333 members by Fandom ID or label, 50 carry P1441 to the TV series alone (Apis, Jonathan, Jessica, Shuzo, …), which is exactly what the rule reads, and others carry P1441 to a film alone (Film: Gold, Stampede), so they show as works of their own. The non-canon characters without an item need none, since the rule hides them. A Deep Research run on this task alone (`_data/Prompts/done/Anime_Filler_and_Toei_Names.md`) added nothing: the same 16 arcs, and only one character, Jonathan.
**First appearance (2026-11-30):** none of the 1,147 character items carried P4584. The One Piece Wiki's *Char Box* gives each debut (`first`: "[[Chapter 498]]; [[Episode 392]]", its Qref naming the page: "chap=498|page=15 … Kid makes his debut."); on the big characters the box sits in a "<Name> Tabs Top" template, not on the page (Blackbeard, Big Mom, Kaido: 28 such). `_scripts/onepiece-char-first.mjs` reads it for the 1,127 items with the wiki page (P6262) and without P4584 (data `_data/onepiece/characters.json`: 1,125 with a debut, 1,024 a manga chapter, 633 of those with the page); `onepiece-char-debut-batch.mjs` builds `2026-11-30_onepiece-character-debuts.txt` (1,095 lines): P4584 sourced to the work itself as the places are (the manga, P792 the chapter, P304 the page; anime-only characters the anime with P958 "episode N", or the episode's item up to 8; film, game and novel characters their work). Spot-checked: Luffy and Shanks => chapter 1, Zoro 3, Nami 8, Robin 114, Brook 442, Jinbe 528. Left out: 26 whose debut work has no item (the *Premier Show* stage shows 20, a live attraction, a stage play, an art book, J-WORLD Tokyo), and the four in the video game characters' part 11. The work list of the places batch now lives in `_scripts/onepiece-works.mjs`, shared by both. Two items had no debut because their wiki ID was wrong: *Shepherd* (Q123119182, the G-8 filler Marine) pointed to the disambiguation page, *Bjorn* (Q135312675) to a page since moved; `2026-11-30_onepiece-wiki-id-fixes.txt` corrects both and adds their debut (episode 199; chapter 1134).

## ✖Animals/Species/Races

**Associated List:** -  
**Definition:** -  
**Assessment:** No lists defined yet

**State (2026-11-28):** the races exist only as classes on the characters (fish-man 31, giant 43, mink 24, merfolk 24, dwarf 20, …); a topic of races would list those classes. Islands: 7 items typed *fictional island* (Dressrosa …), crews: 31 *group of fictional characters* (Kid Pirates …), against hundreds in the One Piece Wiki's categories (organised by sub-categories: Pirate Crews, Islands by sea, Kingdoms). Model first, as for Naruto and Attack on Titan (an official guidebook, the *Vivre Card* databook, as the reference beside the wiki).
**Sizes (2026-11-28, `_scripts/onepiece-categories.mjs`, the wiki's category trees):** Pirate Crews 138 pages, Islands 209, Kingdoms 61, against 31 crews and 7 islands on Wikidata. Before any CREATE: canon or filler per entry (the wiki's infobox), the first chapter as the reference, and which of them a reader would draw (an island topic by arc, a crew topic by fame).
**Batch (Trummler, 2026-11-29: an item each, conventional classes):** `2026-11-29_onepiece-places.txt` (`_scripts/onepiece-places.mjs` reads the Island / Crew Boxes, `onepiece-places-batch.mjs` builds): the 205 canon islands, kingdoms and crews with a debut chapter; 178 created, 27 completed (Fish-Man Island is Q11172470; *geography of One Piece* only carries the name as alias). Classes as on Wikidata: *fictional island*, *fictional country* (kingdoms; Dressrosa both), *group of fictional characters* (crews); P1080, P8345, P1441 the manga (and the anime where the box names an episode), every statement sourced to the manga, debut chapter and page (primary-source rule); en label the page title without its bracket, ja the box's name, romanisation and English variants as aliases; 54 crews get their captain (P488). **Next:** the 147 non-canon ones (films, games, filler arcs: the work itself as the source) and the 9 canon ones known from the anime only.
**Second pass (2026-11-29):** `2026-11-29_onepiece-places-2.txt` (`onepiece-places-batch.mjs <places.json> works`): 126 islands, kingdoms and crews that are non-canon or have no manga chapter, each sourced to its debut work as the box's `first` names it: a film, game or special by its item (P248), an anime episode as the anime + P958 "episode N" (episodes past 8 have no item), a TV special likewise, an SBS by its volume item + P958 "SBS", a spin-off manga (*Chopperman*, *One Piece Party*, *Chin Piece*) with its chapter; P1441 that work; 15 captains. The three handheld games looked missing by the wiki's titles yet have items under their romanised ones (*Niji no Shima Densetsu* Q3882546, *Treasure Wars* Q3882549, *Big Secret Treasure of the Seven Phantom Islands* Q3882552, found by platform): `2026-11-29_onepiece-debut-works-create_PRE2.txt` completes them (ja title, publisher, developer, genre, franchise, the wiki's title as alias) and creates the three works that had none: the *Vivre Card* databook, the novels *Law: The Hour of Kikoku* and *ZORO* (facts from Japanese Wikipedia's ONE PIECE article with ISBNs, ONE PIECE.com for Kikoku). The 10 entries that debut in those three wait in `backlog/2026-11-29_onepiece-places-3_POST2_.txt` (specs `_data/onepiece/places-3-specs.txt`). **Left out:** 18 without a debut in their box, and debuts in live shows (Premier Show: 13), *ONE PIECE magazine* issues (6), exhibitions and attractions, which have no item to cite.

## ✖Affiliations

**Associated List:** -  
**Definition:** -  
**Assessment:** No list defined yet

**Check (2026-11-29):** the One Piece Wiki's *Organization Box* is on 114 pages (`onepiece-places.mjs <out> organizations`, data `_data/onepiece/organizations.json`): 87 with a debut chapter, 23 non-canon; 28 of them are blood families by the wiki's *Families* tree (Charlotte, Vinsmoke, the Wano clans, the World Noble families), the rest organizations (Marines, Cipher Pol and its units, the Revolutionary Army, SWORD, the Gorgon Sisters' Kuja …; gangs named "family", as the Franky Family, stay organizations). Real companies on the wiki (Bandai, Funimation) have no debut and drop out.
**Batches (2026-11-29, `onepiece-places-batch.mjs … organizations`, the places model):** `2026-11-29_onepiece-organizations.txt` (76 created, 10 completed: P31 *fictional organization* Q14623646 or *fictional family* Q15331236, P1441, P1080, P8345, every statement sourced to the debut chapter and page; the Four Emperors and nine more existing items get what they lack) and `-2.txt` (16 non-canon or anime-only, sourced to their debut work: films, games, episodes, the Vivre Card, the novel *ZORO* for the Nazawa Family). Left out: 4 without a debut, debuts in the Premier Show, an attraction and a Kyoto tie-in.
**Rating:** ➕ once imported (was ✖️).

## ➕Devil Fruits

**Associated List:** -  
**Definition:** -  
**Assessment:** No list defined yet  
**Associated Class:** [Devil Fruit (Q1156774)](https://www.wikidata.org/wiki/Q1156774)

**Check (2026-10-07):** The class Devil Fruit (Q1156774) has no instances: the individual fruits are not on Wikidata.

**Batch (2026-11-12):** `_data/QuickStatements/2026-11-12_one-piece-devil-fruits-create_PRE2.txt`, 210 fruits from the One Piece Wiki: the English name as label, the Hepburn name as alias, P31 the type (Paramecia, Zoan, Logia), P1441 manga and anime, English localized names per release and German names per manga / TV as *official name* (P1448) with *applies to work* (P10663); model and sources in `_data/Prompts/done/One_Piece_Devil_Fruits.md`. Users (P2563) follow after the import. Rating then ➕.

**Zoan labels (2026-11-13, Trummler):** the ja label is the common spelling without quotation marks (*イヌイヌの実 モデル 狼*); the quoted spellings the wiki gives (「」, “”, "") stay as alias and as *official name*. 14 labels changed in `2026-11-13_one-piece-zoan-labels-nidhoggr.txt`; the en labels follow the manga release (Viz), as before.
**Users (2026-11-12):** 155 links in `POST2_one-piece-fruit-users`; of the 55 users without a match, Marco (wiki title now *Polo Marco*), Accino and Largo had items under another name (`one-piece-fruit-users-existing`), 48 are created from the One Piece Wiki infoboxes (`one-piece-fruit-users-create_PRE4`: canon ones with manga + anime, filler with anime, film and game characters with their work, stage-show characters with universe + franchise only; non-canon marked in the description) and linked in `POST4`. Left out: *Bounty* (a concept, not a user), *Dama's tablet* (no page), *Peketan* (only in a crew article), Imu (fruit unknown).

## ✖Locations

**Associated List:** -  
**Definition:** -  
**Assessment:** No list defined yet

**Check (2026-10-07):** 18 fictional locations are linked.  
**Rating:** stays ✖️.
**Check (2026-11-29):** the towns, buildings, seas and bases use the same *Island Box* as the islands: of its 415 pages, 183 sit in none of the island, kingdom or crew trees (`onepiece-places.mjs <out> locations`, data `_data/onepiece/locations.json`): Cocoyasi Village, Arlong Park, Alubarna, Impel Down, the Marine bases (G-1 to G-8, the numbered branches), the Calm Belt, All Blue …; 135 with a debut chapter, 47 non-canon.
**Batches (2026-11-29, the places model):** `2026-11-29_onepiece-locations.txt` (120 created, 5 completed: Impel Down, Water 7, Amazon Lily, Mary Geoise, Loguetown) with P31 *fictional location* (Q3895768), every statement sourced to the debut chapter; `-2.txt` (42 non-canon or anime-only, sourced to their film, game, episode or novel: *Unlimited Adventure* alone holds 8). Left out: Cactus Saloon, Meshi and Sapoten Graveyard (their names match five items at once), and debuts in shows, attractions and tie-ins without an item. **Next:** P131 / P706, the island each lies on (the box's region field), once the items exist.
**Rating:** ➕ once imported (was ✖️).

## ➕Islands

**Associated List:** -  
**Definition:** -  
**Assessment:** No list defined yet

**Check (2026-11-29, after the imports):** of the wiki's 401 island, kingdom and crew pages, 342 now have an item (205 canon with their debut chapter, 126 non-canon or anime-only with their debut work, 10 from the Vivre Card and the novels, the non-canon Goat Island as a retry); the batches are described under *Animals/Species/Races* above. Left: 18 pages without a debut and the live shows, magazine issues and attractions, which have no item to cite. **Rating:** ➕ (was ✖️).

## ❌Episodes

**Associated List:** [list of One Piece episodes (Q5269483)](https://www.wikidata.org/wiki/Q5269483)  
**Definition:** [is a list of](https://www.wikidata.org/wiki/Property:P360): [television series episode](https://www.wikidata.org/wiki/Q21191270), [part of the series](https://www.wikidata.org/wiki/Property:P179): [One Piece](https://www.wikidata.org/wiki/Q710324)  
**Assessment:** Barely anyone knows individual Episodes’ Titles.

**Wikidata build (2026-12-03; Trummler: the whole family):** every TV episode from the One Piece Wiki (`_scripts/fandom-episodes.mjs op`): pages "Episode N" with {{Episode Box}}; the Japanese airing comes from the template it calls ({{WhichAnimeDate}}), the en label from the official English titles in turn (Funimation, Crunchyroll, Netflix …; where two versions stand side by side, the dub or TV one), the wiki's own translation last.
- `_op-episodes-create-1_PRE4` and `-2_PRE4` (1,169 episodes up to no. 1180, aired by 2026-09-27), plus what the 11 existing ones lack (episodes 1 to 10; *Luffy's Peak - Attained! Fifth Gear*, Q134006546, matched to no. 1071 by hand: it had only P31 and P179). `_POST4_op-episodes-order`: P155 / P156 by number.
- Left out: P4908. Wikidata's seasons 1 to 22 (by arc) give no episode ranges. The season-22 item (P31 *television series season*) had matched episode 22 by its number, so existing items are now matched only when they are episodes.

## ➕Films

**Associated List:** [list of One Piece films (Q61721857)](https://www.wikidata.org/wiki/Q61721857)  
**Definition:** [is a list of](https://www.wikidata.org/wiki/Property:P360): [animated feature film](https://www.wikidata.org/wiki/Q29168811), [part of the series](https://www.wikidata.org/wiki/Property:P179): [One Piece](https://www.wikidata.org/wiki/Q4431905)

**Check (2026-10-07):** 10 films are linked via *part of the series* (P179), but none is typed *animated feature film* as the definition expects, so its query finds 0.

**Check (2026-11-03):** 10 films by the definition (P179 Q4431905), against 17 on the One Piece Wiki (`onepiece.fandom.com/wiki/Category:One_Piece_Movies`). Batch `2026-11-03_one-piece-films.txt` (14 commands, imported and verified 2026-11-03) adds the link to *Clockwork Island Adventure*, *Chopper's Kingdom*, *Episode of Chopper Plus*, *3D: Mugiwara Chase*, *Film: Red* and the announced *God Valley* and *Baad*. **Candidate rule:** `upcoming` (omitted): a film dated in the future (2027, 2029). TV specials (*Heart of Gold*) stay out, as Wikidata has them.
**Rating:** ➕ (was 🔵).

## ➕Video Games

**Associated List:** [list of One Piece video games (Q2628654)](https://www.wikidata.org/wiki/Q2628654)  
**Definition:** [is a list of](https://www.wikidata.org/wiki/Property:P360): [video game](https://www.wikidata.org/wiki/Q7889), [part of the series](https://www.wikidata.org/wiki/Property:P179): [One Piece](https://www.wikidata.org/wiki/Q13199126)

**Check (2026-10-07):** 16 games are linked (via P179 to the series or *media franchise* P8345 = One Piece, Q673), far below the One Piece games released.  
**Rating:** ✖️ (was 🔵).
**Recheck (2026-11-29):** of the 35 video games the English list links, 7 were tied to the franchise; 15 more named after it (Grand Battle, Unlimited, Burning Blood, World Seeker, Bounty Rush …) get P8345 *One Piece* (Q673) in `2026-11-29_dragonball-onepiece-games-franchise.txt`. **Rating:** ➕ after the import (was ✖️).

## [to Navigation](#navigation)
