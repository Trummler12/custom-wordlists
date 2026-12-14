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
**All the rest (2026-12-11; `zelda-create.mjs`, names by `_scripts/zelda-names.mjs`):** `2026-12-11_zelda-all-create.txt` (1,842 CREATEs, 9,388 labels in ja, de, fr, es, it, ko, zh-hans, zh-hant) and `2026-12-11_zelda-niwa-ids.txt` (103 existing items get their Zelda Wiki page as P12253, two of them found by the name search: Captain Keeta Q137528699, King Dorephan Q73150436; Dinolfos, King Dodongo, Mido, Nayru and Wizzrobe (Boss) dropped: the page is another's).
- **Names, read again:** the first reader took the *Nomenclature* table as text, so a label ran on into the quote that attests it ("Gardien aguerri Gardien aguerri — Gallery"), and the category text "Articles lacking Japanese nomenclature" gave the ja label *nomenclature*. `zelda-names.mjs` reads the table's `<span lang>` cells after dropping the `<ref>` quotes; ruby readings, the romanization in brackets (nested too) and names marked "?" go.
- **The 2026-11-29 import had it too:** `2026-12-11_zelda-names-fix.txt` sets 17 labels right (fr, de, es, ko on 8 items); 27 ja labels *nomenclature* without a name to replace them wait as a hand edit (`imported/_Hand_Edits.md`).
- **Same label and description:** 84 pairs (shared localized names such as *Bambo*, generic ones such as *Kind*) told apart by the en name in the description, 8 more by the page title.
- Checks: lint 0; `create-dupsearch.mjs`: 1,311 names with hits, 15 with a Zelda/Nintendo word, 2 real (above; King of Hyrule, Link's Shadow, Monk are other characters than King Rhoam, Shadow Link, Maz Koshia); create-preflight clean (8,533 label pairs, none held elsewhere; the 1,842 + 103 Zelda Wiki IDs on no item yet). Released 2026-12-11.

**Next:** the races and enemies (*Category:Races*, *Category:Enemies*), whose debut belongs to them rather than to a named individual.
**Rating:** ✖️.

## [to Navigation](#navigation)
