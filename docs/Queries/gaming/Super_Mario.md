# Super Mario

First pass 2026-11-29 (a candidate under Gaming: the Super Mario Wiki lists every character by the work it first appears in).

## Legend

✅ ready · ➕ minor gaps · ✖️ lots of gaps

## Navigation

[Gaming](../README.md#gaming)
- [Sources](#sources)
- ✖️[Characters](#characters)

## Sources

- **Super Mario Wiki** (`mariowiki.com`, MediaWiki, not Fandom; its pages are Wikidata's *Super Mario Wiki ID*, P8256, 1,352 items): *List of characters by first appearance* (2,892 entries in 203 sections, one per work, games, cartoons, manga and books alike), *List of characters* (alphabetical), and lists of enemies, bosses and playable characters by first appearance.
- **Wikidata:** the universe *Super Mario universe* (Q20203549, P1080 on 446 items, levels and places included), the franchise *Mario* (Q4803535; **not** Q12379, which is Mario himself), *WarioWare* (Q1897415) and *Wario* (Q8065610) beside it. Classes: *Mario franchise character* (Q33093124), *video game character*, *Mario franchise enemy* (Q33095807), *fictional species*.

## ✖Characters

**Check (2026-11-29, `_scripts/mario-first.mjs`, data `_data/mario/first.json`):** of the list's 2,892 entries, 211 have an item (by P8256, after the wiki's redirects, or by exact en label among the universe's items); 85 of those carry P4584. 173 of the 203 debut works have an item (by P8256, or by title among games, films, series and comics). Without an item: mostly bit characters of the cartoons (*Saturday Supercade*: 60, *The Super Mario Bros. Super Show!*), of *Mario's Time Machine* (54 historical figures), *Club Mario* (30), the Kodansha manga (99) and recent games.
**What the list means:** the first appearance *within the Mario series, as a character*. Two consequences, both checked by hand on the first draft:
- Guests and real people get their Mario debut, not theirs (Animal Crossing's Villager under *WarioWare: Smooth Moves*, Splatoon's Inkling under Smash 4, Final Fantasy's Cactuar, Kirby's Whispy Woods; Elvis Presley and Magic Johnson under the *Super Show*): only items of the Mario universe or franchises count, no humans.
- A species gets the game where one of them first acts as a character (Wiggler speaks in *Super Mario 64*, Boo in *Super Mario Bros. Deluxe*, Chain Chomp in *Paper Mario*), while the species debuted long before as an enemy: items typed *fictional species*, *Mario franchise enemy* or *class of fictional entities* are left out (Sledge Bro, untyped, by hand). Their debut belongs to the *List of enemies by first appearance*, a second pass.
**Batches (2026-11-29):**
- `2026-11-29_mario-first-appearance.txt` (38 lines): P4584 for the individuals and groups that lacked it (the Koopalings => *Super Mario Bros. 3*, Toadsworth and Petey Piranha => *Sunshine*, Shadow Queen => *The Thousand-Year Door*, the babies => *Yoshi's Island* …), the list page as source.
- `2026-11-29_mario-wiki-ids.txt` (8 lines): P8256 on works matched by title (*Wario Land 4*, *Mario & Luigi: Brothership*, the Kodansha manga …).
- `2026-11-29_mario-wiki-id-duplicates-removal.txt` (12 lines): 12 items carried the same page twice, once with spaces and once with underscores (*Tropical Freeze*, *Captain Toad*, *Super Mario Run*, voice actors); the spaced copy goes, so the item resolves once.
- Enemies, second pass (`mario-first.mjs enemies`, the *List of enemies by first appearance*: 2,331 entries in 112 works, 91 with an item): `2026-11-29_mario-first-appearance-enemies.txt` (54 lines, only items typed as species, enemy or class: Goomba's kin, Bob-omb => *Super Mario Bros. 2*, Boo, Chain Chomp, Thwomp => *Super Mario Bros. 3*, Hammer Bro., Piranha Plant, Blooper => *Super Mario Bros.* …), `2026-11-29_mario-wiki-ids-enemies.txt` (2 more IDs: Ptooie, Ukiki).

**CREATEs, playable first (Trummler, 2026-11-29: the most important first where the source tells them apart, complete in the long run):** `mario-first.mjs playable` reads the *List of playable characters by first appearance* (273), `_scripts/mario-create.mjs playable` builds `2026-11-29_mario-playable-create.txt` (111 CREATEs) and `2026-11-29_mario-playable-wiki-ids.txt` (12 existing items get P8256). Per page:
- **Debut:** the page's own `first_appearance` (the list gives the first *playable* one: Baby Yoshi appears in *Super Mario World*, is playable in *Tetris Attack*); its work by P8256 or title.
- **Names:** the page's *Foreign names* table (Goombella: *Gumbrina*, *Goomélie*, クリスチーヌ): ja 106, it 90, es 86, fr 83, de 77, zh and ko 46 to 63. The wiki marks most tables "unsourced" (no citation added); the page itself states them and is the item's source, so they stay.
- **Class:** *Mario franchise character* (Q33093124), *fictional species* for a species infobox (the playable enemies of *Puzzle & Dragons*), *group of fictional characters* for the Sprixie Princesses; Mini Bomb Kart (an item) left out. A bracket in the page title goes into the description (*Harry (Mario Golf)* and *Harry (Mario Tennis series)*).
- **Existing items:** a namesake doesn't count (Charlie, Kate, Alex of other works); an item counts if its description points to the Mario or DK world or it sits in the Mario universe or franchise (Banzai Bill carries *Bomber Bill*). Guests of other series (the wiki's *Third-party characters*: Bomberman, Rayman) only by their Japanese name, never created; Conker's item has no Japanese label and stays for later.
- Left: 6 whose debut has no item (*Green House*, *Stroke & Match Golf*, *Donkey Kong: Barrel Blast*'s Kass and Kalypso …).

**All the rest (2026-12-11; `mario-create.mjs all`, filtered by `_scripts` review scripts):** `2026-12-11_mario-all-create.txt` (2,154 CREATEs) and `2026-12-11_mario-all-wiki-ids.txt` (5: Blanka, Chun-Li, Dhalsim, Zangief, Shroob, each checked on the wiki).
- **Left out of 2,219 drafts:** 24 forms of another character, the minigames, real people (Lou Albano, Helmut Kohl), list and disambiguation pages, 21 pages without content, redirects (King and Queen Croacus), *Kong* (an item already), *Player*, *Star Ship*, *Black chest*, *Magikoopa Mob*, 3 drafts twice in the batch, and *MC Ballyhoo & Big Top* (Q138028611 exists; found by `create-dupsearch.mjs`, the only real one of its 43 hits).
- **Same label and description:** 112 pairs told apart by the bracket of the page title, one de pair (*Mini-Yoshi*, held by Yoshi Kid Q142336740) by the en name.
- **Wiki IDs:** the name-matched draft had 47 lines; 42 matched a namesake (another work's character of the same name) and went. Those 42 characters get a CREATE in a later round.
- Checks: lint 0, dupsearch reviewed, create-preflight 1 hit (fixed).

**Next:** the 42 namesake characters of the ID round; the forms (a P31 or "form of" model first).
**Rating:** ✖️.

## [to Navigation](#navigation)
