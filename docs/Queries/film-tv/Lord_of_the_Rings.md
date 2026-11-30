# Wikidata Query Analysis: The Lord of the Rings

What Wikidata offers for the The Lord of the Rings topics, and how far it can serve as their source.

## Legend

✅ Wikidata **already in use** as Source  
☑️ Wikidata **approved** as Source  
🔵 Good Wikidata Coverage expected (**not checked yet**)  
➕ Wikidata only has **minor Gaps**  
✖️ Wikidata has **LOTS of Gaps**  
❌ Wikidata **not viable** at all  
❓ Viability not yet clear

## Navigation

[Film & TV](../README.md#film--tv)
- ➕[Characters](#characters)

## ➕Characters

**Associated List:** [list of Middle-earth characters (Q1204735)](https://www.wikidata.org/wiki/Q1204735)
**Definition:** [is a list of](https://www.wikidata.org/wiki/Property:P360): [character from J.R.R. Tolkien's legendarium (Q15731071)](https://www.wikidata.org/wiki/Q15731071), [from narrative universe](https://www.wikidata.org/wiki/Property:P1080): [Tolkien's legendarium (Q81738)](https://www.wikidata.org/wiki/Q81738)

**Check (2026-10-23):** the definition finds 588 and only 23 of our 30: the class is hardly used (6 items directly), and the characters are typed by their people instead, the hobbits as *Hobbit* (Q74359), outside the class tree. Missing so: Frodo, Bilbo, Samwise, Merry, Pippin, Gollum, Shelob.
By *character* (Q95074) with subclasses: 789 linked to the legendarium (P1080), the Silmarillion's characters included, and 110 linked to *The Lord of the Rings* (Q15228) by P1441. Both find all 30 of ours.
**Fame:** sitelinks follow our tiers very closely (Spearman 0.89): tier 1 at ranks 1 to 13, tier 3 down to rank 50.
**Gaps in our list:** Isildur, Thranduil, Gil-galad, Círdan, the Mouth of Sauron, Dáin II Ironfoot, Glóin, Goldberry (ranks 17 to 43); groups like the Nazgûl, the Rohirrim and the Fellowship only with groups.
**Query:**
```sparql
SELECT DISTINCT ?item WHERE {
  ?item wdt:P1441 wd:Q15228 ; wdt:P31/wdt:P279* wd:Q95074 .
}
```
**Rating:** ➕. The topic is *The Lord of the Rings*, so the novel's P1441 draws the line Wikidata can draw; the legendarium would add the Silmarillion. The list's definition should use *character* (Q95074).

## [to Navigation](#navigation)

**Video games (2026-11-29, `_scripts/franchise-games.mjs`):** of the 45 games the English list article *List of Middle-earth video games* links, 5 are tied (P8345 / P179 / P144) to the novel or the franchise. Wikidata has no media-franchise item for Middle-earth to use as P8345 (only Jackson's film trilogy Q190214), and P144 *based on* would need the source per game (novel or films). Open: a franchise item, or P144 per game.
**Franchise item (Trummler, 2026-11-29: yes):** *Middle-earth* (Q142330074, media franchise, P144 the three books, P1080 the legendarium, P170 Tolkien); `2026-11-29_middle-earth-franchise-links.txt` sets it as P8345 on the 26 untied games (the parodies *Bored of the Rings* and *The Boggit* left out), the game series, both film trilogies, *The Rings of Power* and the books.
