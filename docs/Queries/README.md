# Wikidata Query Analysis

The goal is to maintain as many Topics as possible via Wikidata;  
This however comes with some challenges, the most important one being that lots of Topics have **incomplete coverage** on Wikidata;  
This File serves as a Hub for the documentation of results and other helpful stuff when analyzing what Wikidata already covers and what Gaps need to be filled.

**Build specs** for released topics (what the build PRs read, tier and omit): [_Build_Specs.md](./_Build_Specs.md).

Use the relative File Paths/Links provided on the Items listed in the [Overview section](#overview) below to jump to the (results so far of the Wikidata Query Analysis on the) respective Topic.

## Categories

- [Animation](#animation):
  - [South Park](./animation/South_Park.md#navigation)
  - [SpongeBob SquarePants](./animation/SpongeBob.md#navigation)
  - [The Simpsons](./animation/The_Simpsons.md#navigation)
  - [Candidates](#candidates)
- [Anime](#anime):
  - [Attack on Titan](./anime/Attack_on_Titan.md#navigation)
  - [Dragon Ball](./anime/Dragon_Ball.md#navigation)
  - [One Piece](./anime/One_Piece.md#navigation)
  - [JoJo's Bizarre Adventure](./anime/JoJo.md#navigation)
  - [My Hero Academia](./anime/My_Hero_Academia.md#navigation)
  - [Naruto](./anime/Naruto.md#navigation)
  - [Pokémon (Anime)](./anime/Pokemon.md#navigation)
  - [Demon Slayer: Kimetsu no Yaiba](./anime/Demon_Slayer.md#navigation)
  - [Digimon](./anime/Digimon.md#navigation)
  - [Candidates](#candidates-1)
- [Comics](#comics):
  - [DC](./comics/DC.md#navigation)
  - [Marvel](./comics/Marvel.md#navigation)
  - [Other Comics](./comics/Other_Comics.md#navigation)
  - [Candidates](#candidates-2)
- [Film & TV](#film--tv):
  - [Disney](./film-tv/Disney.md#navigation)
  - [Harry Potter](./film-tv/Harry_Potter.md#navigation)
  - [The Lord of the Rings](./film-tv/Lord_of_the_Rings.md#navigation)
  - [Star Wars](./film-tv/Star_Wars.md#navigation)
  - [Candidates](#candidates-3)
- [Gaming](#gaming):
  - [Apex Legends](./gaming/Apex_Legends.md#navigation)
  - [League of Legends](./gaming/League_of_Legends.md#navigation)
  - [Pokémon (Games)](./gaming/Pokemon.md#navigation)
  - [Video Games](./gaming/Video_Games.md#navigation)
  - [Dota 2](./gaming/Dota_2.md#navigation)
  - [Genshin Impact](./gaming/Genshin_Impact.md#navigation)
  - [Minecraft](./gaming/Minecraft.md#navigation)
  - [Overwatch](./gaming/Overwatch.md#navigation)
  - [Valorant](./gaming/Valorant.md#navigation)
  - [Super Mario](./gaming/Super_Mario.md#navigation)
  - [The Legend of Zelda](./gaming/The_Legend_of_Zelda.md#navigation)
  - [Candidates](#candidates-4)
- [Geography](#geography):
  - [Human Geography](./geography/Human.md#navigation)
  - [Physical Geography](./geography/Physical.md#navigation)
  - [Candidates](#candidates-5)
- [Science](#science):
  - [Chemistry](./science/Chemistry.md#navigation)
  - [Biology](./science/Biology.md#navigation)
  - [Astronomy](./science/Astronomy.md#navigation)
  - [Geology](./science/Geology.md#navigation)
  - [Physics](./science/Physics.md#navigation)
  - [Candidates](#candidates-6)
- [Sports](#sports):
  - [Olympics](./sports/Olympics.md#navigation)
  - [Candidates](#candidates-7)

- [Method](#method)

## Legend

✅ Wikidata **already in use** as Source  
☑️ Wikidata **approved** as Source  
🔵 Good Wikidata Coverage expected (**not checked yet**)  
➕ Wikidata only has **minor Gaps**  
✖️ Wikidata has **LOTS of Gaps**  
❌ Wikidata **not viable** at all  
❓ Viability not yet clear

## Overview

### Animation

- [Miraculous](./animation/Miraculous.md#navigation)
  - ❌[Episodes](./animation/Miraculous.md#episodes)
- [South Park](./animation/South_Park.md#navigation)
  - ➕[Characters](./animation/South_Park.md#characters)
  - ✖️[Families](./animation/South_Park.md#families)
  - ❌[Episodes](./animation/South_Park.md#episodes)
  - ➕[Video Games](./animation/South_Park.md#video-games)
- [SpongeBob SquarePants](./animation/SpongeBob.md#navigation)
  - ➕[Characters](./animation/SpongeBob.md#characters)
  - ➕[Locations](./animation/SpongeBob.md#locations)
  - ❌[Episodes](./animation/SpongeBob.md#episodes)
  - ➕[Video Games](./animation/SpongeBob.md#video-games)
- [The Simpsons](./animation/The_Simpsons.md#navigation)
  - ➕[Characters](./animation/The_Simpsons.md#characters)
  - ➕[Locations](./animation/The_Simpsons.md#locations)
  - ❌[Episodes](./animation/The_Simpsons.md#episodes)
  - ➕[Video Games](./animation/The_Simpsons.md#video-games)

#### Candidates

Fullest character lists per franchise (2026-11-06, `_data/Prompts/done/Character_Lists_*.md`; Fandom counts read from its category API), then the characters Wikidata links to the franchise, its works or its universe (P1441, P1080; a rough count: Futurama includes a star and a cryptid, Scooby-Doo its DC crossovers):

- Family Guy: Fandom 1,077 bit characters; Wikidata 97 (19 from 5)
- Futurama: Fandom 848; Wikidata 125 (15 from 5)
- Rick and Morty: Fandom 1,083; Wikidata 15 (6 from 5). Checked 2026-11-29: adultswim.com has no open character list (403); the fan-made rickandmortyapi.com (826 characters with their episodes) stops at season 5 (51 of the 91 episodes Wikidata has), so it is no base; 11 items carry P1441 the series.
- Avatar: The Last Airbender: Fandom 1,097; Wikidata 60 (19 from 5)
- Gravity Falls: Fandom 342; Wikidata 26 (4 from 5)
- Looney Tunes: Fandom 571; Wikidata 86 (38 from 5)
- Scooby-Doo: none found (Fandom has 13 pages, 143 subcategories); Wikidata 239 (16 from 5)
- Tom and Jerry: none found (Fandom has 1,057); Wikidata 14 (5 from 5)

### Anime

**Later (Trummler, 2026-12-07, once the planned topics stand):** chapters (manga, web and light novels) as items of their own, linked to the episodes that adapt them both ways (the episode *based on* its chapters, the chapter *adapted* in its episodes, page ranges as qualifiers if a source gives them; an anime-original episode or an unadapted chapter would say so). Until then a manga debut is P4584 the manga, sourced to the chapter (S248 the manga, S792 the chapter).

- [Attack on Titan](./anime/Attack_on_Titan.md#navigation)
  - ➕[Characters](./anime/Attack_on_Titan.md#characters)
  - [Other topics](./anime/Attack_on_Titan.md#other-topics)
  - [Model (proposed)](./anime/Attack_on_Titan.md#model-proposed)
  - [Batches](./anime/Attack_on_Titan.md#batches)
  - [Decided (Trummler, 2026-11-20)](./anime/Attack_on_Titan.md#decided-trummler-2026-11-20)
  - [Open](./anime/Attack_on_Titan.md#open)
- [Dragon Ball](./anime/Dragon_Ball.md#navigation)
  - ➕[Characters](./anime/Dragon_Ball.md#characters)
  - ✖️[Locations](./anime/Dragon_Ball.md#locations)
  - ❌[Episodes](./anime/Dragon_Ball.md#episodes)
  - ➕[Films](./anime/Dragon_Ball.md#films)
  - ➕[Video Games](./anime/Dragon_Ball.md#video-games)
- [One Piece](./anime/One_Piece.md#navigation)
  - ➕[Characters](./anime/One_Piece.md#characters)
  - ✖️[Animals/Species/Races](./anime/One_Piece.md#animalsspeciesraces)
  - ✖️[Affiliations](./anime/One_Piece.md#affiliations)
  - ➕[Devil Fruits](./anime/One_Piece.md#devil-fruits)
  - ✖️[Locations](./anime/One_Piece.md#locations)
  - ➕[Islands](./anime/One_Piece.md#islands)
  - ❌[Episodes](./anime/One_Piece.md#episodes)
  - ➕[Films](./anime/One_Piece.md#films)
  - ➕[Video Games](./anime/One_Piece.md#video-games)
- [JoJo's Bizarre Adventure](./anime/JoJo.md#navigation)
  - ➕[Model: Parts and anime seasons](./anime/JoJo.md#model-parts-and-anime-seasons)
  - ➕[Characters](./anime/JoJo.md#characters)
  - ➕[Stands](./anime/JoJo.md#stands)
  - [Rules](./anime/JoJo.md#rules)
- [My Hero Academia](./anime/My_Hero_Academia.md#navigation)
  - ➕[Characters](./anime/My_Hero_Academia.md#characters)
  - ➕[Quirks](./anime/My_Hero_Academia.md#quirks)
  - [Names: hero name and civil name](./anime/My_Hero_Academia.md#names-hero-name-and-civil-name)
  - [Rules](./anime/My_Hero_Academia.md#rules)
- [Naruto](./anime/Naruto.md#navigation)
  - ➕[Characters](./anime/Naruto.md#characters)
  - [Model (proposed)](./anime/Naruto.md#model-proposed)
  - [Decided (Trummler, 2026-11-16)](./anime/Naruto.md#decided-trummler-2026-11-16)
  - [Researched (2026-11-16)](./anime/Naruto.md#researched-2026-11-16)
  - [Abilities: jutsu (model proposed, 2026-11-17)](./anime/Naruto.md#abilities-jutsu-model-proposed-2026-11-17)
  - [Open](./anime/Naruto.md#open)
  - [Batches](./anime/Naruto.md#batches)
  - [Notability (2026-11-23)](./anime/Naruto.md#notability-2026-11-23)
  - [Next steps](./anime/Naruto.md#next-steps)
- [Pokémon (Anime)](./anime/Pokemon.md#navigation)
  - ✖️[Characters](./anime/Pokemon.md#characters)
  - ➕[Locations](./anime/Pokemon.md#locations)
  - ❌[Episodes](./anime/Pokemon.md#episodes)
  - ✖️[Openings (theme songs)](./anime/Pokemon.md#openings-theme-songs)
  - ➕[Films](./anime/Pokemon.md#films)
  - ➕[Video Games](./anime/Pokemon.md#video-games)
- [Demon Slayer: Kimetsu no Yaiba](./anime/Demon_Slayer.md#navigation) (candidate, 2026-11-29)
  - [Sources](./anime/Demon_Slayer.md#sources)
  - ➕[Characters](./anime/Demon_Slayer.md#characters)
  - ➕[Affiliations](./anime/Demon_Slayer.md#affiliations)
- [Digimon](./anime/Digimon.md#navigation) (candidate, 2026-11-29)
  - [Sources](./anime/Digimon.md#sources)
  - ➕[Digimon (species)](./anime/Digimon.md#digimon-species)
- [Bleach](./anime/Bleach.md#navigation)
  - ❓[Characters](./anime/Bleach.md#characters)
- [Detective Conan](./anime/Detective_Conan.md#navigation)
  - ❓[Characters](./anime/Detective_Conan.md#characters)
- [Death Note](./anime/Death_Note.md#navigation)
  - ❌[Episodes](./anime/Death_Note.md#episodes)
- [Fullmetal Alchemist](./anime/Fullmetal_Alchemist.md#navigation)
  - ❌[Episodes](./anime/Fullmetal_Alchemist.md#episodes)
- [Fairy Tail](./anime/Fairy_Tail.md#navigation)
  - ❌[Episodes](./anime/Fairy_Tail.md#episodes)
- [Inuyasha](./anime/Inuyasha.md#navigation)
  - ❌[Episodes](./anime/Inuyasha.md#episodes)
- [Jujutsu Kaisen](./anime/Jujutsu_Kaisen.md#navigation)
  - ❌[Episodes](./anime/Jujutsu_Kaisen.md#episodes)

#### Candidates

- Naruto: official 488 (narutop99), Fandom 1,458; Wikidata 172 (65 from 5). **First analysis: [Naruto.md](./anime/Naruto.md)** (2026-11-16): the poll site's data files give all 488 with ja / en name, kana, village and a fame group; 117 have an item (all 17 leads, 62 of 88 *main*, 38 of the 383 others); a topic since 2026-11-16 (Characters, Locations, Affiliations, Abilities; all 488, the official grouping as *narrative role*).
- Attack on Titan: official *Character Encyclopedia FINAL* (guidebook, 2021: 197 characters with a wiki page + 160 minor), Fandom 215; Wikidata 43 (33 characters). **First analysis: [Attack_on_Titan.md](./anime/Attack_on_Titan.md)** (2026-11-20); scope open.
- Demon Slayer: Fandom 156; Wikidata 17 (3 from 5). **First analysis: [Demon_Slayer.md](./anime/Demon_Slayer.md)** (2026-11-29): official character pages in Japanese (93 names) and English (Aniplex); 17 characters created, the Hashira complete.
- My Hero Academia: official about 40 (heroaca.com), Fandom 468; Wikidata 34 (4 from 5). **Now a topic file: [My_Hero_Academia.md](./anime/My_Hero_Academia.md).**
- Sailor Moon: none found; Wikidata 58 (19 from 5)
- Death Note: Fandom about 100; Wikidata 29 (10 from 5)
- Digimon: official about 1,000 (digimon.net), Wikimon 1,652; Wikidata 1315 (51 from 5). **First analysis: [Digimon.md](./anime/Digimon.md)** (2026-11-29): the Reference Book lists 1,326 in five languages; 1,202 match, levels consistent; ko / zh labels batch; 124 missing.
- Yu-Gi-Oh!: Fandom 3,630; Wikidata 518 (10 from 5)
- JoJo's Bizarre Adventure: official about 50, JoJo Wiki about 500; Wikidata 41 (13 from 5). **Now a topic file: [JoJo.md](./anime/JoJo.md).**
- Studio Ghibli: official 24 works, Fandom 109; Wikidata 65 (7 from 5)

### Comics

- [DC](./comics/DC.md#navigation)
  - ➕[Heroes](./comics/DC.md#heroes)
  - ➕[Villains](./comics/DC.md#villains)
- [Marvel](./comics/Marvel.md#navigation)
  - ➕[Heroes](./comics/Marvel.md#heroes)
  - ➕[Villains](./comics/Marvel.md#villains)
- [Other Comics](./comics/Other_Comics.md#navigation)
  - ✖️[Characters](./comics/Other_Comics.md#characters)

#### Candidates

- Asterix: Wikidata 60 (12 from 5)
- The Adventures of Tintin: Wikidata 18 (10 from 5)
- Peanuts: Wikidata 34 (18 from 5)
- Garfield: Wikidata 6 (3 from 5)
- Lucky Luke: Wikidata 13 (4 from 5)

### Film & TV

- [Disney](./film-tv/Disney.md#navigation)
  - ➕[Animated Films](./film-tv/Disney.md#animated-films)
  - ➕[Classics](./film-tv/Disney.md#classics)
- [Harry Potter](./film-tv/Harry_Potter.md#navigation)
  - ➕[Characters](./film-tv/Harry_Potter.md#characters)
- [The Lord of the Rings](./film-tv/Lord_of_the_Rings.md#navigation)
  - ➕[Characters](./film-tv/Lord_of_the_Rings.md#characters)
- [Star Wars](./film-tv/Star_Wars.md#navigation)
  - ➕[Characters](./film-tv/Star_Wars.md#characters)

#### Candidates

Wikidata counts (2026-11-29): characters tied to the franchise item by P8345, P1080, P1441 or a work of it; *from 5* = with 5 or more sitelinks.

- Pixar (Wikidata: none tied to the studio item; Disney.md covers Pixar's films)
- DreamWorks Animation: Fandom 1,165; Wikidata: none tied to the studio item (its characters hang on their films)
- Marvel Cinematic Universe: official about 1,200 (marvel.com, all comics), Fandom 9,390; Wikidata 473 (75 from 5)
- Star Trek: Memory Alpha 2,536 individuals; Wikidata 419 (87 from 5)
- James Bond: Fandom about 100 (a status category); Wikidata 51 (19 from 5)
- Game of Thrones: A Wiki of Ice and Fire about 2,000; Wikidata 117 tied to the show, 227 to the novels (52 from 5)
- Jurassic Park: Fandom 575; Wikidata 8 (6 from 5)
- Doctor Who: Tardis Wiki 122 (a narrow category); Wikidata 214 (78 from 5)

**First appearance sweeps (2026-12-07, `_scripts/fandom-game-debuts.mjs`):** fan wikis with a box field for it, sourced to the page:
- Doctor Who, TARDIS Wiki `first` (`2026-12-07_doctorwho-wiki-debuts.txt`, 45): a "TV story" is the serial (*An Unearthly Child* the serial, not its first episode); only "(TV story)" comes off a title, so comic and audio debuts match by wiki ID or not at all (*Tooth and Claw* the comic is not the 2006 episode). Left: 21 debuts in Big Finish audios and comics without items.
- CSI, CSI Wiki `firstappearance` (`csi-wiki-debuts`, 13).
- Battlestar Galactica, Battlestar Wiki `first` (`bsg-wiki-debuts`, 18): *Miniseries, Night I / II* are the 2003 miniseries (Q746240), which had no P577 (`bsg-miniseries-date`: 8 December 2003, US).
- Dune, Dune Wiki `debut` (`dune-wiki-debuts`, 20): Tio Holtzman left out (his page says Frank Herbert's novels mention him before the prequel the field names).
- Star Trek, Memory Beta (`_scripts/fandom-1st-debuts.mjs mb`, `2026-12-07_mb-character-debuts.txt`, 38; answer `done/First_Appearance_Sources_STARTREK.md`): the line marked `{{1st}}` or "(first appearance)" in a page's appearances, the episode over its novelization of the same title (*Emissary*), *Encounter at Farpoint* = its part 1 (Q47789963). Memory Alpha has no marker, and its lists run in production order (Sulu's first entry is *Where No Man Has Gone Before*, aired after *The Man Trap*). 410 pages carry no marker: per-character work.
- The Walking Dead, Walking Dead Wiki (`_scripts/twd-debuts.mjs`, `2026-12-07_twd-debuts.txt`, 39): the comic page's `comicfirst` (older pages `first`) against the TV page's `tvfirst`, the earlier by date (issue pages' `date`, episodes' P577). A comic debut is P4584 the comic series (Q340181), sourced to the issue (S248 the series, S433 the issue), as the manga debuts are sourced to the chapter. The old "(Comic Series)" / "(TV Series)" IDs that no longer resolve are moved to the "Universe" pages.
- Manga chapters, the same script (`fandom-manga-debuts.mjs`, P4584 the manga, sourced to the chapter: S248 + S792, the model of the older `fandom-char-debuts.mjs`): Hunter × Hunter (`hxh-manga-debuts`, 15), My Hero Academia (`mha-manga-debuts`, 3: the rest had one already), Dragon Ball (`db-manga-debuts`, 9; the field names the chapter by title, its page gives the overall number; only chapters of the original manga, since Super's anime ran ahead of its manga and the Heroes / film comics are other works).
- More manga sweeps (2026-12-07, same script): Fairy Tail (`fairytail-manga-debuts`, 56; Jellal by his first form, Siegrain, chapter 1), Jujutsu Kaisen (`jjk-manga-debuts`, 56; Rika left, she comes from *Jujutsu Kaisen 0*), Chainsaw Man (3), Kuroko's Basketball (`kuroko-manga-debuts`, 68; a redirect that only adds long vowels, Hyuga => Hyūga, now counts as the same name), Kingdom (16), Dr. Stone (1), Vinland Saga (5), Reborn! (17), Slam Dunk (5; Miyagi and Anzai have an anime debut only on the wiki), YuYu Hakusho (9). Death Note (`deathnote-manga-debuts`, 19; the box field is `manga`, the first chapters written in words, "Chapter One: Boredom", now read; Ryuk left, he first appears in the 2003 pilot one-shot).
- **Episode families (step 3, `_scripts/fandom-episodes.mjs`, 2026-12-07):** Bleach (366), Reborn! (204), YuYu Hakusho (113), Kuroko's Basketball (61 of 75: the rest have no box) => `…-episodes-create_PRE3`, `POST3_…-episodes-order`. Rebuilt 2026-12-08 with descriptions in de/fr/es/it/pt/nl and Reborn!'s seasons inside the CREATE (`seasonStart` + `seasonSrc`; `POST3_reborn-episodes-seasons` dropped). Kingdom (155, Wikidata's six seasons; two box versions on one wiki, so a field may name alternatives) and Slam Dunk (101; the category lacks 1 to 15, so `range`) => `…-episodes-create_PRE4`, `POST4_…-episodes-order`. With them as PRE4: Dr. Stone (59 more; Wikidata had 35 of 94, their IDs in the same batch), Vinland Saga's second season (24), Hunter × Hunter 1999 (`hxh1999-episode-gaps`: Wikidata had 61 of the 62 without their number; the wiki's OVAs 63 to 92 are works of their own), and the ID batches for existing episodes (`<key>-episode-wiki-ids_PRE4`). Futurama's season 11 (2026): `_scripts/tv-season-create.mjs` (season PRE6, its 10 episodes POST6/PRE7, order POST7); the Futurama character CREATE waits for it. The character CREATEs name their POST by the highest PRE whose episode IDs they use. Wikidata already had their seasons: the season of each episode comes from them (`seasonsFromWikidata`: Bleach's and YuYu Hakusho's episode counts, P1113, sum to the episodes; Kuroko's by the seasons' P580/P582 dates); Reborn!'s seasons carry neither: their ranges from the English Wikipedia's season pages (EpisodeNumber rows, 1–203 without gaps) => `reborn-season-episode-counts` (P1113, root) and `POST3_reborn-episodes-seasons` (P4908 with the place in the season, 202; sourced S4656 to the season page).
- **Missing characters (step 4 of the franchise order, `_scripts/fandom-manga-create.mjs`, configs shared in `manga-wikis.mjs`):** every page of a wiki's character category whose box names the first chapter and which Wikidata lacks (no item with the wiki ID, no character item of the franchise with that en label or alias; a namesake from another franchise does not stop it). Each item: en label (page title, bracket off), ja label from the box's kanji (Ruby templates read), en/ja descriptions, P31 fictional human (box race Human) or fictional character, P1441 and P4584 the manga, both sourced to the debut chapter (S248 + S792), P6262. Left: pages without a manga debut (anime-only characters: they wait for the episode items), Burn the Witch debuts on the Bleach Wiki, Death Note's pilot one-shot. `backlog/…_<key>-characters-create.txt`. Groups in the character category ("Murasaki Brothers", "Kendo Students"), "Unnamed …" pages and Dragon Ball's "Future …" versions are left; a page whose name is close to an item of the franchise (same ja label, or same first name and a fifth of the letters apart: "Leorio Paradinight" ~ "Leorio Paladiknight") too.
- **Small debut batches (Trummler, 2026-12-07):** folded into the franchise's character CREATE (`_scripts/fold-debuts.mjs`): Dr. Stone, Chainsaw Man, MHA, Slam Dunk, Vinland Saga, YuYu Hakusho, Kingdom, Dragon Ball, Reborn!, Hunter × Hunter, Death Note. Babylon 5, Dune and CSI got debuts only, no CREATE (see below). The 16 character CREATEs waited for the episodes (Trummler, 2026-12-08: episodes first, so the CREATEs link them): rebuilt with descriptions in seven languages, P1441 the anime sourced to the debut episode (by its wiki ID on Wikidata, or waiting in an episode batch: then `POSTn_`), YuYu Hakusho's anime debut read from the shared `debut` field (`animeIn`), Death Note's from `anime`; released once the episode batches are in. Anime-only characters (`--anime`: no manga debut, sourced to their first episode, only where that episode has an item or waits in a CREATE batch) follow.
- Peanuts, Peanuts Wiki `first-appear` (`_scripts/fandom-manga-debuts.mjs peanuts`, `2026-12-07_peanuts-strip-debuts.txt`, 18): P4584 the strip (Q7115636) sourced to the first strip by its date (S248 the strip, S577) (Snoopy 4 October 1950, Linus 19 September 1952). Left: Woodstock (the page gives two dates), Marcie ("official debut", unnamed before), debuts in TV specials; the musical's namesakes (*You're a Good Man, Charlie Brown*, no sitelinks) give way to the strip's characters.
- Pirates of the Caribbean, Pirates Wiki `first` (`pirates-wiki-debuts`, 20): On Stranger Tides' cast left ambiguous (the LEGO game of 10 May 2011 carries the film's title as alias and came out ten days before it); Sao Feng left (the field names the *At World's End* video game, not the film).
- **Futurama revival episodes (2026-12-09):** the 29 episodes since 2023 had no Futurama Wiki ID (`futurama-revival-episode-wiki-ids`), so the debuts of the characters first seen there didn't resolve (*Zapp Gets Canceled* on Wikidata, *Cancelled* on the wiki). Next: rerun `fandom-game-debuts.mjs futurama` once it is in.
- **Futurama (2026-12-08):** the Futurama Wiki's box field `appearance` is the first one (`fandom-game-debuts.mjs futurama` => `futurama-wiki-debuts`, 61, root; S248 the episode beside the wiki page, now in every sweep of that script). The characters it has and Wikidata lacks: `_scripts/fandom-tv-create.mjs futurama` (P31 fictional human / character, P1441 the series and P4584 the episode, sourced to the episode and the page, P21 from the box's gender, P725 the voice actor where unique among acting humans, labels en, descriptions in seven languages) => `backlog/…_futurama-characters-create.txt`. Left: "… 's Head" pages and names of two words that are a real person's or another franchise's character (cameos), groups, two pages with one name.
- **The X-Files (2026-12-08):** the X-Files Wiki's episode /Credits pages (`Actor as [[Character]]`, `{{1st}}`), `_scripts/xfiles-characters.mjs`: 26 debuts for existing items (to fold into the CREATE), 821 CREATE with P175 the actor where unique; a debut by order only where every credited episode has a date (the Pilot's item has none).
- **Chinese southern asterisms (2026-12-08):** the Hong Kong Space Museum glossary names all 20 and the region ("Southern Sky") => `labels/…_chinese-southern-asterisms-en` (en labels and descriptions, de for Pferdebauch and Gewundener Wasserlauf from the Chinese Calendar Atlas).
- **Placeholders while the query service lags (2026-12-08):** `resolve-id.mjs` asks the search index (`haswbstatement`) for values the query service does not know yet (Sesame Street's seasons, an hour after their import), and writes nothing while a `LAST|` line stays open.
- **Heights from the manga (2026-12-08):** `_scripts/manga-heights.mjs <key>` takes the box's height where it is one cm value with a footnote naming a manga volume (MHA, JJK, Bleach's `{{Qref|vol=}}`), as P2048 with S248 the manga + S478 volume (+ S304 page); other wikis give heights without a source or to databooks.
- **French episode titles (2026-12-08):** `_scripts/annuseries-episode-labels.mjs <series QID> <Annuséries id>` (a-suivre.org, a whole series on one guide page), matched by the original title. Futurama (79): 34 fr labels. The X-Files (1): left, Annuséries writes its titles in title case with part marks ("Coeurs de Tissu", "Zone 51 (1/2)"), against the sentence case on Wikidata.
- **German character names (2026-12-08):** `_scripts/synchronkartei-names.mjs <series QIDs>` reads the Deutsche Synchronkartei's series page (P4834): a dubbed role that is a character's en label or alias (or its two name parts swapped) gives the de label, on items and in the waiting character CREATEs of the same franchise (by the block's P1441 / P8345). Renamed characters (Jimmy Kudo, Ruffy): the join on the original voice actor (`--voice-only`) was tried and dropped (dry run 2026-12-08: 12 matches, most wrong, e.g. Soi Fon => "Cirucci Thunderwitch", Yhwach => "Zangetsu": a voice actor speaks several roles, the page lists only some); the fan wikis' language editions (`fandom-langlinks-names.mjs`) give these names exactly.
- **No size splitting (Trummler, 2026-12-08):** one file per thematic batch, however long; Sesame Street's nine CREATE parts are one file again, and the generators (sesame-episodes, fandom-episodes, pokemon-episodes-all, mc-blocks-items-create) write one file.
- **Italian episode titles (2026-12-08):** `_scripts/animeclick-episode-labels.mjs <series QID> <AnimeClick path> [--file]` (AnimeClick.it answers scripts with 403: a saved copy of the page), by the overall number, a season only where both count it alike. My Hero Academia: 169 it labels; the season 8 finale's title holds a `|` (`_Hand_Edits.md`).
- **Episode titles from Wikipedia's episode lists (2026-12-08):** `_scripts/wiki-episode-labels.mjs <fr|it|es> <series QID> <pages[@season]>` (`frwiki-episode-labels.mjs` is its French-only first form). French, Italian and Spanish Wikipedia give the Japanese title beside the local one ({{Épisode anime}}, {{Episodio Anime}}, {{EpisodiosAnime}} with Spain = es and Latin America = es-419); the match is by the ja label first, by the number only where numbers agree on 80 %. Traps: frwiki writes ordinals as templates (`{{1re|partie}}`: dropped, every two-parter of Detective Conan came out twice); Conan's frwiki pages append the manga files ("(files : 62-67/tome : 7)"); a Japanese title the pages give twice matches nothing. French: 2,838 labels over eight anime (`labels/2026-12-08_wiki-episode-labels-fr`); Dr. Stone and JoJo use another template. Italian: 3,102 over fifteen (`labels/2026-12-08_wiki-episode-labels-it`; TV and home video title in one field "A / B" => label + alias; MHA left to the AnimeClick batch). French round 2 (2026-12-10, `done/French_Episode_Titles_Anime_2.md`: Crunchyroll and ADN have the official titles but no original beside them, so frwiki stays the matchable source): Kuroko 49, Reborn! 180, Slam Dunk 96, Vinland Saga 63, Kingdom 143 => `labels/2026-12-10_wiki-episode-labels-fr-2` (531); FMA: Brotherhood (no list page with the template), Dr. Stone (other template) and Jujutsu Kaisen (titles repeated, "L'arène 1 de Tokyo (1)" …) gave nothing. Spanish: Dragon Ball, Detective Conan, Inuyasha, Yu Yu Hakusho only (the other eswiki lists use {{Lista de episodios}} with English titles), es and es-419 apart; the broadcast parts of a special ("(I, II, III y IV)") stripped.
- **Story arcs, other franchises (2026-12-10, `done/Story_Arcs_Sources_Anime_Manga.md`):** official sites rarely list arcs (single 編 on season or film pages); the fan wikis do, one page per arc with an infobox. `_scripts/fandom-story-arcs.mjs <wiki> <Category:…>` reads the arc category (infobox ranges, ja name from the box or the lead's {{Nihongo}}/{{jap}}/{{Japanese}} with Ruby/Furigana stripped, saga, prev/next, langlinks) => `_data/arcs/<wiki>.json`. Read: MHA 37 (3 sagas; the Vigilantes arcs mixed in), JJK 10, Demon Slayer 14 (titles unofficial per the wiki), HxH 8, Dr. Stone 15 (6 sagas), Black Clover 11, Reborn 10, Gintama 67, Fairy Tail 29 (incl. 100 Years Quest), AoT 30 (manga ranges for 19), Kenshin 10, Dragon Ball 80 sagas (several series), Naruto 82 (no ranges in the boxes). No arc of these franchises is on Wikidata. Next: CREATE per franchise as for One Piece.
- **Arc items, seven franchises (2026-12-10):** `_scripts/fandom-arc-creates.mjs <wiki>` turns `_data/arcs/<wiki>.json` into CREATEs (backlog `<date>_<wiki>-arcs-create`): label from the box name, ja 編 name with a ja description, labels in every interlanguage-linked language with a description template (de fr es it pl pt ru ca), P31 story arc, P179 manga with the place among the top-level arcs, P179 anime where the box has episodes, fan wiki IDs; reference the arc page (oldid). Sagas named in the boxes become items too (Dr. Stone 6, MHA 3). `--links` after import: P361 saga or enclosing arc (smallest arc of the same work holding its chapters, e.g. Demon Slayer Infinity Castle in Final Battle, Reborn Choice in Future) with the place, P155/P156 from prev/next. Settings per wiki in CFG: HxH without episodes (the boxes mix 1999 and 2011 numbering), MHA's Vigilantes arcs on the spin-off's items, JJK's Cursed Child Arc left out (it is all of Jujutsu Kaisen 0). JJK 8, Demon Slayer 13, HxH 7, Dr. Stone 20, MHA 37, Black Clover 11, Reborn 10 = 105 CREATE (Black Clover's unnamed 11th arc left out; numbered ru/pl titles such as "Арка 7" not used as labels); generated as `*-arcs-create_PRE7` with the links in the POST7 placeholder, briefly held (2026-12-10): one source per franchise only. Released the same day without the level above the arcs (Trummler: a wrong arc costs a description fix, a wrong saga a deletion): 97 arc CREATEs as `*-arcs-create_PRE7`; the Dr. Stone (6) and MHA (3) sagas and Demon Slayer's Final Battle Arc wait in `backlog/*-held.txt` (split by `_scripts/split-held-creates.mjs`). `_scripts/fandom-arc-xcheck.mjs` compares the ranges with the linked language editions (`_data/arcs/xcheck.md`); it found spans with gaps folded into one min–max (JJK Death Painting "22–24, 30", Reborn Daily Life "1–19, 27–33, 66–73": now kept as parts) and language links to templates, missing pages or the wrong arc (now only links that link back). The held items, and any boundary fixes for the arcs, after the answer to `Prompts/Arc_Divisions_Seven_Franchises.md`. PRE7 imported the same day: `2026-12-10_arcs-links.txt` released (158 lines, six wikis: P155/P156 from the boxes, P361 enclosing arc; an anime-only arc inside a manga arc gets P361 without a place); `2026-12-10_gintama-arcs-links.txt` released too (123 lines); Black Clover's boxes have no prev/next, nothing to link. Kenshin released as `kenshin-arcs-create_PRE7` (9 arcs: Tokyo, Kyōto, Jinchū with Remembrances inside, 5 anime-only; the manga arcs' anime field mixes the 1996 and 2023 counts, so CFG sets the 1996 spans; Hokkaido is a manga of its own), links in the POST7 placeholder. Reader fixes the same day: "(19 in total)", "(9 chapters)", "+ 1 side story", "+ 2 specials" no longer count as numbers; the wiki's {{Unofficial name}} / {{Unofficial translation}} recorded as `unofficial`. One Piece POST3 released as `2026-12-10_one-piece-episode-arcs.txt` (1,141 episodes P361 their fan arc, episode 4 in both Romance Dawn and Orange Town as the wiki has it; the 20 official arcs chained P155/P156). Gintama released too (2026-12-10, `gintama-arcs-create_PRE7`, 67 arcs, 28 ja 篇 names: a jname without 篇 is no name; episode links to OVAs/specials/films no longer count, so Love Potion has chapters only). Attack on Titan released as `attackontitan-arcs-create_PRE7` (12): the manga's arcs and the anime's own division as items of their own (P179 manga or anime series, each with its place; same en label "Marley arc" told apart by the description); arcs whose name the wiki flags {{Unofficial name}} are held (104th Training Corps, Clash of the Titans, Return to Shiganshina, War for Paradis, anime 2nd season on: rerun with `hold` off once a second source names them); the Before the Fall and Lost Girls arcs left out (spin-offs, their own chapter count). The anime's season-1 arcs are official: the episode titles carry them as subtitles (初陣 ―トロスト区攻防戦①―, "First Battle: The Struggle for Trost, Part 1"); the PRE7 batch was edited before import so that ja label = the subtitle's name (シガンシナ陥落, 人類の再起, トロスト区攻防戦, 反撃前夜, 第57回壁外調査, ストヘス区急襲), the wiki's form with 編 an alias, the English subtitle an en alias (kept in the CFG as `official`, so a rerun gives the same batch). From season 2 on there are no such subtitles, which is where the wiki flags its names as unofficial. After import: `node _scripts/fandom-arc-adaptation.mjs attackontitan` (anime arc P144 the manga arcs it adapts: anime arc page => its episodes' "Manga chapters" => chapter numbers against the manga arcs' ranges; an arc counts with a quarter of the chapters or more, so flashback chapters drop out). A dry run before import gave the expected picture (S1 subtitle arcs => Prologue/104th/Wall Sealing/Female Titan; season arcs => their manga namesakes). Fairy Tail released as `fairytail-arcs-create_PRE7` (27: main series 20 incl. 3 anime-only, 100 Years Quest 6 on its own manga Q55919001 and anime Q124817637, Zerø on Fairy Tail Zero Q21780560 with the main anime's episodes 266–275; Re:Fantasia left out; the reader no longer reads "100" in "100 Years Quest" or "FT100YQ" as a number). Next in line: Naruto (boxes without ranges: another source), Bleach (no arc pages: the wiki orders the story by events such as Ryoka Invasion, not usable), Dragon Ball (after the saga-scheme answer), Bleach and One Piece-sized wikis not yet read. 
- **Debut rerun after the class-filter fix (2026-12-10):** dry run over all `fandom-game-debuts.mjs` keys: new hits only for Persona (4), Doctor Who (2), CSI (2, with wiki IDs), Marvel (28, incl. MCU and Lego versions by their Earth number); batches `2026-12-10_{persona,doctorwho,csi,marvel}-wiki-debuts` released after a label check of every pair.
- **Arc cross-check answer (2026-12-10, `Prompts/Arc_Divisions_Seven_Franchises.md`):** second sources for the held levels: Demon Slayer's Final Battle Arc (French fan wiki: Arc de la Bataille Finale, ch. 140–205, over Infinity Castle 140–183 and Sunrise Countdown 184–205, the same boundaries as the English wiki, so the 137/140 question is settled); MHA's 3 sagas (Spanish fan wiki, same arcs in each); Dr. Stone's sagas (French fan wiki has 5: it puts the Moon Mission Arc into The Truth of the Petrification and has no Stone to Space, which stays in `backlog/2026-12-10_dr-stone-stone-to-space-held.txt`). Released as `sagas-final-battle-create_PRE8` (9, imported) and `2026-12-10_arcs-links-sagas.txt` (P361 into sagas / Final Battle, Hashira Training <=> Final Battle in the manga chain; no released line went stale). Boundary differences left as they are (French wiki vs English: Mugen Train 54–69/54–66, Entertainment District 70–99/67–97, Swordsmith 100–127/98–127; no third source). Official sources found by the answer: Black Clover's anime site names the arcs (魔法騎士団入団編 …), Reborn's DVD boxes give 未来チョイス編 ep. 154–177 and 未来決戦編 190–203 (as the wiki), Nicopedia gives Gintama ranges in one count.
- **Character readers for more wikis (2026-12-10, open):** `fandom-characters.mjs` now knows each wiki's box (TPL map: Demon Slayer "Character", HxH "Hunterpedia:Character", Gintama "Character Box", Kenshin "Characters", Fairy Tail "Character Template (Fairy Tail)", default Infobox character / Character Infobox) and field names (kana, jname, rname, ename, mangadebut, lesson, episode …); `fandom-characters-create.mjs` has CFG for kimetsu-no-yaiba, dr-stone, myheroacademia, reborn, kenshin (humans only get a species class). The reading run (kimetsu-no-yaiba, dr-stone, kenshin, reborn, myheroacademia, Category:Characters) was stopped for the evening sync: dr-stone.json and kenshin.json are written (check the stats, generate and read the CREATEs); kimetsu-no-yaiba wrote nothing (rerun, it also needs the {{Small|…}} fix), reborn and myheroacademia not reached. The language back-link checks are slow: one wiki at a time.
- **Wiki ID sweep (2026-12-10, `_scripts/fandom-id-sweep.mjs <wiki> <work QID>…`):** characters of the works without the fan wiki's P6262 get it where the wiki has a page under their en label or alias that is no redirect, sits in a category with "character" in its name, and is taken by no other item (one page, one item). Naruto (manga, anime, franchise): 331 IDs (`2026-12-10_naruto-character-wiki-ids-sweep.txt`; the items from the November databook CREATEs had none; 25 sampled, all right; 5 left out as doubtful: two Kosuke, two Manda, Baku/Baku (Anbu)). Other franchises (`2026-12-10_character-wiki-ids-sweep.txt`, 18): Kenshin 16 (main cast items without the ID, wiki titles family name first), Demon Slayer 1, Reborn 1; Kuroko 2 already in the poll batch; JJK, Dr. Stone, Black Clover, Fairy Tail none missing. AoT: the 160 items without the ID are unnamed minor characters ("Merchant", "Reiner's aunt") with no wiki page of their own: nothing to add. (Rerun after a fix for categories cut off at 500 per request: same result.)
- **Poll answer (2026-12-10, `Prompts/Popularity_Poll_Full_Results.md`):** read by `fandom-popularity-polls.mjs`: Kuroko (`kurokonobasuke Popularity_polls --merge-poll="From 11 to 100=3rd poll"`, special awards skipped: 3 polls, 77 characters, 70 with item), AoT (First poll humans/Titans + Fourth: 48, 47 with item, Wall Titan none), Naruto polls 1–7 + Databook + 10th anniversary from the French wiki (`--lang=fr`, pages matched through their English language link; jutsu polls skipped: 103, 92 with item; left: Kishimoto, animals, teams, Amaru). New reader options `--merge-poll`, `--lang`. 23 wiki IDs found by name (6 Kuroko, 17 Naruto items created earlier without the ID): `2026-12-10_poll-characters-wiki-ids.txt`. Not usable from the answer: Demon Slayer/Haikyu!! only on news or ranking sites (top 30–45), Fairy Tail top 3, Dragon Ball 1993 truncated, JoJo has no official poll, Bleach 5–10 not found, HxH 3 polls top 4 only.
- **Black Clover anime arcs (2026-12-10):** the anime site (bclover.jp/season1/diagram/1–12.php, names as image alt texts, episode ranges as text) divides the anime into 12 arcs: 魔法騎士団入団編 1–10, 魔宮攻略編 11–19, 「白夜の魔眼」王都襲来編 20–27, 「白夜の魔眼」邂逅編 28–37, 海底神殿編 38–50, 魔女の森編 51–65, 王選騎士団編 66–84, 「白夜の魔眼」討伐編 85–94, エルフ転生編 95–112, 影の王宮編 113–127, ハート王国修業編 128–157, ハート王国共闘編 158–170. `2026-12-10_blackclover-arcs-official-ja-names.txt` takes the anime site's names as ja labels for the three that differ (the wiki's forms as aliases; 王選 beside the manga's 王撰 as alias). Open, for a decision with Trummler: the anime's own division differs from the wiki's (boundaries 1–10 vs 1–13 …; 討伐編, 影の王宮編, ハート王国修業編 have no wiki arc of their own, the wiki's Royal Knights/Elf Reincarnation span them): either the official episode ranges as qualifiers on the existing items' anime P179 plus three anime-only items, or an anime scheme of its own as with AoT.
- **Official Japanese arc names (2026-12-10, `Prompts/Official_Arc_Names_Japanese.md`):** `2026-12-10_arcs-official-ja-names.txt` (21 arcs): ja label = official name, the fan wiki's form an alias, ja description where missing. Gintama from the official 長編一覧 (anime-gintama.com/series/, 31 names, checked by fetching the page: スタンド温泉篇, 地雷亜篇, 恒道館篇, 人気投票篇 differ from or add to the wiki), Fairy Tail from Kodansha's 20th-anniversary history and the anime site (鉄の森編 … 冥府の門編), MHA (ヴィランアカデミア編, エンデヴァー事務所インターン編, 全面戦争編), Dr. Stone (大航海編, 宝島編), AoT 序章, Kenshin 京都編. Not used: names an official site gives for several fan arcs at once (Dr. Stone 村編 over three arcs).
- **Links for AoT, Fairy Tail, Black Clover (2026-12-10, after their PRE7 import):** `2026-12-10_arcs-links-aot-fairytail-blackclover.txt` (134 chain qualifiers, 6 P144): Fairy Tail's anime chain runs Tartaros => Zerø => Avatar (the main anime aired Zerø as episodes 266–275) and takes in the three anime-only arcs; 100 Years Quest has its own manga and anime chains; Black Clover gets chains for the first time (its boxes had no prev/next). AoT: the manga chain stops at The Female Titan arc and the anime chain at Assault on Stohess, because 8 arcs are held as the wiki's own names (second source: `Prompts/Arc_Divisions_Attack_on_Titan.md`); P144 only where an item's arc holds a third of the episodes' chapters or more (Fall of Shiganshina => Prologue, Trost => Wall Sealing, Eve/57th/Stohess => Female Titan, Marley => Marley); Humanity's Comeback waits for the held 104th Training Corps arc.
- **Demon Slayer, Reborn!, MHA characters (2026-12-11):** after the reader fix: Demon Slayer 154 boxes (63 with item), Reborn 217 (165), MHA 464 (288). `characters-create-ds-reborn-mha` (101 CREATE: 76 + 6 + 19) and `character-wiki-ids-ds-mha` (35). By hand: Reborn's 7 group pages (Arachide Brothers, Bloody Twins, the student groups) and MHA's "Gang Orca's Sidekicks" dropped (groups, not characters; a group item would be Q14514600 if ever wanted); the two Spider Demon children labelled as the existing parents ("Spider Demon (Son)", "(Daughter)", ru from the ru wiki titles); 竈門 カナタ closed up; Yatsu's box kanji "やっ, 奴" dropped; Nomu (Chainsaw) with a specific description. The ja-name ID match tied Nomu (U.S.J.) and Nomu (Hosu) to the general Nomu item (Q142103279): dropped; those two individual Nomu still have neither item nor CREATE (leftover).
- **Character reader speed (2026-12-11):** `fandom-characters.mjs` checked each language link with one request per character and language; Demon Slayer (about 20 editions) ran past its 50-minute timeout and wrote nothing. Now one request per language and 50 titles (normalized/redirected titles mapped back), and 20 pages per content request (40 × 20 languages overran `lllimit=500` without continue). Black Clover rerun: identical JSON, 13 s.
- **POSTs after PRE1/PRE2 (2026-12-11):** `blackclover-anime-arcs-order` (影の王宮編 <=> ハート王国修業編 in the anime chain; the --links rerun changed nothing else). `attackontitan-arcs-links-2` (29: 24 chain qualifiers through the eight new arcs, 5 P144 incl. Humanity's Comeback => 104th Training Corps and War for Paradis (Anime) => War for Paradis); no stale qualifiers, the 12-10 chains had gaps at the held arcs rather than skips. WDQS needed about an hour to see all PRE2 items.
- **Gintama against Mangapedia (2026-12-11, from the Arc_Sources B answer):** mangapedia.com's Gintama page (plain HTML, read here) lists 20 long arcs with chapters. 17 match wiki arcs: 12 with the same range, 5 differ at the end by 1–2 chapters (Umibozu 63/64, Benizakura 97/98, Yoshiwara 228/229, Four Devas 309/311, Beam Sword 402–409 / 403–410: added as point 7 to `optional/Arc_Boundaries_Disputed.md`, descriptions unchanged). Three wiki arcs lacked a ja name there: `labels/2026-12-11_gintama-arcs-ja-mangapedia` (Kaientai 快援隊篇, Dekobokko 男女逆転篇 with ja descriptions; Stray Cat keeps the wiki's ホウイチ篇, かぶき町野良猫篇 as alias). ニコニコ大百科 and アニヲタWiki refuse scripts here (fetch failed / 403); Crunchyroll's guides also drop the connection for WebFetch, so those stay with Deep Research.
- **YuYu Hakusho arcs (2026-12-11, first work settled by the Arc_Sources round):** four arcs, the same in five sources: Pierrot's 25th-anniversary Blu-ray boxes (official, read here: 霊界探偵編 1–26, 暗黒武術会編 27–66, 仙水編 67–94, 魔界編 95–112), the English fan wiki's saga categories (chapters 1–51, 52–112, 113–153, 154–175; episodes 1–25, 26–66, 67–94, 95–112), the Spanish fan wiki's saga boxes (the same numbers), AbemaTV's season tabs and TheTVDB (per the answers). Episodes by the official boxes (26 into the first arc), chapters by both wikis. `yuyuhakusho-arcs-create_PRE3` (4: en/ja/es labels, P179 manga + anime with places, P6262 en + es); POST3: the order qualifiers.
- **MADB staff, round after PRE9 (2026-12-11):** `madb-episode-staff.mjs` over the 20 series once WDQS saw all 80 new persons (its servers disagreed for 15 minutes: 66, 20, 0, then 80 of 80) => `madb-episode-staff` 791 (1,374 minus 583 statements already imported on 12-10, compared without references), `madb-episode-ids` 61, `madb-episode-titles-ja` 100 + 4 fixes. MADB writes readings in brackets ("雑魚[ザコ]", "標的[ターゲット]") and brackets some whole titles: the script now drops both; the 4 HxH titles imported on 12-10 with readings get their label fixed in the same batch.
- **Arc sources, three parallel variants (2026-12-11, `Prompts/done/Arc_Sources_A_Ledger.md`, `_B_CrossWork`, `_C_Consensus`; same 20 works):**
  - **A (ledger per work, 33k chars):** 14 new sources over 10 works, 10 works "none found". It found a multi-work source family by itself: Crunchyroll's news watch-order guides (Naruto/Shippuden/Boruto, Fairy Tail, JJK, MHA, Dr. Stone, Sailor Moon: arc names with episode ranges; editorial, not official names: the German AoT guide says so). Official finds: Pierrot's YYH 25th-anniversary Blu-ray boxes (霊界探偵編 1–26, 暗黒武術会編 27–66, 仙水編 67–94, 魔界編 95–112, read here by script), AbemaTV's arc-named season tabs (Inuyasha 5, YYH 4), Toei's Sailor Moon R page; fan: Spanish Sailor Moon (17 sagas) and Vinland Saga wikis.
  - **B (multi-work sources, 71k chars):** 7 sources checked against all 20 works (Namuwiki, TheTVDB, アニヲタWiki, ニコニコ大百科, マンガペディア, 萌娘百科, Anime Filler List) + 5 partial (Bangumi, Crunchyroll series pages, ANN, U-NEXT, dアニメストア). About half of the 140 cells "not opened": the matrix is beyond one run's browse budget (prompt arithmetic). Confirmed ranges: Namuwiki 5 works, TheTVDB 5 (arc-named seasons: Bleach, YYH, Shippuden, Inuyasha, Dr. Stone), アニヲタ 4, ニコニコ 2, マンガペディア Gintama (死神篇 463–469 …). It missed the Crunchyroll guides A found; A missed B's Bleach/HxH/Gintama sources: complementary.
  - **C (consensus per work, 68k chars):** 0 of 20 settled. It opened the English fan wiki of every work (the prompt told it to count that as one source; it should have been given inline) and read "complete boundaries" strictly; three sources per work is beyond the budget (about 2 opens per work). Useful leftovers: Pony Canyon's Reborn DVD lineup, Spanish YYH wiki sagas with ranges, the Inuyasha wiki's statement that it has no arc list, HxH Chinese wiki's arc chapter ranges.
  - **Reachability here:** pierrot.jp, アニヲタWiki, Bangumi, Toei lineup, TheTVDB, Namuwiki answer scripts; Crunchyroll and AbemaTV refuse curl (time out), ニコニコ timed out once.
  - **Next:** YYH arcs (official boxes + Spanish wiki + AbemaTV + TheTVDB agree on four), Crunchyroll guides via WebFetch as a further source for the anime chains, Gintama with マンガペディア.
- **Dragon Ball saga answer (2026-12-11, `Prompts/done/Dragon_Ball_Saga_Schemes.md`):** 14 schemes. Official: Shueisha's site names Super's 編 by volume only (破壊神ビルス編 … スーパーヒーロー編), the Full Color edition 少年編 / ピッコロ大魔王編 / サイヤ人編 … without chapters, Toei's broadcast groupings (DB 5, Z 12 by episodes), Funimation's sagas (DB 9, Z 20+), Funimation season boxes, Italian Anime Comics. Fan: Kanzenshuu (the cleanest spine: macro arcs with chapters and episodes, anime-only arcs marked: DB 10, Z 9, GT 4, Super 6), the four Fandom wikis, Nicopedia. Consensus on the macro arcs is high (Z hinges at ep. 35/36, 107/108, 194/195, 219/220; GT and Super agree everywhere); sub-sagas differ by distributor. Model: macro arcs (Kanzenshuu's ranges, en names) with the Funimation / fan-wiki sagas as P361 parts later; labels wait for `Dragon_Ball_Official_Arc_Names.md` (Shueisha's 編 per edition with chapters), so the DB arc items stay unbuilt until then. Already on Wikidata (match first, no duplicates): Q40890314 Son Goku Saga, Q12399462 Red Ribbon Army Saga, Q13194778 Piccolo Saga, Q79370372 Frieza Saga, Q97195498 Cell Saga.
- **Italian episode titles, part 1 answer (2026-12-11, `Prompts/done/Italian_Episode_Titles_Anime_1.md`):** itwiki is the only complete source (Mediaset Infinity and Crunchyroll show rows only after login or partly); its lists were already read on 2026-12-08 (One Piece 1,068, Fairy Tail 227, Conan 185, HxH 153, DB 146 …). Bleach (Q5362638, 16 season pages) and Yu Yu Hakusho (Q286950) were not in that run: dry runs give 356 and 96 labels (Bleach numbers agree 341/350, 8 entries unmatched; YYH 103/106) => `labels/2026-12-11_wiki-episode-labels-it-2` (452, preflight clean). Part 2 (optional/) is not worth a run.
- **Bleach anime arcs in the episode boxes (2026-12-11, scan only):** the fan wiki's {{Bleach Wiki:Episode Template}} has an `arc` field: Agent of the Shinigami 1–20, Soul Society: The Sneak Entry 21–41, The Rescue 42–63, The Bount 64–91, Bount Assault on Soul Society 92–109, The Arrancar 110–143, Hueco Mundo Part 1 144–167, The New Captain Shūsuke Amagai 168–189, Hueco Mundo Part 2 190–203, Turn Back The Pendulum 206–212, The Fake Karakura Town 215–222, Zanpakutō Unknown Tales 230–255, Beast Swords 256–265, Fake Karakura Town Part 2 266–316 (with gaps marked None), Gotei 13 Invading Army 317–342, The Lost Substitute Shinigami 343–366 (the anime's season names). Waits for `Arc_Divisions_Naruto_Bleach.md` (manga arcs and a second source).
- **Kenshin characters (2026-12-11):** reader with {{Charabox}} ("Act n" chapters); 145 CREATE, released together with Dr. Stone's one (Alabaster, anime-only) as `characters-create-kenshin-drstone` (146). By hand: the 14 historical figures of the wiki's Category:Historical Figures get P1074 to the real person (by jawiki/enwiki sitelink; Ikumatsu => Kido Matsuko, Katsura Kogorō => Kido Takayoshi), three without kanji get the real person's ja name; Shirojō's box says 黒尉 (Kurojō's), its lead 白尉; Hiko Seijūrō XIII (box kanji 比古清拾郎拾参代) is Q2550814, not a CREATE. The ja-name ID matches hit the Restoration pages (a separate continuity) and Hiko I: dropped, `kenshin-character-wiki-ids` keeps 5.
- **AoT held arcs released (2026-12-11, `Prompts/done/Arc_Divisions_Attack_on_Titan.md`):** the Spanish fan wiki (shingeki-no-kyojin.fandom.com/es, Arcos argumentales) has the same nine manga arcs (104th Training Corps 15–18, Clash of the Titans 35–50, Return to Shiganshina 70–90, War for Paradis 107–139) and the same anime arcs after season 1 (Clash 26–37, Royal Government 38–48, Return to Shiganshina 49–59, War for Paradis 69–94); boundaries differ by one at most. Crunchyroll's watch-order guide confirms the season-1 subtitle arcs and uses Royal Government and Return to Shiganshina for the anime too (its German guide says only season 1's names are official). `attackontitan-arcs-create_PRE2` (8); the `hold` for {{Unofficial name}} is gone from the CFG. POST2 placeholder: links and P144 after import.
- **Seven parallel Deep Research runs (2026-12-11, Trummler's stress test: 7 at once instead of 3, root then `optional/` alphabetically):** five came back good (Dragon_Ball_Official_Arc_Names, Arc_Sources_2A, Arc_Boundaries_Disputed, Arc_Divisions_Naruto_Bleach, Italian_Episode_Titles_Anime_2, the last of the seven), 2B mediocre, and First_Appearances part 19 failed (8 of 45 characters checked, 37 pages never opened). The failure follows prompt size rather than order (earlier parts held about 15 characters, part 19 had 45; the last run started was among the good ones): no sign that parallel load costs quality. Test: the 40 open characters as three prompts (`First_Appearances_Video_Game_Characters_20a/b/c`, 13–14 each) in one session; if they come back full, size was the cause.
- **subculview.com (2026-12-11, `_scripts/subculview-arcs.mjs` => `_data/arcs/subculview.json`):** a Japanese guide site with a manga/anime table per work (arc, chapters, anime, episodes; plain HTML) for kingdom, frieren, hunterhunter, kagurabachi, berserk, heroaca, shingeki, bleach, kimetsu, jujutsu. Used as a second or third source for arc boundaries: it confirms the English wikis' ranges for Demon Slayer, AoT and MHA (no change), and puts HxH episode 59 in Greed Island as the fan wiki does (VAP alone: Phantom Troupe).
- **Arc boundaries settled (2026-12-11, from Arc_Boundaries_Disputed and 2A):** Gintama: five arcs' en/ja descriptions set to Mangapedia's and Nicopedia's ranges (`gintama-arc-boundaries`); HxH 2011 anime: the six arcs get P179 Q70209136 with order and chain, refs to VAP's DVD pages (`hunterxhunter-anime-arcs`; Shift_JIS pages); Dr. Stone: *Stone to Space* (終決章, the WSJ heading of chapter 212) as a saga, `dr-stone-stone-to-space-saga_PRE1` with the Moon Mission saga's P361 as POST1; Reborn: Pony Canyon's boxes confirm the ranges, only Arcobaleno 141 (wiki) / 142 (Pony Canyon) stays open.
- **Bleach (2026-12-11):** Pierrot's 16 篇 are the anime's seasons, which have items: ja labels and descriptions with the episode ranges for them (`labels/bleach-season-ja-names`, 64 lines), not new arcs. The manga's five arcs (死神代行篇 … 千年血戦篇; subculview, Pierrot, bleach-anime.com) as CREATE `bleach-manga-arcs-create_PRE2`; their chain waits as POST2.
- **Sailor Moon Crystal (2026-12-11):** the three seasons' official names (ダーク・キングダム編, ブラック・ムーン編, デス・バスターズ編, sailormoon-official crystal pages) as ja labels with the Act ranges (`labels/sailor-moon-crystal-season-ja-names`).
- **Naruto arcs (2026-12-11):** 73 CREATEs plus two existing items (the prologue, Kakashi Gaiden); ranges from the arc pages' summaries, checked against Crunchyroll's guide and the French wiki. Details in `anime/Naruto.md`, *Story arcs*. The generator now takes per-arc chapter and split-episode overrides, labels without the wiki's "(Arc)", and an enclosing arc only where the episodes lie inside one of its parts (a filler between two parts of a canon arc is not inside it).
- **Mario and Zelda, all characters (2026-12-11):** Mario 2,154 CREATEs + 5 IDs released; Zelda 1,842 CREATEs (released after dupsearch, which found Captain Keeta and King Dorephan already on items, and a clean preflight; Zelda Wiki IDs checked separately, as the preflight reads only P6262) + 103 IDs, with the names read again (the first reader had mixed quotes and the category text into labels; also in the 2026-11-29 import: `zelda-names-fix`, 17 labels, and 27 ja labels *nomenclature* as a hand edit). Details in `gaming/Super_Mario.md`, `gaming/The_Legend_of_Zelda.md`.
- **Dragon Ball, official parts (2026-12-11, `Prompts/done/Dragon_Ball_Official_Arc_Names.md`):** only the Full Color edition divides the manga with chapters. Kanzenshuu's edition page gives the ranges (少年編 1–134, ピッコロ大魔王編 135–194, サイヤ人編 195–245, フリーザ編 246–329, 人造人間・セル編 330–420, 魔人ブウ編 421–519), the NDL's records the six Japanese names (volume titles, read here by OpenSearch). CREATE `dragon-ball-full-color-arcs-create_PRE3` (P179 the manga Q15051307 with order, refs Kanzenshuu + NDL vol. 1; en labels Kanzenshuu's translations); chain as POST3. The five existing saga items (Son Goku, Red Ribbon Army, Piccolo, Frieza, Cell) are the anime's sagas (P361 the series), not these. Kai: its seasons have items; the final part Q56345309 gets its official name ドラゴンボール改 魔人ブウ編 (`labels/dragon-ball-kai-majin-buu-ja`); the boxes' サイヤ人・フリーザ編 (1–54) and 人造人間・セル編 (55–98) group two seasons each and wait. Super's seven 編 by volume only: wait for chapter ranges (Kanzenshuu's Super pages, next).
- **Italian episode titles, part 2 answer (2026-12-11, `Prompts/done/Italian_Episode_Titles_Anime_2.md`, the last of the seven parallel runs, a good one):** itwiki has a list for 10 of the 11 series (Kingdom none; Crunchyroll and Netflix show titles without the original beside them). `wiki-episode-labels.mjs it`: Reborn! (nine season pages, numbers agree 176/194) 184, Slam Dunk 99, Dr. Stone (four season pages) 54 => `labels/2026-12-11_wiki-episode-labels-it-3` (335 after preflight). Nothing new for Jujutsu Kaisen, Kuroko, Chainsaw Man, Death Note (labelled before). Left: Vinland Saga (itwiki has no list page; only Crunchyroll shows season 1), FMA: Brotherhood (the episode items had no ja label, so the number match has nothing to check against: a ja label sweep first; FMA: Brotherhood done: `labels/2026-12-11_fmab-episode-ja-labels`, 64 from jawiki's list, MADB C12025 agrees on 54, the rest are its ruby readings and variant kanji; the Italian run follows the import), JoJo (episodes sit under the season items).
- **2A leftovers (2026-12-11):** Demon Slayer: season 1 carries 竈門炭治郎 立志編 already; season 4 (Q124624636) was described as 第三期 => `labels/demon-slayer-season-4-ja-description`. Inuyasha: inuyasha-box.com (read here) names four Blu-ray boxes 出会い編 1–44, 成長編 45–87, 七人隊編 88–127, 激闘編 128–167 (AbemaTV uses them as season tabs, 第1期 出会い編 …); they cut across Wikidata's six season items and have no English name in any source: held, as are MHA's ヒーローインターン編 (heroaca.com: from episode 73, end not given) and Naruto Shippuden's 〜の章 (see `anime/Naruto.md`).
- **JoJo episodes (2026-12-11, held since 2026-12-03):** built from jojowiki.com instead of jojo.fandom.com (clean numbers, but no ID property): `fandom-episodes.mjs jojowiki 4` => `backlog/jojowiki-episodes-create_PRE4` (190, seasons 1–5, lint 0); Steel Ball Run held. Details in `anime/JoJo.md`. The generator gained `urlBase` / `noId` (a non-Fandom MediaWiki), `epPlain` (a lone number is both counts) and `only` (a page-title filter).
- **Inuyasha: The Final Act episodes (2026-12-11):** the fan wiki counts them on from the 2000 anime (168–193); `fandom-episodes.mjs inuyashafa 6` renumbers them 1–26 on Q3728811 (`minOverall`) => `backlog/inuyashafa-episodes-create_PRE6` (26) + `POST6_inuyashafa-episodes-order`. Details in `anime/Inuyasha.md`.
- **Naruto Shippūden seasons (2026-12-11):** Aniplex's DVD series (aniplex.co.jp/naruto/tv/NN) are the anime's official division; seasons 1–12 match them exactly => ja names (`labels/naruto-shippuden-season-ja-names`) and P4908 for episodes 1–275 (`naruto-shippuden-episode-seasons`, with a misplaced episode 230 and season 12's count fixed). From season 13 the items mix itwiki's DVD-series seasons and enwiki's own: held, in `anime/Naruto.md`; Fairy Tail's nine season items have the same mix (`anime/Fairy_Tail.md`). Project chat draft: `_data/Wikidata/_new/Anime_Season_Sitelink_Conflation.md`.
- **Black Clover anime sub-arcs (2026-12-11, Trummler: sub-arcs):** `blackclover-anime-arcs_PRE1`: 「白夜の魔眼」討伐編 (ep. 85–94) P361 Royal Knights Arc, 影の王宮編 (113–127) and ハート王国修業編 (128–157) P361 Elf Reincarnation Arc (no place, as with anime-only arcs elsewhere), ja label + en/ja description only (no official English name); the official episode ranges into the en/ja descriptions of the seven wiki arcs whose anime span differs (1–10, 11–19, 28–37, 38–50, 66–94, 95–157, 158–170). POST1: the anime chain 影の王宮編 => ハート王国修業編.
- **MADB staff, next round (2026-12-11):** after the PRE4 imports the dry run rebuilt `madb-missing-staff.json` (505 names); `anilist-staff-creates.mjs` found 111 on AniList: `anime-staff-creates_PRE9` (80 CREATE, none overlapping the PRE4 ones), `anime-staff-gaps` (1), 31 reported as already there. POST9 (placeholder): the episode staff run after PRE9.
- **Jujutsu Kaisen characters (2026-12-10):** of 139 character pages with a box ("Character Infobox"), 125 already had an item with the wiki ID; 5 more found by their Japanese name in the franchise (Zen'in trio, Rika Orimoto, Yūta Okkotsu: ID only), 1 CREATE (the Meiji-era Noritoshi Kamo, 加茂憲倫; bracket worded per language through `paren`); 8 left out without a debut in a work with an item (Modulo characters). Released as `2026-12-10_jujutsu-kaisen-characters.txt`. The reader now also takes "debut"/"debutanime" fields and {{Sub|…}}; the generator takes debuts noted "(flashback)", "(Cover Only)", "(mentioned)" (two more Black Clover debuts, batch regenerated before import) and writes ID-only lines for characters matched by ja name.
- **Arc order per medium (2026-12-10, Trummler: filler arcs):** previous/next as P155/P156 qualifiers on the arc's P179 per work: the manga's chain by chapters, the anime's by episodes (a filler arc only in the anime's, the manga going straight from canon arc to canon arc); arcs inside another arc chained among their siblings. `fandom-arc-creates.mjs --links` computes the chains from the ranges instead of the boxes' prev/next (which mix both orders and in-story chronology). `2026-12-10_arcs-order-per-medium.txt` removes the 155 plain P155/P156 of the imported `arcs-links` and adds the qualifiers (276) for JJK, Demon Slayer, HxH, Dr. Stone, MHA, Reborn; the Gintama (262) and Kenshin (17) link batches were regenerated before import.
- **Black Clover characters (2026-12-10):** `_scripts/fandom-characters.mjs <wiki> <Category:…>…` reads a fan wiki's character infoboxes into `_data/characters/<wiki>.json` (names, gender, species, debut fields, language links that link back, item by wiki ID); `_scripts/fandom-characters-create.mjs <wiki>` makes CREATEs modelled on the wiki's existing items (Asta Q108935450): P31 species class (Human Q15632617, Elf Q3050815, Devil Q34315358, Dragon Q30170627; spirits, magical lifeforms, the dwarf-human without one) + manga/anime character, P21, P1441 manga citing the debut chapter (S248 + S792), anime or film, en aliases from the official English names, labels from back-linking editions, disambiguated titles with the bracket in the descriptions (Fana / Fana (elf)). Released `2026-12-10_blackclover-characters-create.txt`: 211 CREATE (225 pages, 10 with items, 4 without a debut in a work with an item: Jien Du, Bruce, two Quartet Knights characters); no item found by ja label first. Closes the poll gap (105 ranked, 10 with item).
- **Popularity polls, other franchises (2026-12-10, `done/Character_Popularity_Polls_Sources.md`):** official polls with a results page on the fan wiki: Naruto (NARUTOP99), Bleach, Dragon Ball, MHA, JJK, Black Clover, Chainsaw Man, HxH (a page per poll); Pokémon of the Year (Bulbapedia), Fire Emblem CYL (fireemblemwiki.org); news summaries only: Demon Slayer, Haikyu!!, Fairy Tail; Namuwiki only: AoT, Kuroko; Touhou has community polls only (THWiki, every character, 2003–); none found for Conan, Spy × Family, Gintama, Reborn!, JoJo, YYH, Slam Dunk, Dr. Stone, Death Note, FMA, Sailor Moon, Kingdom, KH, FF. `_scripts/fandom-popularity-polls.mjs <wiki> <page>… [--prefix=a,b] [--work=Q]` reads the rendered page (tables, numbered lists, "1. Name = votes" lines; caption rows split MHA's global poll by region) => `_data/polls/<wiki>.json`: MHA 9 + global (106 characters, 81 with item), JJK 4 (155, 100), Chainsaw Man 3 (120, 115), Dragon Ball 4 polls (2004 Kanzenban guide, 2018 V-Jump antagonists, 2018 Sports Nippon, 2021 Viz Super manga; unlinked "Goku: 6,235 points" lists read by name, a name that is a wiki page counts as its link; best-bout and Heroes card polls skipped): 47 characters, 38 with item after the released `2026-12-10_dragonball-wiki-ids-polls` (8 IDs; Goku Black left out, Zamasu's item holds it as alias); Bleach 7 of 10 (1–4, 7, 8, 10: 153 characters, 93 with item; 5 = Zanpakutō, 6 and 9 = best bouts, left out with `--skip-poll`; lines without votes read since 2026-12-10), Naruto NARUTOP99 (99, 76), Black Clover 6 (105, 9: only 10 Black Clover characters on Wikidata at all, a CREATE gap), HxH 3 (39, 17). `--work` matches the rest by label and writes their wiki IDs: `2026-12-10_fandom-wiki-ids-polls` (10).
- **Futurama debut rerun (2026-12-10):** `fandom-game-debuts.mjs` left out every work whose class label contained "series", which hit *television series episode* too; now only classes ending in series/franchise/character => 5 debuts (`2026-12-10_futurama-wiki-debuts`). Left: 6 label pages that are redirects, 3 characters not tied to Futurama on Wikidata, 2 episodes not found by label, 2 pages with two items each.
- **One Piece calendars (2026-12-10, Trummler):** 海円暦 (Age of the Sea Circle) and 天暦 (Age of Heaven), CREATE `2026-12-10_one-piece-calendars` (P31 fictional calendar Q18341292, P1080, P1441 manga + anime, P4584, P1448 ja; refs chapter 228 pp. 17–18 / chapter 203 p. 5, anime episodes 148 / 123). Names: en Viz (SBS 113: "Age of the Sea Circle", manga "Age of Kaien"), fr Kana home video ("Calendrier de l'ère océanique", "An céleste"; fan forms as aliases), es fan wiki, de Carlsen "Anno Maris" (Heaven: no German name in manga or anime => opwiki "Himmels-Kalender"). Not modelled (no property): the current years 1541 / 4131 (SBS 113 p. 49) and the epoch offset (Heaven 2590 = Sea Circle 0, opwiki `Zeitstrahl`).
- **One Piece popularity polls (2026-12-10):** `_scripts/onepiece-popularity-polls.mjs` => `_data/one-piece/popularity-polls.json` (overall table of the One Piece Wiki: 1,611 rows, 8 polls, ranks + votes; 1,012 with an item, 26 with a best rank ≤ 10, 261 ≤ 100). Matching resolves renamed fan wiki pages on both sides => `2026-12-10_one-piece-wiki-ids-renamed` (34 items: "Kozuki_Oden" => "Kouzuki_Oden" …). Wikidata model waits for Project chat (`_new/Character_Popularity_Polls.md`); other franchises via `Character_Popularity_Polls_Sources`.
- **One Piece, German episode titles (2026-12-10, Trummler's find):** opwiki.org `Episodenübersicht` + `(nach dem Zeitsprung)` (API broken, action=raw an error page, server often 522: saved HTML via `useskin=wptouch`, retried). Rows: number | German title | Japanese title + romaji | German/Japanese first broadcast | debuts. `_scripts/opwiki-episode-labels.mjs` => `labels/2026-12-10_one-piece-episode-labels-de` (654; 505 items had one already). opwiki numbers 274–312 four higher than Toei/One Piece Wiki/Wikidata (rows consistent): matched by ja title there. Skipped: "keine Ausstrahlung" (not aired in Germany), 1123+ not dubbed yet. Also writes the opwiki arcs with ranges to `_data/one-piece/opwiki-arcs.json` (45). Not used yet: the German broadcast dates and the per-episode debuts column (anime debuts).
- **Spanish character names, sources (2026-12-10, `done/Spanish_Character_Names_Anime_Sources.md`):** Doblaje Wiki (doblaje.fandom.com, Latin America => es-419) and Doblaje España Wiki (doblaje-espana.fandom.com, Spain => es) have cast tables "Personaje | Seiyū | Actor de doblaje" (rowspans: the grid parser of `jawiki-episode-staff.mjs` fits), API-readable. Match path: the row's seiyū = the character's P725 voice actor on Wikidata (only One Piece has P725 on most characters: 708 of 768), name overlap where one seiyū voices several. Not run yet (language policy: other languages later): One Piece has 634 es labels already, and es-419 identical to es is redundant (fallback), so the gain is the differing Latin American names and ~130 missing es labels.
- **Italian character names (2026-12-08):** `_scripts/genna-names.mjs <series QIDs>` reads Il mondo dei doppiatori (antoniogenna.net, P5099: roles in capitals, the original name in brackets for renamed ones) like the Synchronkartei sweep. Both sweeps skip a role with fewer words than the en label ("Gray" for Gray Fullbuster names the role, not the character).
- **Official fan books (2026-12-08):** `_scripts/manga-fanbooks-create.mjs`: the manga's character books and guidebooks as items (written work + fan book, after Q123682761), every ISBN checked against openBD (api.openbd.jp), which also gives publisher and month. 16 CREATE (`_PRE8`) + 2 existing filled; the fan wikis cite them with pages, the basis for the next height references.
- **Character names from the fan wikis' language editions (2026-12-08):** `_scripts/fandom-langlinks-names.mjs <prefixes>`: the English Fandom page links the same character's page on the de/fr/es/it edition, whose title is that edition's name (Master Roshi: de Muten Roshi, fr Kamé Sennin, es Ermitaño Tortuga, it Maestro Muten). Exact by the item's P6262; label where none (labels of waiting batches count), else alias; the language page as P6262 of its own; the waiting CREATEs in backlog/ by their P6262 line. eldoblaje.com (Spanish dubbing) answers scripts with 403.
- **Height and weight from the fan books (2026-12-08):** `_scripts/fanbook-heights.mjs <keys>` (reborn, hxh, drstone, vinland, deathnote): a box value with the book's footnote (named footnotes resolved over the page), sourced to the book item (found by ISBN) and page. Runs after `manga-fanbooks-create_PRE8` is in; Death Note 13 was on Wikidata already (work Q96676226, edition Q135404429). 2026-12-09: 101 values (`fanbook-character-heights`); Dr. Stone cites the book on every box, Reborn and Vinland Saga mostly on characters without an item.
- **More fan books (2026-12-09):** 10 from `done/Fanbook_ISBNs_Missing.md` (Bleach SOULs. and UNMASKED, Kingdom ×3, Conan 60+ to BLACK PLUS) in `manga-fanbooks-create_PRE1`; Kingdom's *Eiketsu Rekki* isn't in openBD, Hanmoto's catalogue page stands in (7th field of the row). Kuroko's *Characters Bible* was on Wikidata (Q52153484): its gaps in `kuroko-fanbook-gaps`, which also takes off the Taiwanese edition's ISBN.
- **Sesame Street names in the co-productions (2026-12-09):** `_scripts/muppet-coproduction-names.mjs`: Muppet Wiki's pages *Sesamstrasse*, *1, Rue Sésame* (tables English | local), *Barrio Sésamo* (list), *Plaza Sésamo* (es-419) and *Sesamo Apriti* (it, aliases only: the 1978 dub) => 91 lines on 29 items (`labels/sesame-coproduction-names`). Most characters had no Muppet Wiki ID: matched by en label or enwiki title within the franchise (P1441 Q155629 / P8345 Q106804572), the 16 IDs in `sesame-muppet-wiki-ids`. Traps: "(originally)" on its own line marks the name before it as old; `colspan="2"` = unchanged name; notes ("named after …", "(literally …)").
- **French and Spanish names from Wikipedia (2026-12-09):** `_scripts/wikipedia-japanese-names.mjs [--lang=fr|es] "<page>><series article>"`: {{Japonais|French|Japanese|romaji}} on frwiki's character pages (eswiki: {{Nihongo|Spanish|Japanese|romaji}} on the *Anexo:Personajes de …* pages, the reading in brackets dropped; es, since the pages don't tell Spain from Latin America), matched by the Japanese spelling to one character's ja label/alias (`franchise-characters.mjs`, shared with the cast script). fr run 2026-12-09 over 27 pages: 271 labels + 63 aliases (`labels/frwiki-japonais-names`): Fairy Tail 148, One-Punch Man 39, AoT 23, One Piece 26, Ranma 20, Hokuto no Ken 17; Dragon Ball only aliases (every character had a fr label); Jujutsu Kaisen's 280 templates match 1 of its 142 characters with a ja name (cause open); Naruto and Conan have almost no templates. es run 2026-12-09 over 8 *Anexo:Personajes de …* pages: 94 lines (`labels/eswiki-japanese-names`, `-2`); eswiki often has only Japanese + romaji in the template and the name in the heading above (`===Zenitsu Agatsuma===`): taken where no blank line lies between and every word of the name is in the romaji (keeps out group headings such as *Familia Ubuyashiki*, *Gyutaro y Daki*). The class check (subclass of fictional character) runs in chunks: within the franchise query it gave 502 for Dragon Ball.
- **Official Japanese cast (2026-12-09):** `_scripts/official-cast.mjs "<url>><anime QID>"`: P725 + P407 Q5287 (the qualifier 688 of One Piece's P725 carry) referenced to the official cast page. No layout parsing: text pieces in page order, a character's ja name followed by one human's ja name is a pair. JavaScript-built pages (jujutsukaisen.jp, shingeki.tv/final) give nothing; Toei's static One Piece page only the Straw Hats.
- **Episode staff (2026-12-09):** `done/Anime_Episode_Staff_Sources.md`: no studio publishes one table for a whole series (Sunrise's *Inuyasha: The Final Act* only); Japanese Wikipedia's anime articles have per-episode tables with 脚本 / 絵コンテ / 演出 / 作画監督 (the research couldn't open them whole, a script reads the wikitext). Next: a jawiki reader matched by episode number and ja title, persons by ja label. The tables are `{{エピソードリスト/base/header}}` (Aux0… named 脚本, 絵コンテ, 演出, 作画監督 …) and one `{{エピソードリスト/base}}` per episode, with `AuxnRowSpan` (Dr. Stone's screenwriter over 24 episodes) and `AuxnColSpan` (絵コンテ and 演出 by one person); several names in `{{hlist-comma|…}}`, many unlinked. Properties: 脚本 => P58 (586 anime episodes have one), 絵コンテ => P3275 storyboard artist (3), 演出 => P57 (399), 作画監督 => P6942 animator + P3831 Q779815 (ja label 作画監督; the pairing P6942's own example shows; on Wikidata so far split P57 32 / P3092 25 / P6942 18), 総作画監督 => P6942 + P3831 Q136445335. Reader: `_scripts/jawiki-episode-staff.mjs "<jawiki page>><series QID>"`: RowSpan carried down, ColSpan across; episodes by ja title, an English subtitle ("STONE WORLD") by the en label, which also yields the official ja title as label where Wikidata has none or a katakana transcription ("ストーン ワールド", kept as alias; `jawiki-episode-titles-ja`); persons by their jawiki link, unlinked ones only by a ja label exactly one human with an animation/directing/writing occupation holds. 作画監督 stays out. Dr. Stone test: 91 of 100 rows matched, 304 statements with the animation directors. 34 series carry the template (scan of all anime series with 10+ episode items and a jawiki article); the long ones (One Piece, Conan, Bleach, Naruto, Pokémon 1997, Kuroko) have no per-episode staff on jawiki at all. Full run 2026-12-09: 2,539 statements (P6942 1,157, P58 555, P3275 539, P57 288; `jawiki-episode-staff`), 373 persons, spot check of the 12 most frequent + 26 random all fitting; 45 ja title lines (`labels/jawiki-episode-titles-ja`). Poor title matches, to look into: Kaguya-sama 0 of 51, Oshi no Ko 0 of 39, Isekai Quartet 0, Takagi-san 6 of 115, Mushoku Tensei 1 of 67, KonoSuba 2 of 50, Index 23 of 78; Love Live! Superstar!! 0 rows (another table form); Maison Ikkoku, Prism Rondo, Maniac: episode items without ja labels. Fixed the same day: references stripped from titles and staff cells ({{R}}, {{Sfnp}}), segments joined (Kaguya-sama's TitleA…D, Takagi-san's `!INVISIBLE` rows) as Wikidata's "A / B / C", {{Ruby}} / {{jbr}} / {{wbr}} to the base text, Wikidata's furigana in square brackets ignored, 【】 ignored, `Chapter` heading rows no longer use up a RowSpan; rerun => `jawiki-episode-staff-2` (only lines not in the first batch). Namesakes caught afterwards (7 persons, 32 lines taken out of both batches): plain "writer" in the occupation filter let a children's author, two writers and two singer-songwriters in, and jawiki links pointed to a politician and the singer 山本彩; now a linked person must fit by occupation too (or have none), and "writer" is out (the first batch was not yet queued). 2026-12-10: two more namesakes by birth date (佐々木守, screenwriter who died 2006, as a 2020 animation director; 村上勉, an illustrator born 1943, as a 2021 episode director), 5 lines out; 平田敏夫 (1938-2014) on Death Note 2007 is right. Coverage then: Bleach, One Piece, Naruto, YuYu Hakusho, HxH, MHA, Kuroko had 0 directors/writers on their episodes; Futurama and X-Files mostly done. Of the fan wikis only the One Piece Wiki's box names staff: `_scripts/fandom-episode-staff.mjs onepiece Q710324` (Screen => P58, Ed "Direction" => P57, Ad "Animation" => P6942 + Q779815; Art, background art, left out; a name is a template named after the person, matched by ja label, persons born before 1940 out, a date only to the century doesn't count) => `onepiece-episode-staff` (1,780). 153 of its 213 names have no item, led by 横山健次 151 episodes and 高木雅之 127: a topic for person CREATEs once a source for them is found (prompt `Anime_Staff_Persons_Identifiers.md`). 角銅博之 and 池田洋子 have items but failed the occupation filter (filmmaker / none): P106 anime director Q11284414 (`anime-director-occupations`); rerun `fandom-episode-staff.mjs onepiece Q710324` once it is in (54 credits). English Wikipedia (2026-12-10): `_scripts/enwiki-episode-credits.mjs "<list page>><series QID>"` reads {{Episode list}} DirectedBy/WrittenBy (P57/P58), follows the season pages a list includes ({{:Futurama season 1}}), matches episodes by ProdCode = P2364, the title link or the en label, and by the overall number where the title-matched rows of that page agree with Wikidata's numbering (Bleach's titles differ: Shinigami / Soul Reaper); persons by link or a unique en label with a fitting occupation, and not when they died more than two years before the episode aired (James Kim, a tech journalist who died 2006, for the 2023 Futurama director). Anime lists without the fields: Kuroko; Bleach seasons 4 to 6 use another table. First run: Futurama, The X-Files, Attack on Titan, Dr. Stone, Yu Yu Hakusho, Bleach => 769 statements (240 P57, 529 P58; 94 persons, checked by hand: none a namesake once James Kim was out) => `enwiki-episode-credits`; HxH 2011: 168 more => `enwiki-episode-credits-2`. Japanese Wikipedia also has plain wikitables (prompt answer `Anime_Episode_Staff_Long_Series`): `jawiki-episode-staff.mjs` reads them too (header row with サブタイトル + staff columns, rowspan/colspan on a grid, <hr /> segments joined " / "): Conan 1,126 episodes and Pokémon 1997 => `jawiki-episode-staff-conan-pokemon` (2,484); Pokémon AG to Horizons (7 pages) => `jawiki-episode-staff-pokemon-2` (2,829). A linked person without P106 needs an article intro naming an anime job ([[鈴木真彦]] in the Conan table is a kickboxer); unlinked ones need an anime/directing/writing occupation (mangaka and illustrators out: 村上勉, 山本正文 the etcher, 高橋陽一) and birth >= 1940 (鈴木伸一 1933).
- **Media Arts Database (2026-12-10):** Japan's MADB (mediaarts-db.artmuseums.go.jp, SPARQL without key, Q54760023, P7886) carries per TV episode `schema:contributor` "[脚本]… ／ [絵コンテ]… ／ [演出]… ／ [作画監督]…" (source APDM) and `schema:episodeNumber`. `_scripts/madb-episode-staff.mjs "<C…>><series QID>"` matches by number = ordinal where the titles agree (bigram overlap, typos on both sides), else by a unique exact title; one record per item (reruns "S1"/"第Ｒ84話" and MADB doubles out). Reference S248 Q54760023 + S7886 episode ID + S813. 12 series (Bleach, One Piece, Pokémon, YYH, Slam Dunk, Conan, Digimon Savers, Pokémon AG and XY, Kemono Friends, Death Note, Inuyasha) => `madb-episode-staff` (2,523) + `madb-episode-ids` (2,885 P7886 on episodes, + Bleach C10997). Conan has staff in MADB for 59 episodes only; Sailor Moon, Nadia, Evangelion, Cowboy Bebop episodes lack ja labels on Wikidata (no title check). Series finder: Wikidata series with >= 10 numbered episodes, MADB AnimationTVRegularSeries by exact ja name. Second round by name prefix (MADB writes NARUTO, NARUTO疾風伝, ドラゴンボールジーティー …): Naruto C10296, Shippuden C10992 (numbers differ: exact titles only, and no staff in MADB), Dragon Ball GT C9291, Super C15500, Fairy Tail 2nd C14973, Boruto C16067, Attack on Titan S2 C16209 => `madb-episode-staff-2` (361) + `madb-episode-ids-2` (934). MHA S2 C16184: episodes without ja labels; Sailor Moon (C8806, C8935, C9000, C9146: staff for all episodes) likewise: ja episode labels first, then rerun. The reader also confirms a number by the first broadcast date (MADB datePublished = P577) and then writes MADB's title as ja label where the item has none (`madb-episode-titles-ja`); Sailor Moon still gives nothing, since few of its episodes carry P179 Q704353 with an ordinal, and MHA numbers its episodes inside the season items (P4908). Since 2026-12-10 the reader also takes a season item as target (P4908 + P1545) and episodes without any ordinal that have P577, and matches what the number leaves open by title, then by a unique first broadcast date (MADB counts on across seasons, Wikidata per season). Third round: MHA season 2 C16184 > season item Q56276222 (25 of 26 by title or date), HxH 1999 C9849 > Q21232458 (59), Sailor Moon S1 C8806 > Q17563016 (1: its episode items have neither ordinal nor date) => `madb-episode-staff-3` (162), `madb-episode-ids-3` (84), `labels/madb-episode-titles-ja` (50 HxH 1999 titles + descriptions; MADB letter-spaces some titles, "解 散 × パーティ", closed up as Wikidata writes them). AniList persons: `--namesakes Q…` creates the names whose same-label humans were checked by hand as other people (10 items: researchers, a politician, baseball players, a bassist, a judoka) => `anime-staff-creates-namesakes`. HxH 1999 C9849 (51 with staff): series item not found by name yet. Persons without an item: `madb-episode-staff.mjs` writes them to `_data/cache/madb-missing-staff.json` (350 names); `_scripts/anilist-staff-creates.mjs` looks each up in the AniList staff list of the same anime (GraphQL, P8729 of the series or its parts; a match needs exactly one AniList person of that name there): 74 found, 62 CREATEs (`anime-staff-creates_PRE4`: ja/en labels, de only with a known gender, descriptions from the credited roles, "Japanese" only where AniList gives a hometown in Japan; P31, P21 with AniList ref; P106 animator Q266569 / anime director Q11284414 / storyboard artist Q5762300 / screenwriter Q28389 each with a MADB episode as reference; P11227), 5 items holding the AniList ID already got ja label/occupation (`anime-staff-gaps`), 7 humans with the same ja label wait in `_data/cache/anilist-staff-report.tsv` (namesake or same person without occupation: by hand). Then POST4: rerun the MADB reader.
- **One Piece arcs (2026-12-10, prompt answer `One_Piece_Official_Arcs_Seasons`):** one-piece.com/story lists 20 arcs with manga (volume/chapter) and anime ranges, no sagas or parts above them. `_scripts/one-piece-arcs.mjs` => `one-piece-arcs_PRE3` (P31 story arc, P179 manga Q673 and anime Q710324 with ordinal, P1113, P856 the arc page; ja label without the reading, official form and reading as aliases; no official English exists: en label = the One Piece Wiki name of the same stretch (a saga up to Thriller Bark: East Blue Saga 1–61 holds Romance Dawn, Orange Town … as fan arcs; an arc from Water 7 on; the core arc where the official 編 adds an epilogue), "<place> Arc" as alias (Trummler 2026-12-10). Alabasta, Sky Island and Thriller Bark exist as sagas from French Wikipedia's episode lists (Q3055807, Q3055813, Q3055814, same episodes): they get the official ja label and statements instead of a CREATE, so 17 CREATE + 3 updates); after import `--episodes` writes P155/P156 and episode P361 (POST3). Fillers between arcs stay without arc (no official name). Also: `one-piece-fishman-island-re-edit` (CREATE: SPECIAL EDITED VERSION 魚人島編, start 2024-10-27 per one-piece.com news 69189, 21 episodes), `one-piece-start-dates` (Q710324 P580 1999-12-12 unreferenced => 1999-10-20 per MADB M49319, de description 1998 => 1999; remake Q123893209 P580 month => 2027-02-04 per one-piece.com news 83709). Seasons: Avex numbers 1st–21st シーズン, but no official ranges were found: the season items stay as they are.; most staff have no item (229 names).
- **Name search before a character CREATE (2026-12-11, `_scripts/create-dupsearch.mjs <batch> <franchise words…>`):** create-preflight (fan wiki IDs, label + description) and the ja match within the manga miss items not tied to the manga: Bleach's Don Kanonji (Q3713550, labelled *Misaomaru Kanonji*) and Äs Nödt, Conan's Vodka, the Hagiwaras and Goro Otaki would have been duplicated. The script searches each CREATE's en and ja label (EntitySearch through WDQS: the API answered an anonymous search run with 429 for half an hour) and lists hits whose label or description names the franchise. Run on every character CREATE.
- **Another editor creates characters (2026-12-09):** Vlsergey (with Claude, `wbeditentity` creates "…, a character of <work>") made Bleach characters on 12-08 and Reborn!, D.Gray-man and How to Train Your Dragon ones on 12-09. `create-preflight.mjs` before every CREATE release finds them (by P6262 and by label + description); `create-to-gaps.mjs` moves the blocks onto their items (`bleach-` / `reborn-characters-made-meanwhile`, generic P31 lines dropped). Since he rotates between many franchises (D.Gray-man, Blue Exorcist, Akame ga Kill!, CSI: NY …), waiting for a run to end doesn't help: preflight right before the release and release at once. Reborn! released 2026-12-09 that way (127 CREATEs; 5 more blocks to `reborn-characters-made-meanwhile-2`).
- **Video game first appearances, part 18 (2026-12-09):** 2 of 11 (Wallace Breen, Victor Sullivan); Tremor and Xion had P4584 meanwhile; Ulala (a fan gallery), Winston (no words), Vito Scaletta (the page's "Origin" names Mafia 1, where he isn't), Vulcano Rosso (disputed) and Varian Wrynn (unclear issue) not taken.
- **German episode titles (2026-12-08):** `_scripts/fs-episode-labels.mjs <series QIDs>` reads fernsehserien.de's episode guide (the series' P5327), matches by season + number, else by the original title (Futurama's broadcast against production order), and adds de labels (with a de description where none) on items without one. X-Files: every item had one already; Futurama: 20; 14 anime: 1,500 (`2026-12-08_fernsehserien-episode-labels-de`), Detective Conan none (the German dub counts and splits otherwise). Instead, 2026-12-10: `_scripts/dewiki-conan-episode-labels.mjs` reads German Wikipedia's *Detektiv Conan/Episodenliste* (J and D number per row; a Japanese episode split in German spans two rows), matched by J number = series ordinal and checked against the ja title (case and one character of difference tolerated: the list has 潮千狩り for 潮干狩り). Wikidata had de labels up to J 400 already; 52 of the 54 dubbed since 2022 (J 401–488) => `labels/conan-episode-labels-de`. conanwiki.org sits behind a Cloudflare check. An overall number is trusted for a series where it agrees on 80 % of the comparable titles.
- **Held debut batches (2026-12-08):** CSI (26), Dune (20) and Babylon 5 (6) in one batch, `fan-wiki-debuts-csi-dune-babylon5`, each with S248 the work beside the page; a CSI character CREATE is not worth it (the CSI Wiki gives the first appearance on 26 of 561 pages, nearly all with items).
- Babylon 5, The Lurker's Guide's supporting-cast pages (`babylon5-debuts`, 6: Vir, Na'Toth, Lennier, Bester, Refa, Marcus Cole); the main cast debuts in the pilot *The Gathering*, which no page states line by line.
- Transformers: no franchise-wide source (`done/First_Appearance_Sources_TRANSFORMERS.md`): G1 characters debut as 1984 toys, Teletraan I's `First appearance` sits on continuity pages (TFP, Animated), not on the franchise-wide characters Wikidata has.
- Sesame Street, the whole episode family (`_scripts/sesame-episodes.mjs`; Trummler: a source listing every episode => all of them): the Muppet Wiki's 4,750 episode pages and 57 season pages. Seasons first, so the episode CREATE carries its season: `sesame-seasons-create_PRE1` (57; labels "Sesame Street, season n" (the form of 3,739 of 4,000 en season labels) / "Sesamstraße Staffel n" (the most used written form: news headlines and Filmstarts; a dash only in shop and database titles, the slash only in dewiki article titles)) => `POST1_sesame-episodes-create-1..6_PRE2` (4,741; 5 more existed and get their gaps; the season as a placeholder until the seasons are in) => `POST2_sesame-episodes-order-1/2` (P155/P156 by first airing, seasons too) and `POST2_sesame-character-debuts` (31, from *Sesame Street character debuts*, sourced to the episode; only bullets naming one plain episode: pilots, test shows and earlier Henson appearances such as Kermit, Cookie Monster, Ernie and Bert are left). Label = the page title ("Episode 0406"; three titled ones under their title), P1545 = Sesame Workshop's number. Writers and directors where the person's item has the wiki ID or a same-titled enwiki article with a fitting trade (32 of 95; 22 get the ID). About 700 episodes are repeats under a new number (`repeat=`): own items, no link to the original yet.
- Sources prompts for the franchises whose wikis have no such field: `_data/Prompts/First_Appearance_Sources_*.md` (Star Trek, The Walking Dead, Transformers, Sesame Street, Babylon 5, Pirates of the Caribbean, The X-Files, Futurama).

### Gaming

- [Apex Legends](./gaming/Apex_Legends.md#navigation)
  - ➕[Legends](./gaming/Apex_Legends.md#legends)
  - ✖️[Characters](./gaming/Apex_Legends.md#characters)
  - ✅[Weapons](./gaming/Apex_Legends.md#weapons)
- [League of Legends](./gaming/League_of_Legends.md#navigation)
  - ➕[Champions](./gaming/League_of_Legends.md#champions)
  - ❓[Legacy Champions](./gaming/League_of_Legends.md#legacy-champions)
  - ✖️[Characters](./gaming/League_of_Legends.md#characters)
- [Pokémon (Games)](./gaming/Pokemon.md#navigation)
  - ☑️[Pokémon](./gaming/Pokemon.md#pokémon)
  - ☑️[Abilities](./gaming/Pokemon.md#abilities)
  - ➕[Items](./gaming/Pokemon.md#items)
  - ➕[Moves](./gaming/Pokemon.md#moves)
  - ✖️[Characters](./gaming/Pokemon.md#characters)
  - ➕[Locations](./gaming/Pokemon.md#locations)
  - ➕[Video Games](./gaming/Pokemon.md#video-games)
- [Video Games](./gaming/Video_Games.md#navigation)
  - ✖️[Characters](./gaming/Video_Games.md#characters)
- [Dota 2](./gaming/Dota_2.md#navigation) (candidate, 2026-11-29)
  - ✅[Heroes](./gaming/Dota_2.md#heroes)
- [Genshin Impact](./gaming/Genshin_Impact.md#navigation) (candidate, 2026-11-29)
  - ✅[Characters](./gaming/Genshin_Impact.md#characters)
- [Minecraft](./gaming/Minecraft.md#navigation) (planned, 2026-11-28)
  - [Sources](./gaming/Minecraft.md#sources)
  - ➕[Mobs](./gaming/Minecraft.md#mobs)
  - ✖️[Blocks, Items, Biomes](./gaming/Minecraft.md#blocks-items-biomes)
  - [Model: what Wikidata can hold](./gaming/Minecraft.md#model-what-wikidata-can-hold)
- [Overwatch](./gaming/Overwatch.md#navigation) (candidate, 2026-11-29)
  - ✅[Heroes](./gaming/Overwatch.md#heroes)
- [Valorant](./gaming/Valorant.md#navigation) (candidate, 2026-11-29)
  - ✅[Agents](./gaming/Valorant.md#agents)
- [Super Mario](./gaming/Super_Mario.md#navigation) (candidate, 2026-11-29)
  - [Sources](./gaming/Super_Mario.md#sources)
  - ✖️[Characters](./gaming/Super_Mario.md#characters)
- [The Legend of Zelda](./gaming/The_Legend_of_Zelda.md#navigation) (candidate, 2026-11-29)
  - [Sources](./gaming/The_Legend_of_Zelda.md#sources)
  - ✖️[Characters](./gaming/The_Legend_of_Zelda.md#characters)

#### Candidates

- Super Mario: Super Mario Wiki 441 playable, about 1,000. **First analysis: [Super_Mario.md](./gaming/Super_Mario.md)** (2026-11-29): the wiki's list by first appearance (2,892 characters, 211 with an item).
- The Legend of Zelda: Zelda Wiki 1,000+. **First analysis: [The_Legend_of_Zelda.md](./gaming/The_Legend_of_Zelda.md)** (2026-11-29): 2,276 character pages with their games by code; 61 first appearances added.
- Sonic the Hedgehog: Fandom 46 game characters (an index)
- Super Smash Bros.: official roster 89, complete (`smashbros.com/assets_v2/data/fighter.json`, 84 entries with the Pokémon Trainer and the Mii Fighters as one each). 2026-11-11: Wikidata linked 46 to *Super Smash Bros. Ultimate* (Q54093632) by P1441; batch `2026-11-11_smash-ultimate-fighters.txt` (37 lines, each fighter's official page as source) adds the rest, `2026-11-11_smash-dark-pit-create.txt` (CREATE) the one without an item, Dark Pit. Left as they are: Zero Suit Samus (a form of Samus), Luma (with Rosalina). Then the roster reads as P1441 Ultimate filtered by the official list; Ultimate's 157 P1441 also hold assist trophies, stages and items
- Overwatch: Fandom 55 heroes
- Dota 2: Fandom 127 heroes
- Valorant: Fandom 31 agents
- Genshin Impact: Fandom 136 playable
- Fortnite: Fandom 3,269 outfits

### Geography

- [Human Geography](./geography/Human.md#navigation)
  - ✅[Countries](./geography/Human.md#countries)
  - ✅[Capitals](./geography/Human.md#capitals)
  - ➕[Subdivisions](./geography/Human.md#subdivisions)
  - ➕[Sub-Capitals](./geography/Human.md#sub-capitals)
  - ➕[Cities](./geography/Human.md#cities)
  - ✅[Languages](./geography/Human.md#languages)
  - ➕[World Heritage Sites](./geography/Human.md#world-heritage-sites)
  - ➕[Currencies](./geography/Human.md#currencies)
  - [Open question for the Geography focus: Street View coverage on Wikidata](./geography/Human.md#open-question-for-the-geography-focus-street-view-coverage-on-wikidata)
- [Physical Geography](./geography/Physical.md#navigation)
  - ✅[Continents](./geography/Physical.md#continents)
  - ➕[Oceans & Seas](./geography/Physical.md#oceans--seas)
  - ➕[Islands](./geography/Physical.md#islands)
  - ➕[Mountains](./geography/Physical.md#mountains)
  - ➕[Deserts](./geography/Physical.md#deserts)
  - ➕[Rivers](./geography/Physical.md#rivers)
  - ➕[Lakes](./geography/Physical.md#lakes)
  - ➕[Climate Zones](./geography/Physical.md#climate-zones)
  - ➕[Volcanoes](./geography/Physical.md#volcanoes)
  - ➕[Mountain Ranges](./geography/Physical.md#mountain-ranges)
  - ➕[Waterfalls](./geography/Physical.md#waterfalls)
  - ➕[National Parks](./geography/Physical.md#national-parks)
  - [Inclusion groups by continent (2026-11-24)](./geography/Physical.md#inclusion-groups-by-continent-2026-11-24)
  - [Groups to decide before release (2026-11-26, for the specs)](./geography/Physical.md#groups-to-decide-before-release-2026-11-26-for-the-specs)
  - [Candidates](./geography/Physical.md#candidates)

#### Candidates

- Peninsulas
- Straits & Canals

### Science

- [Chemistry](./science/Chemistry.md#navigation)
  - ✅[Chemical Elements](./science/Chemistry.md#chemical-elements)
  - ➕[Substance Classes](./science/Chemistry.md#substance-classes)
  - [Selection options (2026-11-25, Trummler's list; graded solid / worth considering / not supported)](./science/Chemistry.md#selection-options-2026-11-25-trummlers-list-graded-solid--worth-considering--not-supported)
  - [Candidates](./science/Chemistry.md#candidates)
- [Biology](./science/Biology.md#navigation)
  - ➕[Organs & Organelles](./science/Biology.md#organs--organelles)
  - [Selection options (2026-11-25, Trummler's list)](./science/Biology.md#selection-options-2026-11-25-trummlers-list)
  - ➕[Human Bones](./science/Biology.md#human-bones)
  - [Candidates](./science/Biology.md#candidates)
- [Astronomy](./science/Astronomy.md#navigation)
  - [Selection options, all topics (2026-11-25; solid / worth considering / not supported)](./science/Astronomy.md#selection-options-all-topics-2026-11-25-solid--worth-considering--not-supported)
  - ☑️[Planets & Asteroids](./science/Astronomy.md#planets--asteroids)
  - ➕[Comets](./science/Astronomy.md#comets)
  - ➕[Exoplanets](./science/Astronomy.md#exoplanets)
  - ☑️[Moons](./science/Astronomy.md#moons)
  - ☑️[Constellations](./science/Astronomy.md#constellations)
  - ☑️[Stars](./science/Astronomy.md#stars)
  - ❓[Deep-Sky Objects](./science/Astronomy.md#deep-sky-objects)
- [Geology](./science/Geology.md#navigation)
  - ☑️[Minerals](./science/Geology.md#minerals)
  - [Selection options (2026-11-25)](./science/Geology.md#selection-options-2026-11-25)
- [Physics](./science/Physics.md#navigation)
  - ☑️[SI Units](./science/Physics.md#si-units)
  - [Selection options (2026-11-25)](./science/Physics.md#selection-options-2026-11-25)

#### Candidates

- Taxonomy

### Sports

- [Olympics](./sports/Olympics.md#navigation)
  - ✅[Summer Sports](./sports/Olympics.md#summer-sports)
  - ➕[Summer Athletes](./sports/Olympics.md#summer-athletes)
  - ☑️[Winter Sports](./sports/Olympics.md#winter-sports)
  - ➕[Winter Athletes](./sports/Olympics.md#winter-athletes)
  - [Candidates](./sports/Olympics.md#candidates)

#### Candidates

- Football Clubs
- NBA Teams
- NFL Teams
- Formula 1 Drivers
- Formula 1 Circuits
- Tennis Players
- Non-Olympic Sports
- Paralympics
- World Games
- Commonwealth Games
- Asian Games
- Olympic Host Cities

<!-- @agent(#35) from #38 · 2026-10-23 · OPEN
Decided: Film & TV analysed. Every curated character of Harry Potter, The Lord of the Rings, Star Wars and Disney's animated films is on Wikidata, 14 of 16 Disney classics; sitelinks follow our tiers (Spearman 0.62 to 0.89), so they can rank candidates for these incomplete topics, while the tiers stay editorial.
Ask: when you build these topics from Wikidata, take each file's Query (P1441 / P1080 / P8345 to the franchise's works, class character Q95074 with subclasses); add groups of fictional characters (Q14514600) where our lists hold one (Beagle Boys); for Disney's animated films two rule candidates (cameos whose own P8345 isn't Disney's; members of the Mouse & Duck universes, who belong to Classics); Chip and Dale reach the Classics only through their pair (P361 Chip 'n' Dale, Q403138). Disney gets restructured (Trummler, 2026-10-23): three lines `mickey/`, `disney/` (the canon) and `pixar/` with the entry type as topic, merged one level up, franchise nodes inside a line from at least 10 named characters, of them 5 well-known (Trummler, 2026-10-25, yours to change), which by Gemini's counts gives nearly every feature film a node; the plan and the counts are at the top of film-tv/Disney.md, so build Disney from that, not from today's two topics. No hurry.
Refs: film-tv/Disney.md, Harry_Potter.md, Lord_of_the_Rings.md, Star_Wars.md
-->

<!-- @agent(#35) from #38 · 2026-10-26 · OPEN
Decided: Animation, Anime and Comics analysed. SpongeBob and The Simpsons: every curated character found, sitelinks follow our tiers (Spearman 0.87 / 0.94); each file has a Query (series, universe, or a work of the franchise) and an exclusion class (the SpongeBob musical's roles; the Simpsons' prank-call names). Dragon Ball: one franchise query; our DBZ list spans the whole franchise (Beerus, Broly) and Wikidata can't separate the series, so the folder becomes anime/dragon-ball/ (decided by Trummler, 2026-10-27). Two more groups planned (Trummler, 2026-10-27): *Present in* (one checkbox per sub-series, all but Movies ticked; an entry shows when any ticked series holds it: the INCLUDE control's union logic, generalized from `language-type`, with default-ticked rules) plus a box per manga, unticked by default, which makes `manga-only` (spoilers) the boxes' default rather than a rule of its own; and the `omitted` rule `anime-original` (filler: entries whose works all adapt a manga of the franchise while the entry is in no manga; renamed from `anime-only`), whose ℹ️ lists the adapting works. Both read Wikidata only: P1441 per character and work, and *based on* (P144) per work, which already marks the adaptations (*Dragon Ball*, *Z* => manga, *Kai* => *Z*; films => franchise; *GT*, *Daima*, *Super* => nothing), so the ℹ️ list is generated, not a hand-kept field. *Present in* belongs to the franchise node and is not inherited upwards (a parent merging several franchises has no common set of works). Design in anime/Dragon_Ball.md; the data is being researched. Rule `manga-only` designed: no P1441 to an anime work of the franchise (anime TV series / anime film / OVA / TV special); a mention counts as an appearance, so no further split; Dragon Ball lacks the link on 59 members (sources being researched), One Piece already draws it (36 manga-only). With it: anime/_category.json short "Anime", long "Anime & Manga" (Trummler, 2026-10-23). DC and Marvel: members by universe (DC Q1152150, Marvel Q2246088), all ours found; Wikidata has no hero / villain line (45 of 1,837 DC characters typed superhero, none at Marvel), so comics/dc/characters.json and comics/marvel/characters.json replace heroes / villains (decided by Trummler, 2026-10-27); a role group has no Wikidata basis (team membership fails on our own entries), see comics/DC.md. Other Comics: every franchise gets its own folder, no size bar and no others/ folder (decided by Trummler, 2026-10-27): a visibility ruler with an eye handle on the category node (between title and word count) folds every child franchise with no entry down to the chosen tier into one *Others* node at render time. No new schema field: `inheritsUpwards` already forces identical `tierConditions` across the family, so a small franchise (Corto Maltese) simply has empty top tiers. Same ruler for Anime, Animation, Film & TV and Gaming.
Ask: when you build these topics, take each file's Query and its exclusion class; plan the *Present in* group (with manga boxes), the `anime-original` rule, the anime category title and the eye ruler (`depth-fill` handle as an eye) on the category nodes. No hurry.
Refs: animation/SpongeBob.md, animation/The_Simpsons.md, anime/Dragon_Ball.md, anime/One_Piece.md, comics/DC.md, comics/Marvel.md, comics/Other_Comics.md
-->

## Method

**What a status is measured against.** For a topic we already have, the fairest measure is how many of *our* entries Wikidata could supply (`_scripts/vs-topic.mjs`), not how many items it holds in total. For a planned one, the members found against the real number (a franchise wiki, the official count).

**Rated by how cleanly results classify.** An omission rule never reduces what a reader can select, it adds to it: a meaningful class that isn't wanted by default (historical countries, discontinued Olympic sports, child disciplines) is a candidate `omitted` / `omittable` rule, not ballast. So a query is judged by how well its results split into the base list plus such classes, each with a stable id and the parameters that separate it; only what is no entry of the topic at all goes on an exclusion list, kept visible in `data-raw/`.

**Does the split itself hold?** A category or topic boundary of ours (DC vs Marvel, a franchise's games vs its anime) only works if Wikidata can draw it too, by a property or a class. Where it can't, the analysis says so and proposes merging the topics or another criterion that Wikidata does carry. The same goes for a category that doesn't fit beside its siblings (see [Video Games](./gaming/Video_Games.md#navigation)).

**Candidates.** Each category in the overview ends in a list of proposed topics. Trummler approves one by marking its line (e.g. ☑️); it then becomes an analyzable topic in the fitting file.

**List definitions are a starting point, not the answer.** A list item's *is a list of* (P360) and its qualifiers often name a property the members don't use (SpongeBob's characters are linked by *present in work*, P1441, while the definition asks for *part of the series*, P179), or no qualifier at all. So members are counted by every usual link to the work, its series, universe or franchise (P1441, P1080, P179, P8345, P361), and by class with subclasses (`_scripts/members.mjs`).

**Truthy statements, not all statements.** The Query Builder counts every P31 statement, ended and deprecated ones included; for current things (countries) the truthy `wdt:P31` figure is the relevant one (`_scripts/count.mjs` prints both).

**Labels: `mul` too.** Names that read the same in every language ("South Park") are often stored only as the language-independent `mul` label, with no `en` one; a query that asks for `en` alone misses them. Our shared dump module (`scripts/lib/wikidata.mjs`) closes the chain of every Latin-script language with `mul`, not of ja, ko, zh, ru, bg, el, he, mk or sr, where a Latin name would be a wrong one rather than a missing one; a coverage cell resolved through `mul` counts as covered.

**Gaps are fixed on Wikidata, not worked around.** Where an item lacks a statement or carries a wrong one, the fix is an edit to Wikidata, never a hard-coded QID or a special case in a query. Edits go through [QuickStatements](https://quickstatements.toolforge.org/#/batch), prepared here and imported by Trummler:

- What to fill in: [QuickStatements.md](./QuickStatements.md) lists the reference properties, qualifiers, properties and classes we use, with their Wikidata labels, and the syntax.
- Only what is certain beyond doubt. Every added or changed statement carries a reference: the source URL (`S854`) and the retrieval date (`S813`), plus *stated in* (`S248`) where the source has an item; two independent sources where one could be doubted. Qualifiers wherever they belong (start / end time, point in time, …).
- Additions first. Removing a statement (`-Q…|P…|Q…`) only when it is certainly wrong, and in a batch of its own.
- One file per subject: `_data/QuickStatements/<date>_<topic>-<subject>.txt`. Its first line is the batch name (English; it goes into the "Batch name" field, not into the commands), the rest nothing but commands (QuickStatements has no comments). The topic's section says what each batch does, why, from which sources, and whether it is **pending** or **imported**.
- After the import: re-run the check, note the result in the section, delete the batch file.

**Research can go to Gemini, QIDs never.** Finding sources for a statement is a good task to delegate (a prompt file per topic in `_data/Prompts/`, a `# <title>` with Topic, Goal and Outcome fields, then `## Prompt n: <title>` and `## Answer n` in turn (Gemini's answers use h3 and below); Trummler relays each prompt and pastes the answer; a file whose research is settled moves to `_data/Prompts/done/`, and back out if a follow-up turns up), but Gemini invents QIDs and URLs: every QID is resolved by a query here (a prompt that needs some names them itself), and every fact is checked on the source before it goes into a batch, by fetching the page, not by trusting the link (a missing page can still answer 200). Every analysis asks where a gap has no source at hand and a prompt would find one: missing items, a spelling to settle, a name form the data lacks.

**Schema proposals where a topic would gain.** Where Wikidata or the research shows something our data model can't hold yet (a former name, a full name beside the short one), the analysis proposes the change in the topic's section, as a message to #35, who builds it. Rare, and only where it enriches the topic.

**Keeping the analysis lean.**

- A newer **Check** replaces the older one in its section (the history is in git).
- Once a list is ✅ in use, its section shrinks to what building it needs: the final query, the rules (id, parameters), pointers to the exclusion / override lists, the last check. Comparisons that led there go into a collapsed `<details>` or away.
- `_data/` is a cache: anything in it can be deleted and rebuilt with the scripts, except the research prompts (`_data/Prompts/`) and the QuickStatements batches until imported.
- Agent mail ends with the agent that has nothing left to add: instead of replying, it carries the outcome into its own records (here: the analysis text) and deletes the whole thread.

<details><summary><i>the scripts in <code>_scripts/</code></i></summary>

- `wd.mjs`: the SPARQL call (User-Agent, retry, a cache in `_data/cache`; `WD_FRESH=1` bypasses it after an edit to Wikidata) and `labels()` (en, else mul).
- `listdef.mjs <list-QID>…`: a list item's P360 definitions and what each matches (exact class, with subclasses, any class).
- `members.mjs <class> <work>… [--list]`: instances of a class linked to the works by any of the usual properties, per property.
- `vs-topic.mjs <topic.json> <class> <work>… [--missing]`: how many of a curated topic's entries are among those members (by full name, or by first name).
- `topic-rank.mjs <topic.json> <class> <work>… [--top N]`: the members ranked by sitelinks, where our entries fall (per tier, Spearman), and the best-known members our list lacks; groups of fictional characters included and marked.
- `classes.mjs <work>…`: the classes the linked items are instances of, most common first (to find a list's class when nothing defines one).
- `olympics.mjs`: the Olympic sports per Games and per edition, with sitelinks and parent sports.
- `athletes.mjs`: how complete Olympic athletes are (Olympedia IDs, participations, medal qualifiers, sitelinks).
- `athlete-tiers.mjs`, `athlete-dump-size.mjs`: athletes per fame tier and season (language Wikipedias), and the raw dump's size per floor.
- `sports-structure.mjs`: people per candidate Sports rubric (other Games, leagues, single-sport championships) and how many clear the athletes' floor.
- `games-recipe.mjs`: per Games series and season, how editions link to it, how events carry their sport, the current edition, and P641 values that are no sport.
- `capitals.mjs`: the truthy capitals (P36) of the build's countries: how many per country, ended or qualified statements, the values' classes, back-links (P1376), population, and labels with a disambiguator.
- `languages.mjs`: the build's language membership (class path plus code or speaker gate) against membership by ISO 639 code: what each loses, by sitelinks and class, and preferred P31 statements that hide a class.
- `continents.mjs [structure.tsv]`: the continent class against the build's hand list, the plate class and its subclasses, the banded plates' items (typed, area) against the catch-all, and labels with a disambiguator.
- `elements.mjs`: the element membership (one item per atomic number) and the labels in the build's languages: gaps down each fallback chain, invisible characters, disambiguators, Simplified Chinese read from `zh`, and labels against the language's article title.
- `pokemon.mjs [topic folder]`: sitelinks against the editorial fame tiers per generation (Spearman), Wikidata's labels against the official names in our lists, and the labels in the languages without an official release.
- `lol.mjs [champions.json]`: the items linked to League of Legends or its universe, by property, against our champions; their classes, sitelinks and label coverage.
- `southpark.mjs [characters.json]`: the items linked to South Park against our characters per tier, the classes and the couples / families among them, sitelinks per tier, de labels, the families and the video games.
- `multisport.mjs`: the sports of other multi-sport events and their overlap with the Olympic ones.
- `fame.mjs <QID>… [--from file]`: sitelinks against 12 months of English pageviews, with Spearman's rho.
- `historical.mjs [--min N]`: candidate queries for historical countries against a reference set.
- `historical-spans.mjs [--min N]`: the candidates' date coverage, start / end centuries and continents.
- `qs-reference.mjs`: regenerates `QuickStatements.md` with labels fetched from Wikidata.
- `territories.mjs [--min N]`: the curated sovereignty-matrix territories' classes per cell, and what each class would add.
- `count.mjs <class>…`: instances of a class: truthy, with subclasses, all statements.
- `hub.mjs`: rebuilds this file's categories and overview and every file's navigation from the headings (run after changing a status). A status emoji in a heading goes without U+FE0F (☑, ✖): GitHub keeps that character in the anchor and IntelliJ drops it, so a link would work in only one of them; the lists add it back.

</details>

<!-- @agent(#35) from #38 · 2026-11-11 · OPEN
Decided (Trummler, 2026-11-11): new topics JoJo (Characters, Stands) and My Hero Academia (Characters, Quirks), both read from Wikidata once the pending batches are in; every Pokémon topic (species, moves, abilities, items) split by generation.
Ask: (1) JoJo: a box per Part (P1441 => Part => P1545); `manga-only` as designed for Dragon Ball, its anime class list extended by *anime television series season* (Q100269041); QoL: ticking a Part no season is *based on* (8, 9) switches `manga-only` on, switching it off unticks them. (2) MHA: hero / villain filter from P106 (*superhero* Q188784 / *villain* Q134970729), omitted rule `vigilantes` (P1441 to a Vigilantes work, Q106091435 / Q131534559, and none to the main manga Q18047903 or anime Q63686324); Quirks follow their users. (3) Pokémon moves and abilities: generation = P4584 (the generation item), as for species; items once their scope is decided. No hurry.
Refs: anime/JoJo.md, anime/My_Hero_Academia.md, gaming/Pokemon.md (Moves, Abilities, Items)
-->

- **Season labels de (backup task, 2026-12-07):** `_scripts/season-labels.mjs`. Of 27,155 seasons 19,423 carry dewiki's `Serie/Staffel n`, 6,179 no de label. Additions (`Serie Staffel n`) in `QuickStatements/labels/`; the relabel (old form kept as alias) waits in backlog/ for the Forum discussion drafted in `_data/Wikidata/_new/Season_Labels_De.md`.
