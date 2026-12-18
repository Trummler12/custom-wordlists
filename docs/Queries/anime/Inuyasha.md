# Wikidata Query Analysis: Inuyasha

What Wikidata offers for Inuyasha, and how far it can serve as a source.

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
- ❌[Episodes](#episodes)

## ❌Episodes

**Series:** [Inuyasha (Q21587460)](https://www.wikidata.org/wiki/Q21587460), the 2000 anime, 167 episodes in 6 season items; *The Final Act* (2009, 26) is a series item of its own (Q3728811), built 2026-12-11 (below)

**Check (2026-12-04):** 30 episodes had items (seasons 1 and 2, with P4908 but no overall number).

**Wikidata build (2026-12-04):** `fandom-episodes.mjs inuyasha` from inuyasha.fandom.com's pages "Episode N" ({{Episode infobox}}: title, Season, Piece = the place in the season, Nihongo, Airdate). The wiki numbers *The Final Act* on (168 to 193): cut at 167. 12 boxes (35, 52, 72 to 79, 166, 167) lack Season and Airdate: the season from where the seasons start (1, 28, 55, 83, 111, 139), no P577. The 30 existing items get P6262, P179 + P1545 and P577 where missing. Batches: `inuyasha-episodes-create_PRE7` (137 + the 30), `POST7_inuyasha-episodes-order`.

**Assessment:** barely anyone knows individual episodes' titles, so no list topic; the build completes the family on Wikidata (Trummler, 2026-12-03: complete the episode families).
**The Final Act (2026-12-11):** `fandom-episodes.mjs inuyashafa 6`: the wiki's pages Episode 168 to 193, renumbered 1 to 26 on Q3728811 (`minOverall`), no seasons; the boxes write their fields in two spellings (`Nihongo` / `nihongo`, `Airdate` / `airdate`), both read => `2026-12-11_inuyashafa-episodes-create_PRE6.txt` (released after dupsearch and preflight; 26, ja labels and P577 on all), `POST6_inuyashafa-episodes-order` (P155/P156 by wiki ID). Neither series item has P8345 (franchise), so the episodes carry none.

**Yashahime episodes (2026-12-14):** [Yashahime (Q97171756)](https://www.wikidata.org/wiki/Q97171756) and its two season items had no episodes. `fandom-episodes.mjs yashahime 9` from the Inuyasha Wiki's pages "Episode N (Hanyō no Yashahime)" (boxes written both `{{Episode infobox` and `{{Episode_infobox`): `2026-12-14_yashahime-episodes-create_PRE9.txt` (48 CREATEs; P4908 season 1 = 1–24, season 2 = 25–48 with the Wikipedia episode list as reference; one stray comma after a Japanese title removed by hand). Order as `POST9`.
