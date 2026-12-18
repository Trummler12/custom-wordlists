# Demon Slayer: Kimetsu no Yaiba

First pass 2026-11-29 (from the Anime candidates: Fandom 156 characters, Wikidata 17).

## Legend

✅ ready · ➕ minor gaps · ✖️ lots of gaps

## Navigation

[Anime](../README.md#anime)
- [Sources](#sources)
- ➕[Characters](#characters)
- ➕[Affiliations](#affiliations)

## Sources

- **Official, Japanese:** kimetsu.com, the anime portal: a character page per arc (`/anime/character/risshihen/`, `/anime/character/mugenresshahen_tv/`, `/anime/character/yukakuhen/`, `/anime/<arc>/character/` for the later ones). Together 93 distinct names (the Kamado family, Hashira, Corps members, demons down to *the temple demon* and Rui's family), names as text. The Swordsmith Village page loads its list by script (one name read).
- **Official, English:** demonslayer-anime.com (Aniplex of America), the same per arc (`/<arc>/character/`): Unwavering Resolve (36), Hashira Training (25), Infinity Castle (22), the rest by script. English names as the anime credits them (*Kyojuro Rengoku*, *Giyu Tomioka*, without macrons).
- **Wikidata model** (as the existing characters, e.g. Genya Shinazugawa Q123515829): P31 *fictional human* (or *fictional demon* Q34315358 for demons, as Muzan) + *anime character* + *manga character*, P1441 the manga (Q24862683) and the anime (Q63350570), P8345 the franchise (Q105037706), P1080 the universe (Q105037707), P106 *demon hunter* for Corps members.

## ➕Characters

**On Wikidata (2026-11-29):** 18 characters linked (Tanjiro 22 sitelinks, Nezuko 16, Muzan, Zenitsu, Giyu, Inosuke, Kanao, Kagaya, Aoi, Sabito, Genya, Suma, Yoriichi, Kanata, Makomo, Urokodaki, Muichiro), plus three unlinked items with only *character* (Shinobu Kocho Q141819498, Mitsuri Kanroji Q141819510, Kanae Kocho Q141819521). Missing: five of the nine Hashira (Rengoku, Tengen, Gyomei, Obanai, Sanemi), Tamayo and Yushiro, all the Upper Moons.
**Batch** `2026-11-29_demon-slayer-characters.txt` (240 lines): 17 characters created (the five Hashira, Haganezuka, Murata, Amane Ubuyashiki; the demons Tamayo, Yushiro, Rui, Susamaru, Yahaba, Kyogai, Akaza, Doma, Kokushibo) with the English name from demonslayer-anime.com and the Japanese one as kimetsu.com writes it (each checked against its list), the model above, the English arc page as source; the three unlinked items get the model and a description.
**Next:** the rest of kimetsu.com's 93 (the Kamado family, Kanao's and Aoi's fellow girls, Lower Moons, the other Upper Moons: Daki and Gyutaro, Hantengu, Gyokko; the Swordsmith Village names once the script-built list is read), and English names for them from the English pages or the Viz manga.
**First appearance (2026-11-30, `_scripts/fandom-char-debuts.mjs kny`):** none of the 88 character items had P4584. The Demon Slayer Wiki's box gives `manga_debut` ("[[Chapter 1]]"); the page is the item's wiki ID, else its English label, else (our CREATEs with only a Japanese label) the page whose box `kanji` matches it (煉獄 槇寿郎 => *Shinjuro Rengoku*). `2026-11-30_kny-character-debuts.txt` (114 lines): 62 P4584 sourced to the manga chapter (P248, P792), 52 wiki IDs added beside. Left: 9 pages without a chapter in the field (Shinobu Kochō's label has the macron the page title lacks; the unnamed demons of the first arcs), 17 Japanese-only items the wiki has no page for (the lesser Lower Moons, the conductor, the minor villagers). Shinobu Kochō separately (`2026-11-30_kny-shinobu-debut.txt`: chapter 4, her partial appearance). Found after the batch went to import: two of its chapters only mention the character ("{{Small|(Mentioned)}}"); `backlog/2026-11-30_kny-debut-mention-fixes.txt`, to go after it, removes Kanae Kochō's (she appears in the bonus manga, which has no item) and moves Akaza's from chapter 62 to 63. The script now skips mentions for every wiki.
**Rating:** ➕ after the batch (all Hashira and the main demons).

## ➕Affiliations

**On Wikidata:** *Twelve Kizuki* (Q123234402) only; no item for the Demon Slayer Corps (鬼殺隊) or the Hashira (柱), and no member links.
**Model (Trummler, 2026-11-29: yes):** the groups as *fictional organization* items, members by P463, from the official character pages, whose texts state it (Aniplex: "A member of the Demon Slayer Corps' highest-ranking swordsmen, the Hashira", "Upper One of the Twelve Kizuki", "Head of the Demon Slayer Corps"; kimetsu.com: 鬼殺隊士, 炎柱, 十二鬼月・下弦の鬼のひとり。下弦の壱).
**Batches** (`_scripts/demon-slayer-groups.mjs`): `_PRE9` creates the Demon Slayer Corps (P488 Kagaya), the Hashira, the Kakushi (隠, Japanese name only), and the Upper and Lower Ranks (P361 the Twelve Kizuki Q123234402; English labels descriptive, as the pages only say "Upper One"); `backlog/…_POST9_demon-slayer-memberships.txt`: Hashira and Kakushi P361 the Corps, 17 Corps members, 9 Hashira (Tengen as the former Sound Hashira), the Upper Ranks with their number (P1545), and the demons the pages name that had no item: Nakime (Upper Four), Kaigaku (Upper Six), Hantengu, Gyutaro and Daki (the former Four and Six, named in their successors' texts), Enmu (Lower One, Japanese name only).
**Rest of the names (2026-11-29):** `2026-11-29_demon-slayer-characters-2.txt` (`_scripts/demon-slayer-characters-2.mjs`): 45 characters of kimetsu.com's first-arc and Mugen Train pages created with their Japanese name (the Kamado family, the Butterfly Mansion girls, Rui's spider family, the four unnamed Lower Moons with their rank, the Rengoku family, Mugen Train's people), human or demon and the sex as the page text says; English names only where Aniplex gives them (Kasugai Crow, Chuntaro). Left out: the three unnamed Ubuyashiki children (Kanata and her siblings have items; the page doesn't say which is which). **Next:** English names for these (Aniplex's first-arc page loads its list by script), the Swordsmith Village names, breathing styles (水の呼吸 …) as a further topic.
**English names (2026-11-29):** Aniplex's first-arc page (`demonslayer-anime.com/risshihen/character/`) does list them as text, each with its voice actor; matched to kimetsu.com's page by the actor (千葉繁 = Shigeru Chiba => 善逸の師匠 = *Zenitsu's teacher*, 緑川光 => *Demon in the temple*, …): 8 names (the three nameless demons, the four spider demons, Zenitsu's teacher) in `_scripts/demon-slayer-en-names.mjs`, run once `characters-2` was in: `labels/2026-11-29_demon-slayer-english-names.txt`. The Mugen Train, Entertainment District and Swordsmith Village pages render their lists by script (no names in the HTML).
**Fix (2026-11-29):** Muichiro Tokito (Q142189592, created by someone else) carried only *anime character*: `2026-11-29_demon-slayer-muichiro-fix.txt` gives him the model (human, manga character, the anime, universe, franchise).
**Breathing Styles (2026-11-29):** modelled as Wikidata has Nen and Haki: the system *Breathing Styles* (呼吸法) a *power system* (Q130554121), each style a *fictional ability or attack* (Q104698487). `2026-11-29_demon-slayer-breathing-styles-create_PRE3.txt` (`_scripts/demon-slayer-breathing.mjs create`, data `_data/kny/breathing-styles.json` from the fan wiki's Ability boxes): the system and 14 styles (Sun Breathing with *Hinokami Kagura* as alias), every statement sourced to the manga chapter of its debut. **After PRE3 and characters-2:** `… users` writes P361 the system, P144 the style each derives from (Love <= Flame, Insect <= Flower …) and P2283 *uses* on each user (Tomioka, Urokodaki, Tanjiro …; Aoi's and Mitsuri's former styles with an end), sourced to the style's wiki page: the official profiles don't name the styles. Released as `2026-11-29_demon-slayer-breathing-users.txt` (14 P361, 13 P144, 27 users; styles found by their Fandom ID through the search API, since the query service lagged and *Water Breathing* is also a Minecraft effect). No item: Sumiyoshi, Sumihiko, the late Kanata Kamado, Masachika Kumeno.

## Episodes (Wikidata build, 2026-12-03)

Trummler: the whole family. From the Demon Slayer Wiki (`_scripts/fandom-episodes.mjs <key> <n>` `ds`): the season by the page's category, the place in it by order. `_ds-episodes-create_PRE8` (63 episodes, seasons 1 to 4) with `_POST8_ds-episodes-order`. The Infinity Castle films are films, not episodes.
