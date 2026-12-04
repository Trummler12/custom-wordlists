# Wikidata Query Analysis: Apex Legends

What Wikidata offers for the Apex Legends topics, and how far it can serve as their source.

## Legend

✅ Wikidata **already in use** as Source  
☑️ Wikidata **approved** as Source  
🔵 Good Wikidata Coverage expected (**not checked yet**)  
➕ Wikidata only has **minor Gaps**  
✖️ Wikidata has **LOTS of Gaps**  
❌ Wikidata **not viable** at all  
❓ Viability not yet clear

## Navigation

[Gaming](../README.md#gaming)
- ➕[Legends](#legends)
- ✖️[Characters](#characters)
- ✅[Weapons](#weapons)

## ➕Legends

**Associated List:** -  
**Definition:** -  
**Assessment:** No list defined yet for Legends in particular

**Check (2026-10-07):** Only one Apex Legends character exists on Wikidata, and it is 1 of our 26 legends.  
**Rating:** ➕ (was ✖️; rechecked 2026-11-28: all 28 legends carry P1441 *Apex Legends*). Before: the legends would have to be added first.
**Official source (2026-10-29):** EA's character hub (`ea.com/games/apex-legends/apex-legends/characters-hub`) has a page per legend, `characters-hub/<slug>`, whose title names the legend and its role as text ("Wraith – Interdimensional Skirmisher – Apex Legends™ Characters"); the body loads by script. 28 legends: our 26 plus Axle and Sparrow. On Wikidata only Catalyst (Q138313136, P1441 without a reference) and Loba (Q138312967, no P1441) existed.
**Batch** (`2026-10-29_apex-legends.txt`, 33 commands, imported and verified 2026-10-30: all 28 legends carry P1441 *Apex Legends* with the reference): the other 26 created, P31 *video game character* and P1441 *Apex Legends* (Q61478103), each referenced to its legend's page; Loba gets both, Catalyst the reference.

<!-- @agent(#35) from #38 · 2026-10-29 · OPEN
Decided: Apex legends checked (this file, Legends): EA's character hub lists 28 legends, each with a page of its own; all 28 are on Wikidata once the batch above is imported.
Ask: our legends.json has 26; Axle and Sparrow (EA's pages characters-hub/axle and characters-hub/sparrow) are missing.
Refs: this file, Legends
-->

## ✖Characters

**Associated List:** [list of Apex Legends characters (Q115552341)](https://www.wikidata.org/wiki/Q115552341)  
**Definition:** [is a list of](https://www.wikidata.org/wiki/Property:P360): [character](https://www.wikidata.org/wiki/Q95074), [present in work](https://www.wikidata.org/wiki/Property:P1441): [Apex Legends](https://www.wikidata.org/wiki/Q61478103)

**Check (2026-11-29):** 30 items carry P1441 *Apex Legends*: the 28 legends (P31 *video game character*) and two others. The wiki's character category (`apexlegends.wiki.gg/wiki/Category:Characters`, 73 pages) adds about 45 non-playable ones (Kuben Blisk, Evelyn Witt, Big Sister, Amer Singh, …), whose infobox names their appearances: mostly *Stories from the Outlands* shorts, in-game events (*The Legacy Antigen*) and comics, none of which has an item. **Next:** items for those works first (each NPC's primary source), then the NPCs.  
**Rating:** ✖️ (was 🔵).

## ✅Weapons

**Associated List:** [list of Apex Legends weapons (Q109600055)](https://www.wikidata.org/wiki/Q109600055)  
**Definition:** [is a list of](https://www.wikidata.org/wiki/Property:P360): [fictional weapon](https://www.wikidata.org/wiki/Q15720870), [present in work](https://www.wikidata.org/wiki/Property:P1441): [Apex Legends](https://www.wikidata.org/wiki/Q61478103)

**Check (2026-10-07):** No fictional weapon is linked to Apex Legends.  
**Batch (2026-11-29):** `2026-11-29_apex-weapons-create.txt` (`_scripts/apex-weapons.mjs`, 34 CREATEs): the 31 firearms of the wiki's Weapon page by type and the three ordnances; no item existed (Titanfall's weapons have none either). Model as Wikidata has Team Fortress' and Strinova's weapons: P31 *video game weapon* (Q124980912) plus the fictional class of the type (assault rifle, submachine gun, light machine gun, sniper rifle, shotgun, handgun; *fictional rifle* for the marksman weapons, *fictional bow* for the Bocek, *fictional hand grenade*, *fictional grenade weapon* for the Arc Star), P1441 the game; source the game itself (P248; EA has no weapon page) with the weapon's wiki page. Labels as mul. Left out: game-mode weapons (Throwing Knife, EPG-1, Power Sword, the *FINAL FANTASY VII* Buster Sword), April Fools' variants, Mythic / kitted variants, skins. The list's definition (P360 *fictional weapon*, P1441 the game) then reads all 34.  
**Rating:** ✅ (was ✖️; imported 2026-11-29).

## [to Navigation](#navigation)
