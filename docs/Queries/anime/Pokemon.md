# Wikidata Query Analysis: Pokémon (Anime)

What Wikidata offers for the Pokémon (Anime) topics, and how far it can serve as their source.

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
- ✖️[Characters](#characters)
- ➕[Locations](#locations)
- ❌[Episodes](#episodes)
- ✖️[Openings (theme songs)](#openings-theme-songs)
- ➕[Films](#films)
- ➕[Video Games](#video-games)

## ✖Characters

**Associated List:** [list of Pokémon anime characters (Q1138546)](https://www.wikidata.org/wiki/Q1138546)  
**Definition:** [is a list of](https://www.wikidata.org/wiki/Property:P360): [anime character](https://www.wikidata.org/wiki/Q80447738), [present in work](https://www.wikidata.org/wiki/Property:P1441): [Pokémon](https://www.wikidata.org/wiki/Q239937)

**✖️Pokémon Adventures:**  
**Associated List:** [list of Pokémon Adventures characters (Q1016697)](https://www.wikidata.org/wiki/Q1016697)  
**Definition:** [is a list of](https://www.wikidata.org/wiki/Property:P360): [character](https://www.wikidata.org/wiki/Q95074), [present in work](https://www.wikidata.org/wiki/Property:P1441): [Pokémon Adventures](https://www.wikidata.org/wiki/Q964721)

**Check (2026-10-07):** The definition finds 8 anime characters (Pokémon Adventures: 8 with subclasses). 313 characters overall are linked to the Pokémon universe, the anime, its series or Adventures.  
**Rating:** stays ✖️.

## ➕Locations

**Sibling:** [Pokémon (Games): Locations](../gaming/Pokemon.md#locations), the same list; analyzed there.

## ❌Episodes

**Associated List:** [list of Pokémon Original Series episodes (Q91682098)](https://www.wikidata.org/wiki/Q91682098)  
**Definition:** [is a list of](https://www.wikidata.org/wiki/Property:P360): [television series episode](https://www.wikidata.org/wiki/Q21191270), [part of the series](https://www.wikidata.org/wiki/Property:P179): [Pokémon](https://www.wikidata.org/wiki/Q846649)  
**Assessment:** Barely anyone knows individual Episodes’ Titles; Also, “Original Series” may imply “Horizons” might be behind another list - the definition however doesn’t distinguish (needs checking)

**Wikidata build (2026-12-03; Trummler: the whole family, not only the episodes some debut needs):**
- **Series counts (Trummler, 2026-12-04: every count that holds, as with the regional Pokédex numbers):** each episode and season has P179 the whole anime (Q239937) with the overall number, and P179 its generation series with the number within it (EP the Original Series Q846649, AG Q3008253, DP Q556918, BW Q48967002, XY Q14880799, SM Q12971613, JN Q67955198, HZ Q115733264; seasons the same by their number). `pokemon-series-numbers.mjs` => `2026-12-07_pokemon-series-numbers.txt` (1,358 episodes, 29 seasons, the Mega Evolution special without a number). The old items under Q239937 / Q115733264 the generator missed (EP030, DP001, JN005, HZ001, HZ002, the Horizons seasons 2 to 4) are merged (`2026-12-04_pokemon-duplicate-merges.txt`).
- **Have:** 33 episode items (EP001, EP002, a few others, and the 25 created for character debuts that day), on the model of *Pokémon, I Choose You!* (Q7208759):
  - P31 *anime television series episode* (Q102364578), P179 the whole anime and the generation series, each with its number (above), P4908 the season
  - P577, P495 Japan, P364 Japanese, P8345 the franchise, P4845 the Bulbapedia ID, P155 / P156
  - Seasons (P31 *anime television series season*, Q100269041): 1 to 5 are linked to the anime with P1545 and P155 / P156. Items exist for 2, 6 to 10, 14, 24, 25 and 26 without that link. 11 to 13, 15 to 23 and 27 to 29 have none (checked by label).
- **Source:** Bulbapedia, read by its API (`_scripts/bulbapedia-episodes.mjs` => `_data/pokemon/episodes.json`).
  - 1,395 episodes: EP001–EP276 and AG, DP, BW, XY, SM, JN, HZ.
  - Fields: code, English and Japanese title, first Japanese and US airing, prev / next.
  - The seasons come from its pages S01 to S29 (`bulbapedia-seasons.mjs` => `seasons.json`): each season's episode table assigns them (S01 Indigo League, EP001 to EP080 with the dub's own order …).
  - Without a season: the banned ones (EP018, EP035, EP038 …) and the latest Horizons episodes (S29 lists only four so far).
  - The Bulbapedia code is the P4845 value as it stands. The Pokémon Wiki counts apart (its TB085 is Bulbapedia's EP083).
- **Plan:**
  1. Seasons (PRE): create 11 to 13, 15 to 23 and 27 to 29, and link all 29 to the anime (P179 Q846649 with P1545 n and P155 / P156), with P580 / P582 from their episodes and P1113 their count.
  2. Episodes (POST): every episode without an item.
     - P179 Q846649 with P1545 the overall number (EP: the code's; later ones: Bulbapedia's `altepcode`, EP1332 => 1332), P4908 the season, P155 / P156 by the prev / next codes, P577 the first Japanese airing (qualifier P291 Japan), P495, P364, P8345, P4845.
     - Labels: en the English title, ja the Japanese one. Descriptions "episode of the Pokémon anime series" / "Folge von Pokémon". de titles where a source gives them (the Pokémon Wiki's `de_title`, matched by date).
     - Existing episodes get what they lack.
  3. Then the films, specials and OVAs the same way (Bulbapedia's movie and special pages).
- **Batches (2026-12-03):**
  - `_pokemon-seasons-create_PRE4` (15 seasons) with `_POST4_pokemon-seasons-order` (all 29 linked and in order).
  - `_pokemon-episodes-create-1_PRE5` and `-2_PRE5` (1,321 episodes) with `_POST5_pokemon-episodes-links` (3,384 lines: P155 / P156, P4908 for the new seasons, and Bulbapedia's overall number for the 25 episodes of that morning, which had the Pokémon Wiki's).
  - Placeholders `ID:P4845:<code>` and `DESC:season <n> of the Pokémon anime`, resolved by `_scripts/resolve-id.mjs` after the imports.
  - Left out: episodes without an English title or Japanese date (the banned EP035 *Legend of Dratini*, the Horizons episodes not yet aired).
  - Rebuilt after PRE4 was in (Trummler: wait for the seasons, so the CREATEs carry them): PRE5 now 1,326 episodes, every one with its P4908 season; POST5 down to 2,724 lines (P155 / P156 only). The 5 more than before were episodes the wrong Pokémon Wiki codes had hidden as "existing". `seasons.json` had lost the colon in the Horizons names again (fixed by hand).
  - `_POST5_pokemon-episodes-de-labels` (1,353 lines): German titles from the German PokéWiki's season lists (`_scripts/pokewiki-de-titles.mjs`, matched by Japanese date). Titles two episodes share get a description by season or code first.
  - Still to do: the films and specials (Bulbapedia; *Mega Evolution Special I* already has an item).



## ✖Openings (theme songs)

**Associated List:** [list of Pokémon theme songs (Q4189250)](https://www.wikidata.org/wiki/Q4189250)  
**Definition:** [is a list of](https://www.wikidata.org/wiki/Property:P360): [theme music](https://www.wikidata.org/wiki/Q1193470), [used by](https://www.wikidata.org/wiki/Property:P1535): [Pokémon](https://www.wikidata.org/wiki/Q239937)  
**Assessment:** Barely anyone knows individual Episodes’ Titles.

**Check (2026-10-07):** The definition matches nothing: no theme music item has *used by* (P1535) = Pokémon.  
**Rating:** ✖️ (was 🔵).

## ➕Films

**Associated List:** [list of Pokémon films (Q5352741)](https://www.wikidata.org/wiki/Q5352741)  
**Definition:** [is a list of](https://www.wikidata.org/wiki/Property:P360): [film](https://www.wikidata.org/wiki/Q11424), [part of the series](https://www.wikidata.org/wiki/Property:P179): [Pokémon](https://www.wikidata.org/wiki/Q97138261)

**Check (2026-10-07):** 25 films via the definition with subclasses (1 without), 26 linked to the series overall. Not yet compared with the real number.

**Check (2026-11-03):** 26 by the definition (P179 Q97138261), 25 with an ANN ID: the 23 anime films from *The First Movie* (1998) to *Secrets of the Jungle* (2020), the TV special *Mewtwo Returns*, the short *The Mastermind of Mirage Pokémon* and the live-action *Detective Pikachu*. The double release of 2011 is one item with the series link plus an item for each half, which carry none. Outside it: shorts and the announced *Wild Card* (2027). **Candidate rules:** `live-action`, `upcoming`, as for the other anime.
**Rating:** ➕ (was 🔵).

## ➕Video Games

**Sibling:** [Pokémon (Games): Video Games](../gaming/Pokemon.md#video-games), the same list; analyzed there.

## [to Navigation](#navigation)
