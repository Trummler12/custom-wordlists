# Minecraft

Planned topic (Trummler, 2026-11-28), part of Gaming in the PR order. First pass 2026-11-28.

## Legend

✅ ready · ➕ minor gaps · ✖️ lots of gaps

## Navigation

[Gaming](../README.md#gaming)
- [Sources](#sources)
- ➕[Mobs](#mobs)
- ✖️[Blocks, Items, Biomes](#blocks-items-biomes)
- [Model: what Wikidata can hold](#model-what-wikidata-can-hold)

## Sources

- **The game itself.** Mojang publishes the current release's assets: the version manifest (`piston-meta.mojang.com/mc/game/version_manifest_v2.json`), the client jar with `assets/minecraft/lang/en_us.json`, and an asset index with the language files of **144 locales** (`resources.download.minecraft.net`). Keys name each thing: `entity.minecraft.creeper`, `block.minecraft.crafting_table`, `item.minecraft.diamond_sword`, `biome.minecraft.plains`. Release 26.3 (2026-11-28): 1,275 blocks, 590 items (besides blocks), 167 entities, 67 biomes, 54 enchantments. The **mobs** are the entities with a spawn egg (`item.minecraft.<mob>_spawn_egg`): 88.
- These are the official names in every language the game ships (de *Werkbank*, *Diamantschwert*, biome *Ebene*), so labels can come from them without a translation step.

## ➕Mobs

**On Wikidata:** class *Minecraft mob* (Q113904998), 228 items: the whole franchise (Dungeons, Story Mode, Legends, Earth, April Fools mobs, removed ones). Model per item: P31 Q113904998, P1441 and P4584 *Minecraft* (Java Edition Q25445348, Bedrock Q6016926), P1080 *Minecraft universe* (Q26945014), P170 Mojang Studios; identifiers mostly minecraft.wiki (P12473 Weird Gloop) and Fandom.
**Against the game (2026-11-28, `_scripts/minecraft-mob-labels.mjs`):** of the 88 mobs, 78 have a *Minecraft mob* item; Villager (Q111515116), Piglin (Q114351858) and Ender Dragon (Q98962795) have items typed only as fictional species; 7 have none (Breeze, Camel Husk, Copper Golem, Happy Ghast, Nautilus, Parched, Zombie Nautilus: mostly 2025–2026 additions).
**Labels:** only 2 had a de label. `2026-11-28_minecraft-mob-labels.txt`: the official names in 39 languages on 81 mobs, with a short description where the item had none in de, es, fr, it, pt, nl, pl, ru, ja, zh (so *Biene* the mob stays apart from the bee).
**Fame:** sitelinks are thin (82 in all). A topic would tier editorially or by the game's own grouping (passive / neutral / hostile / boss), which Wikidata doesn't hold yet.
**Open, for when Gaming is the focus:** the 7 new mob items (a CREATE, the game as source), *Minecraft mob* on the three species items, the passive / neutral / hostile grouping, and whether the topic is the Java Edition's mobs (88) or the franchise's (228).

## ✖Blocks, Items, Biomes

**On Wikidata:** next to nothing: *Minecraft block type* 8 items, *Minecraft item* 3, no biome class. The game has 1,275 blocks, 590 items, 67 biomes, all named in 144 languages.
**Open, a decision for Trummler:** whether these become topics, and if so, whether Wikidata should hold them (about 1,900 CREATEs; notability: the game itself and minecraft.wiki as sources, a Project chat question first) or the build reads the game's files directly for them. Many blocks are variants (16 colours of wool, wood types), so a topic would group them (wool, logs, ores) rather than list all.
**The game's own classification (2026-12-01, `gaming/Minecraft_Classification.md`):** read from 26.3: the kind tags (103 block, 24 item, nested: `#stairs` => `#wooden_stairs`), the code classes (unobfuscated since 26.1), 61 block families, the colour and copper collections, the creative tabs and the item components. Every block with an item but *Air* and the dry grass pair, and every item but three books, sits in an official group. Bedrock's creative groups give 58 of the kind tags translated names (29 languages). The Project chat reply (Infovarius, 2026-11-30: a block type is P31 *block type* and P279 *Minecraft block*) fits it; the reply draft is in `_data/Wikidata/video_games/Minecraft_Blocks_Model.md`.
**Build, first steps (2026-12-01; model and decisions in `gaming/Minecraft_Classification.md`):**
- **`2026-12-01_minecraft-kind-classes-create_PRE7.txt`** (`mc-kind-classes.mjs`, from `_data/minecraft/kind-classes.json`): 81 kind classes.
  - Labels: en "Minecraft <kind>", de from the German Minecraft Wiki's titles or the game's names.
  - Each class carries its minecraft.wiki ID.
  - The tag goes in as a `mul` alias and as the source only where the class is exactly that tag.
  - *planks* reuses Keepright! ler's Q141550434 (with *Overworld planks* / *Nether planks* below it).
- **In the backlog until `_PRE7` is in**, each resolved by `mc-resolve-cls.mjs`:
  - `_POST7_minecraft-kind-classes-tree.txt`: 18 P279 between the new classes.
  - `_POST7_minecraft-blocks-items-create-1` to `-10` (`mc-blocks-items-create.mjs`): 1,642 CREATEs, 1,120 blocks with an item and 522 items. Each has:
    - labels in the game's 39 main languages and the resource ID as a `mul` alias
    - P31 block type or item type, and P279 its narrowest kind class (343 blocks without one stay under *Minecraft block*)
    - P462 for the 320 members of the colour sets
    - P1441 game, Java and Bedrock (1,547 where `bedrock-samples` lists the same ID), plus franchise, universe and creator
  - `_POST7_minecraft-existing-blocks-items.txt` (`mc-existing-update.mjs`): the 15 blocks and items that already had an item (*Stone*, *Crafting Table*, *Ender Pearl*, four swords, *Diamond Pickaxe* …), completed without replacing anything.
- **Checked before release:**
  - lint and the duplicate search
  - members per class, and en and de label + description unique
  - every minecraft.wiki ID a real article (no redirect, no disambiguation)
- **Fixed on the way:**
  - *Block of Stripped Bamboo* was under *stripped log*.
  - The filled map was under *explorer map*.
  - *Map* matched a "Minecraft world" item.
  - Three language files carry stray line breaks.
  - Some names were in decomposed Unicode.
- **Import (2026-12-01):**
  - Parts 1, 2 and 4 to 7 arrived whole (`verify-batch.mjs`).
  - In parts 8, 9 and 10, 120 CREATEs timed out ("No success flag set in API result"), and one hung in part 3. None of them exists (`_scripts/mc-create-check.mjs`; the API's list of new items agrees), and none was made twice.
  - `2026-12-01_minecraft-blocks-items-create-11.txt` repeated those 121. Imported and verified: all 1,642 exist once each.
  - The Serbian names with quotes landed with a backslash (`Делић грнчарије \"Пецарош\"`): the generator wrote them through `JSON.stringify`, and QuickStatements unescapes nothing. Fixed in the generator; `lint-batch.mjs` now flags `\"`.
- **P4584** (`mc-block-first-wiki.mjs`, then `mc-block-first-game.mjs`; batch `mc-block-first-batch.mjs`, `MC:` placeholders resolved by `mc-resolve-mc.mjs`): 1,180 of 1,658 decided, released as `2026-12-01_minecraft-blocks-items-first-appearance.txt`.
  - Game and wiki: the first language key, the wiki's first "Added" line, and the version page naming the item.
  - The game's version alone, for an item on a shared wiki page (*Bamboo Door* on "Wooden Door"), counts only where that version's own page adds it by name or group ("Added colored beds") and speaks of no rename. The rename can be in words ("Renamed grimstone to deepslate") or in an ID table (`cod_mob_spawn_egg || cod_spawn_egg`).
  - Not taken:
    - a release, whose page sums up its snapshots (*Acacia Planks*: key from 1.7, the planks from 13w43a)
    - oak, the default wood: *Oak Boat* is Indev's boat under the key of 15w41a
  - Keys of the Flattening (17w47a): the wiki's table of old and new translation keys gives the old key (`tile.redNetherBrick.name`, 16w20a).
  - On the item's own page (not one shared by name, as the music discs are), the page's first Java line counts, where that version's page names the item and the game's key is no older: 101 more (*End Stone* b1.9-pre3, *Block of Iron* Classic 0.26), `2026-12-01_minecraft-blocks-items-first-appearance-2.txt`. Early versions are matched by their wiki ID (P12473), since they carry no P348 of that form.
  - Open: 377. Mostly the first member of a shared page under a later key (*Oak Door*, *Red Bed*), and items whose first version's page calls them by an older name (*Poppy* as Rose, *Dirt Path* as Grass Path).
- **P186 made from material** (`_scripts/mc-materials.mjs`, `2026-12-01_minecraft-materials.txt`, 363 statements):
  - Blocks of a block family get the family's base (*Andesite Stairs* => *Andesite*, *Oak Sign* => *Oak Planks*). Left out are the logs of a wood family (the planks come from them), hanging signs (made from stripped logs) and cobbled forms (mined from the base, not made of it).
  - Tools take their material tag (`#diamond_tool_materials` => *Diamond*; the wooden ones take the class *planks*; the stone ones cobblestone, blackstone and cobbled deepslate).
  - Armour takes its repair tag (`#repairs_leather_armor` => *Leather*); not chainmail, whose repair item is the iron ingot.
  - The five tool items that existed before carry real-world materials (*diamond* Q5283, *iron* Q677); those stay.
- **Names over time** (`_scripts/mc-name-history.mjs` reads the language files of all 927 versions into `_data/minecraft/name-history.json`; `mc-name-history-batch.mjs` => `2026-12-01_minecraft-name-history.txt`): 1,842 P1448 in English, with P3415 / P3416 the first and last version under that name, and P580 / P582 their dates. The 184 old names also go in as en aliases (*Wooden Stairs* => *Oak Wood Stairs* => *Oak Stairs*).
  - **Old keys:** a block's names before 17w47a run through its old key. The wiki's table of old and new translation keys pairs 106 rows wrongly (`tile.cloth.black.name` beside `white_wool`: the colour rows go by another order). A pair holds only where the game agrees (the old key's last name and the new key's first one alike, or sharing a word with no clashing colour). 78 of the 106 were re-paired by name.
  - **Main line only:** the backports 1.7.6 to 1.7.10 (and 1.5.2, 1.6.4, 1.8.9, 1.16.5, 26.1.2) came out between the next version's snapshots. By date they made *Oak Trapdoor* flip between "Trapdoor" and "Wooden Trapdoor" (`_data/minecraft/backport-versions.json`).
  - **Slips:** one name between two runs of another, taken from a different block (*Sandstone Slab* read "Red Sandstone Slab" in 14w32a to 14w32d), is dropped.
  - **German stays out:** from 1.6 on it comes from the asset index, which Mojang updates after the fact (23w16a's index already has 1.20.3's "Niedriges Gras"). Its versions aren't the game's.
- **Not yet:** copper states (P1552), block sets.

## Model: what Wikidata can hold

Survey 2026-11-29 (Trummler asked what is worth modelling: mob groups, removed and April Fools content, vote candidates, versions down to each snapshot, Bedrock, Dungeons, Education, mob variants). Ordered by how much each would carry.

| Area | On Wikidata now | Source that would carry it | Proposal |
| :--- | :--- | :--- | :--- |
| **Java versions** | none: no item for any release or snapshot, no P348 on the edition | Mojang's version manifest: **927** versions with id, type and time (103 releases, 763 snapshots: 437 weekly, 189 pre-releases, 69 release candidates, 39 of the new style, 5 April Fools; 26 old beta, 35 old alpha) | an item per version: P31 a class *Minecraft: Java Edition version*, P348 the id, P548 the version type (*stable*, *unstable*, *pre-release*, *release candidate*, *alpha*, *beta*: all existing values), P577 the time, P155 / P156 the neighbours, P361 the release a snapshot leads to (Mojang's article per snapshot names it), P12473 the wiki page. Notability: structural, once content points to it (see next row). |
| **Introduced in** | Allay and Armadillo have only *inception* (P6949, a date) | the version items above; the version a thing appears in, from the game's files (a mob appears with its lang key) or Mojang's changelog | P4584 *first appearance* to the snapshot (and, as a second value, the release): any item of the game can then be grouped by update. Finding the snapshot from the game itself means reading the jars of the versions in between (a bisection, about ten jars per mob). |
| **Bedrock versions** | none | Mojang's `bedrock-samples` repository tags every release and preview | the same model, a class of its own; after Java. |
| **Updates** (*Tricky Trials*, *The Garden Awakens*) | only a soundtrack item | minecraft.net | an item per named update or drop, P361 of the edition; the releases P361 of it. |
| **Hostile / neutral / passive / boss** | nothing | the game holds spawn categories (monster, creature, ambient, water …), not behaviour; the classification is the wiki's and Mojang's articles' | classes *hostile Minecraft mob* etc., P279 *Minecraft mob*, as the mobs' P31; the official wording needs a source first (research prompt below). |
| **Variants and types** | Minecraft Earth's variants as P279 of their mob (Albino Cow, Ashen Cow, Skewbald Chicken …) | the game's data: `data/minecraft/<mob>_variant/` (cat, wolf, frog, pig, cow, chicken), plus villager professions and biome types, horse colours, axolotls, parrots, rabbits, tropical fish | an item per variant, P279 its mob like Earth's, named from the lang files; a few hundred. |
| **Removed and April Fools content** | nothing marks it | the manifest (April Fools snapshots by id), the changelogs | P582 *end time* or P2669 on the removed; April Fools mobs with P4584 their April snapshot. |
| **Mob Vote** | candidates exist only where another game has them (Iceologer via Dungeons, Moobloom via Earth); no vote items; Glare, Rascal, Tuff Golem, Crab, Penguin have no item | Mojang's articles per Minecraft Live | an item per vote (P31 *vote*, P361 its Minecraft Live, P1346 the winner), the candidates with P1344 *participant in*. |
| **Spin-offs** | Dungeons 104 mobs, Earth 58, Story Mode 27, Legends next to none | each game | already modelled by P1441; Legends and Dungeons' blocks and weapons are the gaps. |
| **Education Edition** | the game item only | the game: its element and compound blocks (118 elements) | a link to science: P1074 or *depicts* from the element blocks to the elements; small and clean. |
| **Blocks and items** | a fresh tree with two answers at once: *Minecraft concept* (2026-09, Keepright! ler) above *Minecraft block type* and *item type* (2023, Tomodachi94); *Crafting Table* is both instance and subclass of *block type*, *Minecraft block* an instance of it, *Stone* a subclass of *Minecraft block* | the game's lang files (1,275 blocks, 590 items) | settle the pattern first, as for mobs: each block P31 *Minecraft block type* (the way mobs are P31 *Minecraft mob*). A question for the two editors and Project chat before any CREATE. |

**Also found:** *Minecraft mob* (Q113904998) holds mod mobs too (Alex's Caves, Lycanite's Mobs, Mowzie's Mobs: their description already says *modded Minecraft*): a class *Minecraft mod mob* would keep the game's own list clean.
**Order, if Trummler agrees:** versions (Java) => *first appearance* on the mobs => groups and variants => vote and removed => blocks after the pattern is agreed. The versions are the backbone: the rest points to them.

**Core items (created 2026-11-29):** Java Edition version Q142327211, Bedrock Edition version Q142327213, passive / neutral / hostile / boss Minecraft mob Q142327214 / Q142327215 / Q142327217 / Q142327218 (Mojang's own grouping: minecraft.net/article/minecraft-mobs), Minecraft Mob Vote Q142327220; mod mobs use the existing Q141448659. Next: `2026-11-29_minecraft-java-versions-create_PRE1.txt` (927 versions, root), then `_scripts/mc-version-batches.mjs links` (P361 / P155 / P156), then first appearance from `_scripts/mc-lang-history.mjs` (each key's first and last version, read from the game's jars by range). Bedrock: bedrock-samples only reaches back to 2022, so another source is needed.

**Progress (2026-11-29, night):** versions CREATE importing. *First appearance* for 39 of the 88 mobs where the game's files (`_data/minecraft/lang-history.json`: each translation key's first and last of the 927 versions, read from the jars) and the wiki's Java history agree: `backlog/2026-11-29_POST1_minecraft-mobs-first-appearance.txt` (placeholders VER:<id>, resolved by `_scripts/mc-resolve-ver.mjs` once the versions are in). Not agreed: 16 mobs older than Beta 1.8 (the files name entities only from then on), 26 whose debut snapshot is missing from Mojang's manifest (Beta 1.9 prereleases, 12w38a, 16w39a, 18w08b) or whose key was renamed in 1.11 (vindication_illager), 7 with no matching wiki line. Behaviour groups: 16 mobs with a Mojang page that states theirs (`2026-11-29_minecraft-mob-behaviour.txt`); the other 72 in the research prompt `Minecraft_Mob_Behaviour_Per_Mob.md`.

**Removed and April Fools mobs, from the files (2026-11-29):** entity keys that vanish before the latest version: the 1.13 renames (snowman, villager_golem, evocation_illager, vindication_illager, illusion_illager: 1.13-pre4), zombie_pigman => zombified_piglin (20w08a), illager_beast => ravager (19w05a), cod_mob / salmon_mob (18w21b); and the April Fools mobs: moon_cow (23w13a_or_b), batato, mega_spud, plaguewhale, toxifin, poisonous_potato_zombie (24w14potato), angry_ghast and fourteen pet_* (25w14craftmine), living_block (26w14a). Their names come from those versions' language files; a CREATE per April mob (P31 *Minecraft mob*, P4584 its April snapshot) once the versions exist.

**Released 2026-11-29 (morning):** version links (`2026-11-29_minecraft-java-versions-links.txt`: 742 P361, 774 P155, 779 P156; neighbours missing from the manifest left out), first appearance for 39 mobs, the 8 April Fools mobs (CREATE, P4584 their snapshot), 36 named variants (22 predefined tropical fish, 14 villager professions: P31 *Minecraft mob*, P279 their mob, names in 39 languages). Blocks: question drafted in `_data/Wikidata/_new/Minecraft_Blocks_Model.md` (for Trummler to post).

**Released 2026-11-29 (noon):** the way back from each snapshot: `2026-11-29_minecraft-java-releases-parts.txt` (742 P527 on 70 releases, P1545 the order by release time, so number 1 is the first snapshot). **Next:** first appearance for the 49 mobs without agreement: most name a version Mojang's manifest lacks (12w38a, Classic and Indev builds, *Beta 1.9 Prerelease*), so those versions need items first (from minecraft.wiki's version pages); the rest are lang keys renamed later (Llama in the files from 18w02a only), where the wiki stands alone; the wiki parser must take the first history line, not the first "Added <mob>" (Chicken matched "Added chicken jockeys"). Blocks and items: 2 + 2 items on Wikidata, so their first appearance waits for the blocks model (Project chat draft).

**Released 2026-11-29 (evening):**
- The 333 versions outside the manifest linked (`backlog/…_minecraft-java-versions-links-2.txt`, `_scripts/mc-version-links-all.mjs`): 735 P361 / P155 / P156 that pointed outside the manifest, 126 new P527 and 41 renumbered (their P527 removed and set again, so it runs after the parts batch).
- Mobs, second pass (`2026-11-29_minecraft-mobs-first-appearance-2.txt`, `mc-mob-first2.mjs`): 32 more first appearances from the wiki's Java history, the first line "Added <mob>" (followed by an end or a full stop, so not "Added chicken jockeys"), checked against the 39 agreed ones (no wrong one; 17 left open, e.g. wolves' plural, the Ender Dragon's "boss mob").
- Mobs, third pass (`2026-11-29_minecraft-mobs-first-appearance-3.txt`, same script): plurals (wolves, endermen), former names (zombie pigmen), a HistoryLine's continuation lines ("Added the ender dragon." under Beta 1.9 Prerelease 4), followers like "as a mob" / "with a placeholder drop", version IDs with underscores (Classic 0.24_SURVIVAL_TEST: creeper, pig, skeleton, zombie) and the new snapshot names (26.2 "snap1" => *26.2-snapshot-1*: sulfur cube): 13 more, still no wrong one on the agreed. Open: camel husk, pufferfish, ravager (no "Added" line in the Java history), zombified piglin (its first line's version is "release").
- Effects' first appearance where the version was missing (`backlog/…_minecraft-effects-first-appearance.txt`, 22, placeholders until the effects are in).
- Bedrock Edition (Trummler: official sources first): 847 versions from minecraft.wiki's categories, Pocket Edition included (`_PRE1`, `mc-bedrock-versions.mjs` / `mc-bedrock-create.mjs`), 568 sourced to Mojang's own changelog (feedback.minecraft.net, minecraft.net) that the page cites, the rest to the page. **Next (POST1):** their links like the Java ones.
  - Links (imported `_PRE1` 2026-11-29, no errors): `2026-11-29_minecraft-bedrock-versions-links.txt` (`mc-bedrock-links.mjs`): P361 the release a beta / preview leads to (547), P155 / P156 (699 / 702), on each release P527 its betas and previews in order (547, P1545), sources as for the item (1,665 lines on Mojang's changelog). Infobox names without a page stay out (*W10 Beta v0.12.0.1*, *Alpha Realms build 4*, *v0.15.5 alpha*, *1.2.16*, *Preview 1.19.0.67*).
  - Date fix: a beta's release period ("July 10 ~ 26, 2019") had no single date, so four betas were never created (`2026-11-29_minecraft-bedrock-betas-create_PRE1.txt`, now from the period's first day), and four whose period crossed a month ("March 26 ~ April 2, 2020") got its last day (`2026-11-29_minecraft-bedrock-beta-dates-fix.txt`). Left out: 27.0 (dated "Q1 2027"), two unreleased Pocket Edition builds. **After this PRE1:** rerun the links and keep only the lines the first batch lacks.

**Released 2026-11-29 (afternoon):**
- Mob behaviour, second round (`2026-11-29_minecraft-mob-behaviour-2.txt`, 16 mobs: 8 passive, 7 hostile, the Nautilus neutral), from the per-mob research; conditional ones (Camel Husk, Cave Spider, Zombie Horse, Zombie Nautilus, Sulfur Cube) and those only named in a baby article or a "passive and neutral" list stay unclassed.
- Mob Votes: an item for each of the seven votes 2017 to 2023 (`_PRE5`, P31 *Minecraft Mob Vote*, P361 Minecraft Live, date, winner), then the candidates (`2026-11-29_minecraft-vote-candidates.txt`: Barnacle, Great Hunger, Glare, Rascal, Tuff Golem, Penguin, Crab created as *unused video game feature*; every candidate P1344 its vote; Wildfire existed as Q114362152). The biome candidates (Taiga, Desert, Savanna; 2019's "mountains", since renamed) wait for the biome items.
- Biomes and enchantments (`2026-11-29_minecraft-biomes-enchantments-create.txt`, 110 items; classes Q142330081 / Q142330083).
- Effects (Trummler: potion effects apart from the others): classes *Minecraft effect* and *Minecraft potion effect* (`_PRE4`), then 41 effects (`backlog/…_POST4_minecraft-effects-create.txt`): 21 potion effects by minecraft.wiki's Potion tables (Resistance through the Turtle Master, Wither through Bedrock's Potion of Decay; Levitation's potion key exists but no such potion), names in 39 languages, P4584 where the version has an item (18); Fatal Poison (Bedrock only) with its English name.
- The versions missing from Mojang's manifest (`_PRE6`, 333 items from minecraft.wiki's version categories: old snapshots and pre-releases, pre-Classic to Infdev builds, experimental snapshots; server-only builds, overview pages and upcoming versions left out; P348 where the id is one). **Next (POST6):** their P361 / P155 / P156 / P527 like the others, and the first appearance of the 49 mobs and 22 effects whose version is among them.

**Prepared for approval (2026-11-29):** biomes (67) and enchantments (43) from the game's language files, names in 39 languages: `backlog/2026-11-29_minecraft-biome-enchantment-classes_PRE3.txt` (classes *Minecraft biome* and *Minecraft enchantment*, P279 *Minecraft concept*) and `backlog/2026-11-29_POST3_minecraft-biomes-enchantments-create.txt` (110 CREATEs, P31 placeholders CLS_BIOME / CLS_ENCHANTMENT). Trummler decides whether these go to Wikidata (the blocks question stays with Project chat); first appearance later, cross-checked as for the mobs.
