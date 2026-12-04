# Digimon

First pass 2026-11-29 (from the Anime candidates: official ~1,000, Wikimon 1,652, Wikidata 1,315).

## Legend

✅ ready · ➕ minor gaps · ✖️ lots of gaps

## Navigation

[Anime](../README.md#anime)
- [Sources](#sources)
- ➕[Digimon (species)](#digimon-species)

## Sources

- **Official:** the *Digimon Reference Book* on digimon.net, in five languages (`/reference/`, `/reference_en/`, `_ko`, `_zh-CHS`, `_zh-CHT`); its list comes from `request.php` (paged by `next`): **1,326 Digimon**, each with a `directory_name` (the same in all five), the name and the level (In-Training I / II, Rookie, Champion, Ultimate, Mega, Armor, Hybrid, Unknown). A detail page per Digimon (`detail.php?directory_name=<name>`).

## ➕Digimon (species)

**On Wikidata (2026-11-29):** 1,311 items under *Digimon* (Q1608017), typed by level classes (Fresh Q136402412, In-Training Q136402413, Rookie Q136402414, Champion Q136402415, Ultimate Q136402416, Mega Q136402417, Armor Q136403254, Hybrid Q136416649). en and ja labels on nearly all; ko on 64, zh-hans on 5, zh-hant on 4.
**Against the Reference Book:** 1,202 of the 1,326 match by English name; the level agrees for 982 of those checked (one differs: Rapidmon, which exists as Armor and as Ultimate).
**Labels:** `labels/2026-11-29_digimon-labels.txt` (3,515 lines): the official ko, zh-hans and zh-hant names (and ja where missing) on 1,195 items.
**Missing (124):** 59 Digimon without an item (Gemmon, Ficusmon, Rootmon, Sekiryumon, Suzumon, Volvemon, Nosferamon, Artiomon, Atratusmon, Albatusmon, HeliosBoamon, Habakirimon, Shoutmon X5S, Shoutmon X4S, Shoutmon X3SD, Shoutmon X3GM, Omnimon Zwart Defeat, Yoxtu!Yoxtu!mon, Argomon, Argomon, Argomon, Argomon, Eosmon, Eosmon, Eosmon, Antylamon, Omnimon Alter-B, BlackMachGaogamon, NEO, MetalGreymon + Cyber Launcher …), and 65 forms the book lists as entries of their own (Sistermon Ciel (Awakened), Sistermon Noir (Awakened), Sistermon Blanc (Awakened), Luminamon (Nene Version), HerculesKabuterimon (X Antibody), Growlmon (X Antibody), Gaiomon: Itto Mode, IceLeomon (X Antibody), Thundermon (X Antibody), Gotsumon (X Antibody), Crabmon (X Antibody), OmniShoutmon (X Antibody) …). **Open:** whether a form (X Antibody, a Mode, an Awakened state) gets its own item, as the book counts it, or stays with its base Digimon (Wikidata has some forms as items already); then a CREATE from the book (names in five languages, level class, the detail page as source).
**Batch** `2026-11-29_digimon-create.txt` (580 lines): the 58 with a level (NEO's is *Unknown*: left out) created as the recent items are (P31 the level class, P1080 the Digimon universe Q108461595, P8345 the franchise, the book's detail page as source), names in all five languages; Recheck before release: six of the names (Argomon, Eosmon, Antylamon, Arcadiamon, RookChessmon, BishopChessmon) exist already as form items with a bracket (*Argomon (Champion)*, *RookChessmon (Black)*), so they were taken out; 19 more exist under another English romanisation (matched by the Japanese name: Susanoomon, Fanglongmon …) and get the book's spelling as alias; 26 CREATEs remain. Wikidata models forms as items of their own (93 with a bracket or *X*), so the book's 65 form entries can follow that precedent: matched by base name and form first.
**Forms (Trummler, 2026-11-29: every named form an item, no brackets in the label):** of the 65 form entries, 50 had an item already under Wikidata's form patterns (*Agumon X* for the book's *(X Antibody)*, *Gallantmon Crimson Mode* for *: Crimson Mode*; the Japanese names write a full-width Ｘ, so matched after NFKC), and the book's *MetalGreymon (Vaccine)* is the plain MetalGreymon (Q3221418, alias). `2026-11-29_digimon-forms-create.txt` (`_scripts/digimon-forms.mjs`): 14 forms created (the three Awakened Sistermon, Luminamon Nene Version, Shoutmon King Version, Whamon Champion, the 2006 and 2010 anime versions of Agumon, Falcomon, Kudamon, Crowmon, Greymon, MetalGreymon, Bommon, Beelzemon), label without brackets, the book's spelling as alias, five languages, level class, the detail page as source. Three of last night's CREATEs (two Omnimon forms, Starmons) turned out to exist already and were merged by other editors.
**Rating:** ➕.
**First appearance (2026-12-03, `_scripts/fandom-game-debuts.mjs digimon`):** the Digimon Wiki's box field `debut`.
- `2026-12-03_digimon-wiki-debuts.txt`: 201 lines (Agumon, Greymon, Devimon => *Digital Monster Ver. 1*; Palmon => *Ver. 4*; Beelzemon X => *Digimon World 4* …), sourced to the wiki page.
- 153 Digimon first appear in Bandai's official online encyclopedia (*Digimon Encyclopedia*, formerly *Digimon Reference Book*, launched 2007-06-25), which had no item. `2026-12-03_digimon-encyclopedia-create_PRE6.txt` creates it (P31 *online encyclopedia*, P123 Bandai, P856 digimon.net/reference). `_POST6_digimon-encyclopedia-debuts.txt` adds the 153 debuts (`DESC:` placeholder, `resolve-id.mjs`).
- Next family: the virtual pets and devices. The Digimon Wiki's *Category:Virtual Pets* holds 19 lines (*Digimon Pendulum*, *Vital Bracelet BE*, *D-3*, *D-Scanner* …), each with its versions on the line's page. Wikidata has only *Digital Monster Ver. 1* to *5* (Q136483644 …: P31 *digital pet* + *electronic toy*, P176 Bandai, P179 the line, P577). About 60 debuts wait on the versions (*Pendulum 1.0: Nature Spirits*, *Vital Bracelet Digivice -V-* …), plus *Digimon Chronicle X* (19) and the *Xros Wars* manga (14).

**Episodes (Wikidata build, 2026-12-03; Trummler: the whole family):** every TV episode of ten series from the Digimon Wiki (`_scripts/fandom-episodes.mjs <key> 6`): a category per series, {{episode}} with `ep`, `title` (the English title), `japanese` and the Japanese airing first in `airdate`. On the Pokémon model, without P4908 (Wikidata has no seasons for them, Fusion aside).
- `_<key>-episodes-create_PRE6`: Adventure 54, 02 50, Tamers 51, Frontier 50, Data Squad 49, Fusion 79 (Xros Wars and Hunters numbered on), App Monsters 52, Adventure: (2020) 67, Ghost Game 68, Beatbreak 49 (aired by today). Two specials without a number (Data Squad's DVD episode, Ghost Game's recap) keep P179 without P1545.
- `_POST6_<key>-episodes-order`: P155 / P156 by number. Not yet: *Digimon Adventure tri.* (films) and *Digimon Project*.
