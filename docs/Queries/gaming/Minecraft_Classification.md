# Minecraft: the game's own classification of blocks and items

The finest subclass tree that Minecraft defines itself, read from release 26.3 (2026-11-28). It covers every block and item without larger gaps. Trummler asked for it on 2026-12-01: "the finest and deepest subclass division that Minecraft officially supports, as wide and deep as the game's own modelling allows". It backs the Wikidata question in `_data/Wikidata/video_games/Minecraft_Blocks_Model.md` and the topic `gaming/Minecraft.md`.

**Data:** `_data/minecraft/classification.json`, one record per block and item: name (en, de), kind tags, code class chain, block family and role, colour or copper collection, creative tabs, item components, equipment slot.
**Scripts:**
- `_scripts/mc-class-read.mjs` reads the class files and runs no game code; since 26.1 the Java Edition ships unobfuscated, so class names are Mojang's own.
- `_scripts/mc-class-tabs.mjs` lists each creative tab's items.
- `_scripts/mc-classification.mjs` joins the layers.

## Contents

- [The layers the game defines](#the-layers-the-game-defines)
- [Coverage](#coverage)
- [The model](#the-model)
- [Worked examples](#worked-examples)
- [Items](#items)
- [What it answers](#what-it-answers)
- [Where Wikidata should differ](#where-wikidata-should-differ)
- [Caveats](#caveats)

## The layers the game defines

| Layer | Where | Size | Names | Shape | Use on Wikidata |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Registries** | `Registries` / the game's data reports | `block` 1,286, `item` 1,658 (529 of them not blocks), `entity_type`, `worldgen/biome`, `enchantment`, `mob_effect`, `potion`, `painting_variant`, `banner_pattern`, `jukebox_song`, `trim_pattern`, `trim_material`, `instrument`, `villager_profession`, the mob variants … | each entry has a lang key, so names in all **144** languages | flat; registries are disjoint | one metaclass each under *Minecraft concept* (Q141550113): *block type*, *item type*, *entity type*, *biome*, *enchantment* … |
| **Kind tags** | `data/minecraft/tags/block` (300), `/item` (236) | 103 block tags and 24 item tags say what a thing *is*; the rest say how it behaves (`mineable/pickaxe`, `needs_iron_tool`, `*_spawnable_on`, `supports_*`) | none in Java; Bedrock names 58 of them (row below) | **nested**: a tag can include another (`#stairs` => `#wooden_stairs`); a block can sit in several | **the P279 backbone**: one class per kind tag, P279 its parent tag |
| **Bedrock creative groups** | `resource_pack/texts/*.lang` in Mojang's `bedrock-samples`, `itemGroup.name.*` | 93 groups: Planks, Walls, Fences, Stairs, Slabs, Ores, Logs, Swords, Helmets, Pottery Sherds … | **29 languages** (de: *Bretter, Mauern, Zäune, Erze, Schwerter, Helme*) | flat; it matches Java's kind tags one for one where both exist | the labels for the kind classes |
| **Code classes** | `net/minecraft/world/level/block/*Block`, `…/item/*Item` | 256 block classes in use, 83 shared by two or more blocks; up to 5 levels (`CoralWallFanBlock` < `BaseCoralWallFanBlock` < `BaseCoralFanBlock` < `BaseCoralPlantTypeBlock` < `Block`) | internal English identifiers | a strict tree | only where a class groups blocks that no tag does (flower pots: `FlowerPotBlock`, 38; stained glass; coral fans; wall torches); 172 classes have a single block and add nothing |
| **Block families** | `net/minecraft/data/BlockFamilies` (the data generator's material sets) | **61 families**: 13 wood (Oak Planks with log, stripped log, button, fence, gate, sign, hanging sign, pressure plate, slab, stairs, door, trapdoor) and 48 stone and brick (Andesite with wall, stairs, slab, polished) | the base block's name | 26 roles (`slab` 59, `stairs` 57, `wall` 32, `chiseled` 12, `polished` 8, `bricks` 8, `cracked` 5 …) | groups of **parts**, not kinds: P361 *part of* "Oak block set", the role as qualifier |
| **Colour and copper collections** | `ColorCollection`, `WeatheringCopperCollection` in `Blocks` | 18 colour sets × 16 colours (wool, carpet, concrete, terracotta, glass, bed, banner, candle, shulker box …), 4 item sets (dye, bundle, harness, cushion); 16 copper sets × 4 weathering states × waxed or not | colours: `color.minecraft.*` in 144 languages; states: the block names | a variant dimension across a kind | the kind is already a tag (`#wool`); the colour => P462, the copper state => P1552 *has characteristic* |
| **Creative tabs (Java)** | `CreativeModeTabs` | 11 tabs: Building Blocks, Colored Blocks, Natural Blocks, Functional Blocks, Redstone Blocks, Tools & Utilities, Combat, Food & Drinks, Ingredients, Spawn Eggs, Operator Utilities | `itemGroup.*` in 144 languages (de *Baublöcke, Naturblöcke, Gebrauchsblöcke …*) | flat, overlapping (wool: Colored Blocks and Redstone) and reshuffled in 1.19.3 | the one layer that reaches almost everything: a coarse top level, P361 or a class each |
| **Item components** | `item_components` report | food 44, tool 38, weapon 44, equippable (head 8, chest 8, legs 7, feet 7, body 28), music disc (`jukebox_playable`) 22, pottery sherd 23, banner pattern 10, trim material 11, spawn egg (`entity_data`) 88, mob bucket 7, explorer map 17, dye 16, bundle 17 | no names of their own; Bedrock has most (*Records, Pottery Sherds, Banner Patterns, Mob Eggs*) | overlapping properties | classes for the kinds no tag holds: music disc, spawn egg, banner pattern, smithing template, food |
| **Materials** | `WoodType` (13), `BlockSetType` (18), `ToolMaterial` (7: wood, stone, copper, iron, diamond, gold, netherite), `ArmorMaterials` (9) | | the material's own block or item name | a variant dimension | P186 *made from material* (*Crafting Table* has it already) |

## Coverage

- **Blocks: 1,286.**
  - In a kind tag: 915.
  - In a block family: 390.
  - In a colour or copper collection: 408.
  - In a shared code class: 920.
  - In at least one of these groups: 1,115.
  - With an item: 1,129; of these, 1,127 sit in a group or a creative tab. The two left over are *Air* and the dry grass pair.
  - Without an item: 157. These are technical forms:
    - wall-mounted forms (`oak_wall_sign`)
    - potted plants (40)
    - crop stages (`carrots`, `beetroots`)
    - candle cakes
    - fluids, portals, `piston_head`, `moving_piston`, `cave_air`
- **Items, not counting blocks: 529.**
  - In a kind tag or with a kind-giving component or slot: 394.
  - In a creative tab: 506.
  - In neither: only `enchanted_book`, `knowledge_book` and `written_book`.

So the full tree has no larger gaps. The deepest levels come from tags and, for a few kinds, from code classes. The coarse top comes from the creative tabs. Blocks no kind tag holds are the unique functional ones (*Crafting Table*, *Beacon*, *Furnace*) and the plain mineral blocks (*Block of Diamond*, *Obsidian*). The functional ones sit directly under *Minecraft block* plus their tab. The mineral blocks sit in a stone family or under Building Blocks.

## The model

Infovarius's pattern from the Wikidata thread, followed through:

```
Minecraft concept (Q141550113)
├─ Minecraft block type (Q118274151)          metaclass: its instances are block types
├─ Minecraft item type (Q141551099)           metaclass
└─ …one metaclass per registry (entity type, biome, enchantment …)

Minecraft block (Q141550198)                  class: its instances are blocks placed in a world
└─ kind classes, from the tags (P279 chains), labels from Bedrock
   └─ each block type: P31 Minecraft block type, P279 its kind class(es)
```

- **Each block type** gets:
  - P31 *Minecraft block type*
  - P279 its narrowest kind class or classes (several are fine: *White Wool Slab* is a wool slab and so a slab)
  - P361 its block family (qualifier: the role)
  - P462 its colour
  - P186 its material
  - P1552 the copper state
  - P4584 its version
- **Each kind class** gets P279 its parent tag's class and no P31. It is a class of blocks, not a block type. The top kind classes are P279 *Minecraft block*.
- **Families** are items of their own, P31 a class *Minecraft block set*. Their members are joined to them by P361 and not by P279, because *Oak Stairs* is part of the oak set, not a kind of it.
- **Creative tabs** (superseded: they stay off Wikidata, see [Where Wikidata should differ](#where-wikidata-should-differ)):
  - Items P31 *Minecraft creative inventory tab*, each block type and item P361 the tab.
  - They are no subclass level, because they overlap and Mojang reshuffles them.
  - They still give a topic its coarse grouping in 144 languages.

The finest kind tree, blocks (103 tags; children indented; sizes counted on 26.3):

```
logs (48)                     Bedrock "Logs" / "Holz"
├─ logs that burn (40)
│  └─ oak logs (4: log, wood, stripped log, stripped wood) · spruce · birch · jungle · acacia · dark oak · mangrove · cherry · pale oak · poplar
├─ crimson stems (4)
└─ warped stems (4)
planks (13)                   "Planks" / "Bretter"
slabs (101)                   "Slabs"
├─ wooden slabs (13)
├─ wool slabs (16)
└─ concrete slabs (16)
stairs (97)                   "Stairs"
├─ wooden stairs (13) · wool stairs (16) · concrete stairs (16)
walls (32) · fences (14) └─ wooden fences (13) · fence gates (13)
doors (22) └─ wooden doors (13) · trapdoors (22) └─ wooden trapdoors (13)
buttons (15) ├─ wooden (13) └─ stone (2) · pressure plates (17) ├─ wooden (13) └─ stone (2)
all signs (52)                "Signs" / "Hanging Signs"
├─ signs (26) ├─ standing (13) └─ wall (13)
└─ hanging signs (26) ├─ ceiling (13) └─ wall (13)
ores (18)                     "Ores" / "Erze"
└─ coal · iron · copper · gold (3) · redstone · emerald · lapis · diamond ores (2 each: stone and deepslate)
flowers (31) └─ small flowers (17)
corals (10) └─ coral plants (5) · wall corals (5) · coral blocks (5)
wool (16) · carpets (16) · concrete (16) · concrete powder (16) · terracotta (17) · glazed terracotta (16)
beds · banners · candles · candle cakes · shulker boxes · skulls · flower pots (40) · saplings · leaves · crops · rails
anvils · cauldrons · campfires · lanterns · chains · bars · lightning rods · copper chests · copper golem statues · shelves
ice · sand · dirt · mud · nylium · moss blocks · wart blocks · stone bricks · grass blocks · snow · fire · portals · speleothems
```

The code classes go deeper where no tag does, and only these deserve a class:
- *Flower pot* (40 potted forms)
- *Stained glass* and *stained glass pane* (16 each)
- *Coral fan* > *coral wall fan* (`BaseCoralFanBlock` > `BaseCoralWallFanBlock`, the dead forms too)
- *Wall torch*
- *Mushroom* and *huge mushroom block*
- *Leaves* with falling particles (`FallingParticlesLeavesBlock` > `TintedParticleLeavesBlock` > mangrove): real but invisible to players, so no
- *Block entity* (`BaseEntityBlock`: chests, signs, skulls, beds …): the game's own term, and the answer to the "hybrid" case in the thread. It belongs as an **extra** P279 on those kinds (*Sign* P279 *Minecraft block entity block*), not as a level of its own.

## Worked examples

**Oak Stairs** (`oak_stairs`, de *Eichenholztreppe*)
```
P31  Minecraft block type
P279 wooden stairs  ⊂ stairs  ⊂ Minecraft block        (tags #wooden_stairs ⊂ #stairs; class StairBlock)
P361 Oak block set   qualifier P2868 "stairs"            (BlockFamilies.OAK_PLANKS)
P186 Oak Planks                                          (the set's base; WoodType.OAK)
P361 Building Blocks (creative tab)
P4584 <Java version that added it>
```

**Oak Wall Hanging Sign** (`oak_wall_hanging_sign`, no item of its own: the hanging sign item places it on a wall)
```
P31  Minecraft block type
P279 wall hanging sign ⊂ hanging sign ⊂ sign ⊂ Minecraft block   (#wall_hanging_signs ⊂ #all_hanging_signs ⊂ #all_signs)
P279 Minecraft block entity block                                 (WallHangingSignBlock < SignBlock < BaseEntityBlock)
P361 Oak block set   qualifier "hanging sign"
```
A first pass may leave these 157 item-less forms out. If they come, they come as above, not as P279 of *Oak Hanging Sign*: the game counts them as block types of their own.

**Exposed Cut Copper Stairs** (de *Angelaufene geschnittene Kupfertreppe*)
```
P31  Minecraft block type
P279 stairs ⊂ Minecraft block                            (#stairs; StairBlock)
P361 Cut Copper Stairs (copper set: 4 states × waxed)    (WeatheringCopperCollection CUT_COPPER_STAIRS)
P1552 exposed (Minecraft copper state)                   (WeatheringCopper.WeatherState.EXPOSED)
```

**White Wool** (`white_wool`, de *Weiße Wolle*)
```
P31  Minecraft block type
P279 wool ⊂ Minecraft block                              (#wool; Bedrock "Wool" / "Wolle")
P462 white                                               (ColorCollection WOOL; color.minecraft.white "Weiß")
P361 Colored Blocks (creative tab)
```
This replaces the earlier draft's "shared group item linked by P361": the colour group **is** the kind class *wool*.

**Deepslate Iron Ore** (de *Tiefenschiefer-Eisenerz*)
```
P31  Minecraft block type
P279 iron ore ⊂ ore ⊂ Minecraft block                    (#iron_ores ⊂ #ores; Bedrock "Ores" / "Erze")
P186 Deepslate                                           (optional: the stone it sits in)
```

**Polished Andesite** (no kind tag)
```
P31  Minecraft block type
P279 Minecraft block
P361 Andesite block set   qualifier "polished"           (BlockFamilies.ANDESITE)
P361 Building Blocks (creative tab)
```

**Crafting Table** (no tag, no family, a class of its own)
```
P31  Minecraft block type
P279 Minecraft block
P361 Functional Blocks (creative tab)
P186 Oak Planks (as now)
```

## Items

The same pattern, P31 *Minecraft item type*:
- **Kind tags (24):**
  - swords, axes, pickaxes, shovels, hoes, spears (7 each, one per tool material)
  - head, chest, leg and foot armour
  - arrows, boats > chest boats, bundles, dyes, eggs, fishes, meat, coals, compasses, pottery sherds, harnesses, metal nuggets, trim materials
- **Kinds from components:**
  - music disc (22; its name is "Music Disc" plus the song, `jukebox_song.minecraft.*`)
  - spawn egg (88)
  - banner pattern (10)
  - food (44)
  - mob bucket (7)
  - explorer map (17)
  - potion (4 kinds)
  - helmet, chestplate, leggings and boots by slot, horse and nautilus armour (`body`)
- **Materials:** ToolMaterial and ArmorMaterials => P186 (*Diamond Sword* P186 *Diamond*).

**Diamond Sword** (de *Diamantschwert*)
```
P31  Minecraft item type
P279 sword ⊂ Minecraft item                              (#swords; components tool + weapon; Bedrock "Swords" / "Schwerter")
P186 Diamond                                             (ToolMaterial.DIAMOND)
P361 Combat (creative tab)
```

**Bucket of Cod** (de *Kabeljaueimer*): P279 *mob bucket* ⊂ *bucket* (`MobBucketItem` < `BucketItem`). This is one of the few places where the item class tree adds a level.

## What it answers

- **Instance or subclass** (the Wikidata thread): both, at two levels.
  - A block type is an **instance** of *Minecraft block type* and a **subclass** of its kind class, so of *Minecraft block*.
  - The kind classes are subclasses only.
  - This is what Infovarius proposed. *Crafting Table* has been changed to it already (Infovarius, 2026-11-30).
- **Blocks under *Minecraft entity*:** no, in the game's own model.
  - `Block` < `BlockBehaviour` and `Entity` are separate roots in the code.
  - They are separate registries (`block`, `entity_type`).
  - A block is a state in the world grid; an entity has its own position.
  - The crossovers are entities that show a block (*Falling Block*, *Block Display*). Block entities are still blocks, only with stored data.
  - Infovarius added *Minecraft block* P279 *Minecraft entity* on 2026-11-30, against that item's own description ("not a block or item"): the reply draft asks to undo it.
- **Topic grouping** (Minecraft.md: "a topic would group them: wool, logs, ores"): the kind tags are that grouping, and an official one.
- **Labels:**
  - Blocks and items take the game's names in 144 languages.
  - Kind classes take Bedrock's group names in 29 languages for 58 tags.
  - The other 69 (*wooden stairs*, *iron ores*, *wall hanging signs*) are compounds of names the game has. They could be taken from the Minecraft Wiki in its languages, or composed in en and de only.
- **Scale of a full build:**
  - 1,129 block types with an item, and up to 157 more
  - 529 item types
  - about 130 kind classes
  - 61 block sets and 16 copper sets
  - 11 tabs, a few state and material items
  - in all, about 1,900 CREATEs

## Where Wikidata should differ

Trummler asked on 2026-12-01 whether to follow the game everywhere or deviate in places. The answer: follow the game's **kinds**, and deviate where the game's split serves the code rather than the concept, or where it is only a snapshot.

1. **One item per concept, not per registry entry.**
   - The game registers *Oak Planks* twice, as a block and as its item. Wikidata gets one item (P31 *block type*), and only items that are no blocks get *item type*.
   - Pairs with two names are one concept each:
     - *Redstone Dust* / `redstone_wire`
     - *Carrot* / `carrots`
     - *String* / `tripwire`
     - *Wheat Seeds* / `wheat`
     - *Sweet Berries* / `sweet_berry_bush`
   - The item is the item; its placed form is no item of its own, or at most a P279 of it.
2. **No items for technical forms.**
   - The 157 blocks without an item are splits forced by the code (a block type can't change its shape or attachment by state alone):
     - wall-mounted signs, torches, banners and heads
     - the 40 potted plants
     - crop stages
     - candle cakes
     - fluids, portals, piston head, moving piston, cave and void air
   - minecraft.wiki documents them on their main block's page.
   - On Wikidata, at most an alias on the main item.
   - The table above already shows them as optional. This makes the exclusion firm.
3. **History, not a snapshot.**
   - The game knows only its current state. Wikidata keeps:
     - removed blocks and items (Gear, Rose, Cyan Flower, the pre-1.13 numeric IDs): P576 / P582
     - renames (*Grass* => *Short Grass* in 1.20.3, *Zombie Pigman* => *Zombified Piglin*): the old name as an alias, or P1448 with a start and end
   - Classification follows the current release.
4. **Creative tabs stay off Wikidata.**
   - They are UI, differ between Java (11) and Bedrock (4 categories with 93 groups), and were rebuilt in 1.19.3.
   - The topic build reads them from the game when it needs a coarse grouping.
   - This replaces the P361-to-tab proposal above.
5. **Code classes stay off Wikidata,** apart from the player-facing *block entity* concept. Mojang renames and splits them between versions: `BushBlock` became `VegetationBlock` in 1.21.5.
6. **Tags only where they mean a kind.** Some tags are behaviour groups under a kind's name:
   - **`#flowers`** holds cherry leaves, flowering azalea leaves, mangrove propagules and the spore blossom: it is "what bees pollinate". The class *flower* takes `#small_flowers` plus the tall flowers.
   - **`#logs`** holds wood (bark on all six sides) and the stripped forms beside logs. minecraft.wiki has separate articles for *Log* and *Wood*. So: *log*, *wood*, *stripped log*, *stripped wood* as classes, with `#logs` as their common parent.
   - **`#crops`** holds the crop blocks, which have no items (point 2).
   - The rule: take a tag as a class when its name and members match a minecraft.wiki article. Otherwise use the article's scope.
7. **Edition-neutral items.**
   - The classification comes from Java's data. The items describe the franchise's concept: one *Oak Stairs* for Java and Bedrock, with P1441 / P4584 per edition.
   - Bedrock-only blocks (Education Edition's elements, Bedrock's camera, the old nether reactor) go into the same tree.
8. **Not a deviation, but a consistency question.** Following the game means a mob is an instance of *Minecraft entity type* and a subclass of *Minecraft mob*. Today it is an instance of *Minecraft mob*, like *Pokémon species*. Aligning the 228 mobs belongs in the same thread once blocks are agreed.

### Decisions (2026-12-01, Trummler and #38)

- **Names over time:**
  - The label is the current name.
  - Every name the game has used gets a P1448 *official name* statement per language. Qualifiers:
    - P3415 *start period*: the first version item with that name
    - P3416 *end period*: the last version item with it
    - P580 / P582: the dates of those versions, for tools that read only dates
  - Old names also go in as aliases, so search finds them.
  - Source: the game's language file of those versions (P248 the edition).
  - For the build, a name with P582 or P3416 is an **old** variant.
  - Removed content uses the same pattern on P1441 *present in work* (the edition, with P3415 / P3416). P4584 stays the first version.
  - No property exists for Minecraft's resource IDs (`minecraft:oak_stairs`; the only Minecraft property is P8727, the player UUID). Until one is proposed, they go in as `mul` aliases, as on *Crafting Table*.
- **Flowers:** `#flowers` gives no class.
  - Its label would claim that cherry leaves are flowers, and every query on the class would inherit that.
  - The class *flower* follows minecraft.wiki's *Flower* article: `#small_flowers` plus the tall flowers.
  - The bee tag is behaviour, like `mineable/axe`.
- **Logs:** follow the game.
  - The class *log* is `#logs`: logs, wood, both stripped forms, and the Nether stems and hyphae (`#crimson_stems` and `#warped_stems` are inside it).
  - Two subclasses of *log* that cut across it:
    - *wood*: bark on all six sides, Bedrock's group "Woods"
    - *stripped log*: the stripped log and the stripped wood
  - *Stripped Oak Wood* is P279 both.
  - No class per tree species (`#oak_logs`): P186 *Oak* and the oak block set already say it.
- **Mobs:** aligned to the blocks.
  - Each mob of the game becomes P31 *Minecraft entity type* (a new metaclass; none exists) and P279 *Minecraft mob*.
  - The behaviour groups stay as subclasses of *Minecraft mob*.

## Caveats

- **German group names clash:** Bedrock's de file names both stairs and slabs *Stufen*. For de labels of kind classes, the Java block names give the right terms: *Eichenholztreppe* => *Treppe*, *Eichenholzstufe* => *Stufe*.
- **Tags change between versions** (`poplar_logs`, `concrete_slabs` and `wool_stairs` are new in 26.x). A kind class should carry P4584 for the version that added its first member, and the tree should be read anew per release.
- **Creative tab membership** comes from the code, so a tab's list can lag the data. Copper sets show no tab in the join because their tab lambdas go through a helper the reader does not follow. The sets themselves are complete.
- **Code classes are internal.** Use them only where the doc names them above, never as labels.
