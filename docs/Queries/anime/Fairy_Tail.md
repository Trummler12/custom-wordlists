# Wikidata Query Analysis: Fairy Tail

What Wikidata offers for Fairy Tail, and how far it can serve as a source.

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

**Series:** [Fairy Tail (Q16510277)](https://www.wikidata.org/wiki/Q16510277), 328 episodes over three runs (2009, 2014, 2018); its 9 season items exist, no episodes

**Check (2026-12-04):** no episode items (the 9 under the series are its seasons).

**Wikidata build (2026-12-04):** `fandom-episodes.mjs fairytail` from fairytail.fandom.com's pages "Episode N" ({{Character Template (Episode)}}, numbered through all runs): en the FUNimation dub's title, else the wiki's; ja from "Story Kanji Title". No P4908: the box has no season. Batches: `fairytail-episodes-create_PRE4` (328), `POST4_fairytail-episodes-order`.

**Assessment:** barely anyone knows individual episodes' titles, so no list topic; the build completes the family on Wikidata (Trummler, 2026-12-03: complete the episode families).

**Seasons (2026-12-11, held):** none of the 328 episodes has P4908. The 9 season items (Q6570654 … Q57079946) follow an older split: their sitelinks go to enwiki pages that now count the three runs as seasons (1 = 1–175, 2 = 176–277, 3 = 278–328; 4–9 redirect elsewhere) and to itwiki's nine seasons; their P1113 (120, 24, 28, 25, 25, 25, 90, –, 51) fits neither cleanly. A season link waits for an official division (the Japanese DVD/Blu-ray series, as with Naruto Shippūden's Aniplex pages) and the answer to `_data/Wikidata/_new/Anime_Season_Sitelink_Conflation.md`.

**100 Years Quest episodes (2026-12-14):** [Fairy Tail: 100 Years Quest (Q124817637)](https://www.wikidata.org/wiki/Q124817637) had no episodes. `fandom-episodes.mjs ft100yq 1` from the Fairy Tail Wiki's pages "FT100YQ Episode N" ({{Character Template (100YQEpisode)}}): `2026-12-14_ft100yq-episodes-create_PRE1.txt` (25 CREATEs; no season items, as for the main series). By hand: the quotes in episode 2's title as “ ”; episode 9's Japanese title left out, the wiki gives it only in brackets "(白滅)" (unconfirmed; MADB has no record of the series yet). Order as `POST1`.
