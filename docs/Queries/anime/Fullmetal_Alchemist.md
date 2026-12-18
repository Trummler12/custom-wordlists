# Wikidata Query Analysis: Fullmetal Alchemist

What Wikidata offers for Fullmetal Alchemist, and how far it can serve as a source.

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

**Series:** [Fullmetal Alchemist: Brotherhood (Q437808)](https://www.wikidata.org/wiki/Q437808), 64 episodes; the 2003 anime (51) not yet

**Check (2026-12-04):** no episode items for Brotherhood.

**Wikidata build (2026-12-04):** `fandom-episodes.mjs fmab` from fma.fandom.com's pages "Episode N (2009 Anime)" ({{Episode Infobox}}: en title, "japan airdate = 2009 April 5"; no Japanese title in the box, so no ja label). Batches: `fmab-episodes-create_PRE3` (64), `POST3_fmab-episodes-order`.

**Assessment:** barely anyone knows individual episodes' titles, so no list topic; the build completes the family on Wikidata (Trummler, 2026-12-03: complete the episode families).

**The 2003 anime (2026-12-14):** [Fullmetal Alchemist (Q711257)](https://www.wikidata.org/wiki/Q711257) had 1 of its 51 episodes. `fandom-episodes.mjs fma2003 8` from the FMA Wiki's pages "Episode N (2003 Anime)" (the same wiki and box as Brotherhood): `2026-12-14_fma2003-episodes-create_PRE8.txt` (50 CREATEs; en the box title, P577 the Japanese airing). The boxes give kanji only up to episode 16; the Japanese titles of the rest come from the Media Arts Database (series C10657, the episodes M61168 …; agrees with the 16 boxes up to ruby readings), each with its MADB ID (P7886). Episode 51 has none there ("[サブタイトルなし]"). The generator now keeps only what stands before a line break in the kanji field ("太陽に挑む者<br>Taiyō …"). Order as `POST8`. Dupsearch: only Brotherhood episodes of the same title.
