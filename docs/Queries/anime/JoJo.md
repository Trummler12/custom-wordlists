# Wikidata Query Analysis: JoJo's Bizarre Adventure

What Wikidata offers for the JoJo topics, and how far it can serve as their source. Planned topics (Trummler, 2026-11-11): Characters and Stands, both split by Part.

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
- ➕[Model: Parts and anime seasons](#model-parts-and-anime-seasons)
- ➕[Characters](#characters)
- ➕[Stands](#stands)
- [Rules](#rules)

## ➕Model: Parts and anime seasons

**On Wikidata (checked 2026-11-11), the structure is sound; only the labels weren't:**
- The manga *JoJo's Bizarre Adventure* (Q696918) has its nine Parts as *has part(s)* (P527) with *series ordinal* (P1545) 1 to 9, and each Part is *part of the series* (P179) Q696918 with the same ordinal and *follows* / *followed by*: Phantom Blood Q2608646, Battle Tendency Q763781, Stardust Crusaders Q963289, Diamond Is Unbreakable Q3026116, Golden Wind Q2558642, Stone Ocean Q3083883, Steel Ball Run Q2738699, JoJolion Q22343522, The JOJOLands Q116795917.
- The anime series (Q28930028) has six seasons the same way (P179 with ordinal), each *based on* (P144) its Part(s): season 1 Q17053197 (Parts 1 and 2), Stardust Crusaders Q16354846, Diamond Is Unbreakable Q22674161, Golden Wind Q55615102, Stone Ocean Q106570650, Steel Ball Run Q133859292.
- So the **Part index of a character** is the P1545 of the Part its P1441 points to; a season adds nothing the Part doesn't, but it is what marks an anime appearance (see Rules).
- **Labels:** the de labels of the seasons were placeholders ("JoJo’s Bizarre Adventure/Staffel 3"), the Parts had no de label and "Manga-Serie" as description, the it labels of the seasons were descriptions (one with a typo), pt descriptions read "4 Parte do Anime e Mangá Jojo". Batch `2026-11-11_jojo-works-labels.txt` (123 lines): every Part gets "Part N" in its en, de, it and pt description and the aliases *JoJo's Bizarre Adventure Part N* / *JoJo Part N* (en, de); every season the title as de and it label and a description naming the Part it adapts; the ja label of Diamond Is Unbreakable. Golden Wind carries the vandal alias "Valerias favorite part" (en), which QuickStatements can't remove: **a hand edit**.

## ➕Characters

**Source:** the official portal `jojo-portal.com/en/anime/<season>/character/NN/` (Japanese names as text; despite `/en/`, the pages are Japanese) for Stardust Crusaders (32 pages, enemies under their Stand's name, the user's name in the profile), Diamond Is Unbreakable (33), Golden Wind (29), Steel Ball Run (16). Stone Ocean's page loads by script; Parts 1, 2, 8 and 9 have no character pages.
**Batches:** 54 characters of Parts 4, 5 and 7 created 2026-11-11; `2026-11-11_jojo-characters-edit.txt` (Keicho Nijimura, Ghiaccio, Yuya Fungami, Melone, Trish Una); `2026-11-11_jojo-part3-users-create.txt` (CREATE, the 23 Stand users of Part 3 without an item, Daniel J. D'Arby to Cameo); `2026-11-11_jojo-anime-links.txt` (37 lines: the anime season, and the Part where missing, for the older items the portal lists). Every character created here has P1441 to its Part *and* its season, with the portal page as source.
**Left:** Parts 1, 2, 6, 8 and 9 have no official per-character page (Stone Ocean's loads by script): research `_data/Prompts/JoJo_Parts_1_2_6_8_9_Characters.md`.
**First appearance (2026-11-30, `_scripts/fandom-char-debuts.mjs jojo`):** none of the 279 character items had P4584. jojowiki's box gives `mangadebut`: Parts 1 to 5 count their chapters through ("[[Chapter 440]]" opens Golden Wind), from Part 6 each Part counts its own ("[[SO Chapter 1]]", "[[SBR Chapter 2]]", "[[JJL Chapter 1]]"); a chapter marked `{{Mo}}` only mentions the character and is skipped (Jotaro is mentioned in chapter 113, appears in 114). `2026-11-30_jojo-character-debuts.txt` (269 lines): P4584 the Part, sourced to the whole series' chapter for Parts 1 to 5 (P248 Q696918, P792 the overall number) and to the Part's own chapter after. Checked against each item's own P1441: all but two debut in a Part the item already lists, and those two rightly not (Norisuke Higashikata I and Rina appear first in *Steel Ball Run*, chapter 40). Left: 10 whose box gives no chapter (Dio's mother, the frog, Pink Dark Boy …).

## ➕Stands

**On Wikidata (2026-11-11): none.** *Stand* (Q2294863) exists, but no item is an instance of it, and it is itself typed an instance of *superpower*.
**Model** (as *Devil Fruit*, Q1156774, is built): *Stand* becomes a class, P279 *superpower* (Q1047698), batch `2026-11-11_jojo-stand-class.txt` (1 line; dropping its P31 is asked in `_data/Wikidata/narration/Persona_And_Power_Items.md`). Each Stand: P31 *Stand*, P1441 the Part(s) and season(s) it appears in. Its user links it by *superhuman feature or ability* (P2563), whose value-type constraint accepts any subclass of *superpower*.
**Source:** each portal page names its character's Stand (`<h3 data-type="STAND NAME">`, Steel Ball Run `stand-name-ja`) with a description ("仗助のスタンド。…"): 86 Stands from 87 pages.
**Batch:** `2026-11-11_jojo-stands-create.txt` (CREATE, 86 Stands; 148 items under *Stand* on 2026-11-28; the class batch is imported): en label (the original band and song names, the manga canon), ja label and ja *official name* (P1448) from the page, P31 *Stand* and P1441 per Part and season with the page as source. *Echoes* is one item (the page shows ACT3, kept as ja alias). **Follow-up after the import:** P2563 from each user to its Stand (the mapping: `_data/jojo/stands.json`, page => user => Stands; `sten.tsv` the en names; it needs the new QIDs).
**Localized names** (Trummler, 2026-11-11: the app offers manga-canon or localized names, and the localized ones belong in a statement, not an alias): the English anime renamed many Stands for copyright reasons (*Sticky Fingers* => *Zipper Man*). Model: the label keeps the original; each English name is *official name* (P1448, en) with the qualifier *applies to work* (P10663) = the anime season or the VIZ manga it is used in. P10663 is an allowed qualifier of P1448 and already used about 190 times on character names (*nickname*, P1449); the build picks the P1448 whose P10663 is an anime work, else the label. **Done (2026-11-11):** the research answer was a lead only (anime and VIZ columns nearly always identical, several wrong); the names come from jojowiki's infobox field `engname`, whose variants carry a release tag (`_data/Prompts/done/JoJo_Localized_Names.md`, Reading 1). Labels follow jojowiki's canonical names (*Super Fly*, *Little Feet*, *Tohth*, *Death Thirteen*, *Telence T. D'Arby*, *Chaka*), the three *Tomb of the Boom* Stands are one. Batches `2026-11-11_jojo-stands-create_PRE2.txt` (84 Stands, 90 localized names) and `2026-11-11_jojo-part3-users-create_PRE2.txt` (23 users, 22 localized names); the users' P2563 follows as `backlog/2026-11-11_POST2_jojo-stand-users.txt`. German names: research `_data/Prompts/German_Names_JoJo_MHA.md`.
**Open:** Stands of Parts 1 to 2 (none: Ripple users), 6, 8 and 9: research `_data/Prompts/JoJo_Parts_1_2_6_8_9_Characters.md`.

## Rules

- **Part filter:** a box per Part (Trummler, 2026-11-11), read from P1441 => Part => its P1545; an entry shows when any ticked Part holds it.
- **`manga-only`** (as designed for Dragon Ball, `anime/Dragon_Ball.md`): no P1441 to an anime work of the franchise. For JoJo the anime works are the **seasons** (P31 *anime television series season*, Q100269041), which the Dragon Ball class list (series, film, OVA, special) doesn't hold: the rule's class list gains Q100269041. With the anime links batch, every character of the portal has its season; Parts 8 and 9 (no anime) are manga-only by definition, and characters of Parts 1 to 7 that the anime cut need no extra statement, as they simply lack the season.
- **QoL (Trummler's idea, for #35):** ticking a Part that has no anime (8, 9) switches `manga-only` on; switching `manga-only` off unticks those Parts. The set "Parts without anime" needn't be kept by hand: a Part no season is *based on* (P144) is one.
- The same pattern holds for One Piece, Dragon Ball and Naruto with Boruto (manga chapters beyond the anime); each needs its anime works typed and linked.

## Episodes (Wikidata, 2026-12-03: held back; built 2026-12-11)

The TV anime (Q28930028) has no episode items. jojo.fandom.com was tried (`fandom-episodes.mjs jojo`) and dropped: its "18 (44)" numbers have gaps (38, 74, 117 to 119, 153 to 164 missing), Stardust Crusaders has 53 pages for 48 episodes, and OVA and Netflix pages share the template. JoJo's Bizarre Encyclopedia (jojowiki.com) is clean (season, episode, airdate; the official portal cited per episode) but has no Wikidata ID property to chain the episodes by. Open: build from jojowiki.com with the order in the CREATE batch itself (P155 / P156 only in a POST resolved by label + series), or propose a JoJo Wiki ID property.


**Built (2026-12-11):** from jojowiki.com (`fandom-episodes.mjs jojowiki 4`; the generator now takes a non-Fandom host with `urlBase` and `noId`, so no P6262 and the order POST waits for the ordinals): `2026-12-11_jojowiki-episodes-create_PRE4.txt` (released: dupsearch only namesakes, Stands and songs; preflight clean), 190 CREATEs, seasons 1–5 (26, 48, 39, 39, 38; overall 1–190 without gaps), en from the box title, ja the box kanji, P577 the Japanese airing (178; 12 boxes without a parseable date), the episode page as reference. Read from the `{{Episode Infobox}}` pages named `Episode n` / `SC|DU|GW|SO Episode n` ("12 (38)" = place in season and overall); left out: language subpages (`…/it`), the recap *GW Episode 13.5*, the OVA and drama pages. Held: Steel Ball Run (season 6, Netflix then cinemas, no Japanese TV date). `backlog/2026-12-11_POST4_jojowiki-episodes-order.txt` is a placeholder for P155/P156 by ordinal after the import.
## [to Navigation](#navigation)

**Golden Wind recap specials (2026-12-14, Trummler):** three 特別番組 aired in a weekly slot (Inizio del vento aureo between 13 and 14, determinazione between 21 and 22, destino between 28 and 29; jojowiki numbers them 13.5, 21.5, 28.5). The official news pages (jojo-animation.com, now redirected; Wayback copies of 2026) give the title, the range and the broadcast (Friday 25:05 = the Saturday date). Built on the filler model: P31 episode + clip show (Q1257934), P179 the series **without** an ordinal, P4908 the Golden Wind season, P155/P156 to the episodes around them on the special only (the regular chain stays 126 => 127) => `jojo-golden-wind-recaps-create` (3 CREATEs, en/de/it/ja). Note: jojowiki's overall numbers on these pages (127.5 …) are one too high; the episode pages say 13 = 126. The Diamond Is Unbreakable spin-offs Trummler mentioned (Thus Spoke Kishibe Rohan OVAs) wait for the Specials prompts.
