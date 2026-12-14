# Wikidata Query Analysis: Bleach

What Wikidata offers for Bleach, and how far it can serve as a source.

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
- ❓[Characters](#characters)

## ❓Characters

**Franchise:** [Bleach (Q904)](https://www.wikidata.org/wiki/Q904); manga [Q12685666](https://www.wikidata.org/wiki/Q12685666), anime [Q5362638](https://www.wikidata.org/wiki/Q5362638).

**Check (2026-12-07):** 118 characters tied to the franchise, manga or anime have no *first appearance* (P4584); 50 of them have 3 or more sitelinks.

**First appearance (2026-12-07, `_scripts/fandom-manga-debuts.mjs bleach`):** the Bleach Wiki's box has `manga debut` (`[[Chapter 1|Volume 1, Chapter 1]]`), `anime debut` and `video game debut`. P4584 the manga, sourced to the chapter itself (S248 the manga, S792 the chapter), the model of `fandom-char-debuts.mjs` (MHA, Demon Slayer, Dragon Ball, JoJo).
- `2026-12-07_bleach-manga-debuts.txt` (108).
- Left out: 9 anime-only characters (Jin Kariya, Koga Kuchiki, Muramasa, Shūsuke Amagai …: the episodes have no items), Ashido Kanō (field "N/A").
- A character with a manga debut came first in the manga: the anime followed the manga throughout.

**Remaining characters (2026-12-11, `_scripts/fandom-characters.mjs bleach Category:Characters Category:Male Category:Female` => `fandom-characters-create.mjs bleach`):** 589 pages, 485 with a box, 325 with an item. The box has no Japanese field: the lead's {{Translation|…|黒崎 一護|…}} gives it. Debut "Volume 1, Chapter 1" read as the chapter; the four films by title (*Memories of Nobody*, *The DiamondDust Rebellion*, *Fade to Black*, *Hell Verse*).
- `2026-12-11_bleach-characters-create.txt` (16): Senna, Sōjirō Kusaka, Homura and Shizuku, Kokutō, Murakumo …, P1441 the film or the anime.
- `2026-12-11_bleach-character-wiki-ids.txt` (6): Don Kanonji (Q3713550 *Misaomaru Kanonji*) and Äs Nödt (Q15918468) were found only by name (no manga link on their items), Aizen's ID moves from the redirect *Sōsuke_Aizen* to the page.
- Left: subpages (".../Anime Continuity", ".../Expanded Universe"), list and group pages (gangs, clans, *Karakura High School Students*), pages with an empty debut, Zabimaru's and Shino's ja matches (the item is Renji's, or carries another page).

**Rating:** ❓ until a list topic is analysed (sitelinks, the wiki's categories).

## [to Navigation](#navigation)
