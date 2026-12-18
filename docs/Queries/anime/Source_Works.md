# Source works and adaptations

Franchises whose anime adapts something other than (only) a printed manga: a webcomic, a web novel, a light novel, a webtoon, with manga adaptations beside them. Raised by Trummler on 2026-12-14 (One-Punch Man's webcomic, Mushoku Tensei's web novel, No Game No Life's manga that stopped part way).

## Model

- **One item per version:** the webcomic or web novel, the light novel, each manga adaptation, the anime series, films. Each with its own P31 (webcomic, web novel, light novel series, manga series, anime television series), creators, publisher or platform, start and end.
- **P144 (based on)** from each version to the one it adapts: anime => manga or light novel, manga adaptation => light novel or web novel, light novel => web novel, Murata's One-Punch Man manga => ONE's webcomic. A version adapting two (an anime that follows the light novel but uses the manga's designs) gets both, the main one first.
- **Story arcs per medium**, as for manga and anime (`arc-order-per-medium`): the arc item carries one P179 per version it appears in, with that version's order (P1545, P155/P156) and its chapter or episode range. A webcomic gets its own chain like the manga.
- **Discontinued adaptations** (No Game No Life's manga): the end date, and the last part adapted where a source states it; nothing that claims the adaptation is complete.
- **The franchise item** (P8345 on every version) ties them together.

## State on Wikidata (2026-12-14)

- **One-Punch Man:** franchise Q5102879; ONE's webcomic Q22341676 (2009-07-03, typed only *manga series*; add *webcomic* Q213369 beside it, held for the chain prompt; P856 its fc2 page), Murata's manga Q22341690 (2012, P144 the webcomic), the anime Q22341674 with three season items. No arc items.
- **Mushoku Tensei:** franchise Q104246919, light novel Q19840456 (2014), three manga Q102126884–Q102126886, the anime Q102126892 with two season items. **No item for the web novel** (Shōsetsuka ni Narō, 2012–2015), the light novel's source. Classes found: *web fiction* Q2552040, *web novels in Japan* Q137169253.
- **No Game No Life:** light novel Q11325839 (2012), manga Q105173156 (2013), the spin-off manga *No Game No Life, desu!* Q107413604, the anime Q47469861 (2014), the film *Zero* Q37601569 (2017). Whether the light novel had an earlier web version: in the prompt below.

## Answers (2026-12-14)

- `Prompts/Source_Work_Chains.md` (63 pages, fourteen franchises): mostly fan wikis (Isekai Wiki, the franchise wikis) and ANN, and Shōsetsuka ni Narō's own page for Re:Zero. Dates for many anime seasons are "not found". The better source for web novels is Narō's API (`api.syosetu.com/novelapi/api/?ncode=…`): first and last upload, completion, number of parts, all official. Mushoku Tensei n9669bk 2012-11-22 to 2015-04-03 (completed, 286 parts); Re:Zero n2267be from 2012-04-20 (ongoing, 810); Slime n6316bn 2013-02-20 to 2020-07-04 (completed); Bookworm n4830bu 2013-09-23 to 2017-03-12; Eminence in Shadow n0611em 2017-12-31 to 2022-11-26.
- **Web novel items: modelling question first.** Wikidata mostly puts the Narō work ID (P11335) on the light novel item (95 of 125 items with the ID are light novel series, e.g. Mushoku Tensei Q19840456). Only a few separate web versions exist (Slime Q115735149, with the light novel Q22100530 P144 to it; Bookworm Q137400002). Draft for Project chat: `_data/Wikidata/_new/Web_Novel_Items.md`. The web novel CREATEs wait for it.
- **One-Punch Man:** the webcomic Q22341676 gets *webcomic* Q213369 beside *manga series*, its fan wiki ID and the franchise (`QuickStatements/2026-12-14_one-punch-man-webcomic-class.txt`; the wiki's "One-Punch Man (webcomic)" page and the French ONE page).
- **No Game No Life:** the first manga Q105173156 stopped after GAME 11 (April 2018 issue, out 2018-02-27); chapter 12 never came, "indefinite hiatus" (English wiki, *No Game No Life (Manga)*). The second adaptation *Chapter 2: Eastern Union Arc* (Ryū Naitō, Monthly Comic Alive, from 2021-11-27, ongoing) had no item: `QuickStatements/2026-12-14_no-game-no-life-eastern-union-manga-create_PRE7.txt` (ComicWalker's work page for title and credits), followed by `backlog/POST7_no-game-no-life-manga-order` (P156 from the first manga). The hiatus itself has no clean statement; left out. No earlier web version of the light novel (the series wiki says so).
- `Prompts/optional/Source_Work_Correspondences.md`: fan wikis only. One-Punch Man: the Vietnamese wiki's *Story Arcs* maps webcomic chapters 1–141 to manga punches 1–151 and episodes 1–24 (outdated after punch 84). Mushoku Tensei: per light novel volume pages (web novel chapters, episodes, manga chapters). NGNL: the French episode list maps episodes 1–12 to light novel volumes 1–3. These are material for the arcs per medium, once the models stand.

## Open

- `Prompts/Source_Work_Chains.md`: every version of fourteen such franchises with dates and a source (One-Punch Man, Mushoku Tensei, No Game No Life, Re:Zero, Slime, Overlord, KonoSuba, Sword Art Online, Shield Hero, Solo Leveling, Tower of God, The Eminence in Shadow, Mob Psycho 100, Ascendance of a Bookworm).
- `Prompts/optional/Source_Work_Correspondences.md`: which chapters of one version another covers (One-Punch Man webcomic and manga, Mushoku Tensei web novel and light novel, No Game No Life light novel, manga and anime).
- After the answers: CREATEs for the missing versions, the P31 fix on the One-Punch Man webcomic, P144 chains; arcs only once a franchise's model is complete (`model-before-batches`).
