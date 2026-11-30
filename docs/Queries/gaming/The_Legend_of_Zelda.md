# The Legend of Zelda

First pass 2026-11-29 (a candidate under Gaming: the Zelda Wiki names each character's games by code, and the codes carry release dates).

## Legend

✅ ready · ➕ minor gaps · ✖️ lots of gaps

## Navigation

[Gaming](../README.md#gaming)
- [Sources](#sources)
- ✖️[Characters](#characters)

## Sources

- **Zelda Wiki** (`zeldawiki.wiki`, MediaWiki, not Fandom; no Wikidata identifier property): *Category:Characters* (2,276 pages), each with an *Infobox Character* whose `game` field lists the main games by code (`TLoZ, TAoL, OoT …`; spin-offs and comics in `other`). Every code is a template that the API expands to the game's article, release date and canonicity (`{{OoT|ReleaseDate}}`); 50 codes are in use. The dates are the first release the wiki gives, mostly North American (TLoZ 1987-08-22), which keeps the order between games.
- **Wikidata:** *universe of The Legend of Zelda* (Q1399781, P1080 on 336 items), the franchise *The Legend of Zelda* (Q126726085, 68), the series Q12393. Two games carry their title as `mul` only (the 1986 game Q12395, *The Wind Waker* Q852563), so a lookup by en label misses them.

## ✖Characters

**Check (2026-11-29, `_scripts/zelda-first.mjs`, data `_data/zelda/first.json`):** 2,159 character pages name their games; 194 items of the universe (no humans, no species) lack P4584, 107 have it.
**Rule:** the debut is the earliest released game in `game`; a *Super Smash Bros.* game only where it is the only one (Ultimate lists characters added years after its release: Terrako came with *Age of Calamity*, 2020); of a game and its remake under one title, the earlier item (the codes tell them apart: LA is 1993, LANS the remake). Matched by exact en label; *Link* has two items and stays out, and so do *Dark Link* (the wiki's page leaves out Zelda II's final boss, which the item includes) and *Young Link* (the item is the Smash fighter, the page the child form).
**Batch:** `2026-11-29_zelda-first-appearance.txt` (61 lines): P4584 with the character's wiki page as source (Navi, Saria, Darunia, Skull Kid => *Ocarina of Time*; Midna, Agitha => *Twilight Princess*; Fi, Ghirahim, Demise => *Skyward Sword*; the Champions => *Breath of the Wild*; Moblin, Darknut, the Great Fairy => *The Legend of Zelda*; Morshu, King Harkinian => the CD-i *Faces of Evil* …).
**CREATEs, the important ones first (Trummler, 2026-11-29):** `_scripts/zelda-create.mjs` takes the wiki's *Playable Characters* and *Main Characters* trees (107 pages with games): `2026-11-29_zelda-main-create.txt` (59 CREATEs: Cia, Lana, Wizzro's fellow Hyrule Warriors cast, King Rhoam, Makar, Master Kohga, the colour Links, Link's transformations …). Debut and game item as for the P4584 batch; names in ja (all 59), fr, de, es, ko, zh from the page's *Nomenclature* table (expanded by the API: "Japanese ミドナ", "French EU European Midona"); P31 *video game character*, P1080, P8345, P1441 / P4584 the debut game (P248 the game, the page beside). An existing item counts if it sits in the Zelda universe or franchise or names Zelda in its description (Hestu, without a description, by the universe); namesakes (Lana of Pokémon, Frederick of Fire Emblem) don't. Left for a decision: Link (15 items: the incarnations), Sheik, Tetra, Toon Link, Young Link, Hero of Time, Darunia, Rauru, Ruto (two Zelda items each: the character and an incarnation or a Smash fighter).
**Next:** the remaining CREATEs (about 2,000 characters without an item; an item for each needs its debut game as primary source, which all 50 codes now resolve to), and the races and enemies (Zelda Wiki's *Category:Races*, *Category:Enemies*), whose debut belongs to them rather than to a named individual.
**Rating:** ✖️.

## [to Navigation](#navigation)
