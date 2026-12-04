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
- My Hero Academia: official about 40 (heroaca.com), Fandom 468; Wikidata 34 (4 from 5). **Now a topic file: [My_Hero_Academia.md](./anime/My_Hero_Academia.md).** **2026-11-11:** heroaca.com has 125 character pages (`/character/chara_groupNN/NN-NN/`, Japanese, names as text); 31 have an item (some only as the real name: Endeavor as *Enji Todoroki*, Hawks as *Keigo Takami*), 94 don't. Batches `2026-11-11_mha-characters-create-1.txt` and `-2.txt` (**pending, CREATE, one after the other**, 47 each: en label, the page's ja name, P31 *fictional human* or *character* for Nezu, Nomu and Gigantomachia, P1441 the anime Q63686324 and the manga Q18047903 with the page as source), `2026-11-11_mha-characters-links.txt` (imported, 3 lines). The en labels are the usual romanizations and hero names of the English release, not from the page.
- Sailor Moon: none found; Wikidata 58 (19 from 5)
- Death Note: Fandom about 100; Wikidata 29 (10 from 5)
- Digimon: official about 1,000 (digimon.net), Wikimon 1,652; Wikidata 1315 (51 from 5). **First analysis: [Digimon.md](./anime/Digimon.md)** (2026-11-29): the Reference Book lists 1,326 in five languages; 1,202 match, levels consistent; ko / zh labels batch; 124 missing.
- Yu-Gi-Oh!: Fandom 3,630; Wikidata 518 (10 from 5)
- JoJo's Bizarre Adventure: official about 50, JoJo Wiki about 500; Wikidata 41 (13 from 5). **Now a topic file: [JoJo.md](./anime/JoJo.md).** **2026-11-11:** the official portal (`jojo-portal.com/en/anime/<season>/character/NN/`, Japanese names as text) has pages for the anime seasons *Stardust Crusaders* (32, its enemies under their Stand names), *Diamond Is Unbreakable* (33), *Golden Wind* (29) and *Steel Ball Run* (16); parts 1, 2 and 6 have none. Of the 74 characters of the last three, 54 had no item: `2026-11-11_jojo-characters-create.txt` (imported, CREATE, 439 lines: en label, the page's ja name and nickname as alias, P1441 the anime season and the manga part with the page as source), `2026-11-11_jojo-characters-edit.txt` (imported, 18 lines: Keicho Nijimura and Ghiaccio were bare items, Yuya Fungami and Melone lacked the part, Trish Una the ja label).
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
- Super Smash Bros.: official roster 89, complete (`smashbros.com/assets_v2/data/fighter.json`, 84 entries with the Pokémon Trainer and the Mii Fighters as one each). 2026-11-11: Wikidata linked 46 to *Super Smash Bros. Ultimate* (Q54093632) by P1441; batch `2026-11-11_smash-ultimate-fighters.txt` (imported, 37 lines, each fighter's official page as source) adds the rest, `2026-11-11_smash-dark-pit-create.txt` (imported, CREATE) the one without an item, Dark Pit. Left as they are: Zero Suit Samus (a form of Samus), Luma (with Rosalina). Then the roster reads as P1441 Ultimate filtered by the official list; Ultimate's 157 P1441 also hold assist trophies, stages and items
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
