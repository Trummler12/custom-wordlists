# Wikidata Query Analysis: Geology

What Wikidata offers for the Minerals topic, and how far it can serve as its source.

## Legend

✅ Wikidata **already in use** as Source
☑️ Wikidata **approved** as Source
🔵 Good Wikidata Coverage expected (**not checked yet**)
➕ Wikidata only has **minor Gaps**
✖️ Wikidata has **LOTS of Gaps**
❌ Wikidata **not viable** at all
❓ Viability not yet clear

## Navigation

[Science](../README.md#science)
- ☑️[Minerals](#minerals)
- [Selection options (2026-11-25)](#selection-options-2026-11-25)

## ☑Minerals

**Base:** under *mineral species* (Q12089225), *mineral group* (Q1936581) or *mineral variety* (Q429795).
**Tiers:** sitelinks.

| Class | All | From 5 | From 20 | From 50 | Top |
| --- | ---: | ---: | ---: | ---: | --- |
| species | 6,310 | 3,098 | 312 | 46 | diamond 168, quartz 106, graphite 96, gypsum 93 |
| variety | 182 | 82 | 33 | 11 | emerald 109, ruby 106, sapphire 100, amethyst 94, agate 88 |
| group | 226 | 24 | 14 | 5 | feldspar 77, garnet 71, apatite 66, olivine 62 |

- **Varieties and groups belong in.** Species alone would miss ruby, emerald, sapphire, amethyst, feldspar and garnet, the names a reader knows best. As they rank with the species, they need no tier of their own, only `omittable` rules `mineral-varieties` and `mineral-groups` for those who want species alone.
- **Jade (74)** is in none of the three. Rocks like granite are rightly out.
- **Floor:** from 20 sitelinks, 359 entries; below that, names only mineralogists know.
- **Hardness** (P1088) is on 935 species, no tier measure but a possible info field.

**Rating:** clean. One gap to read through (jade).

## Selection options (2026-11-25)

- **Decided (Trummler, 2026-11-26):** tiers ignore the class; species the implicit base; groups (inclusion panel) for the mineral groups, per species with 3+ varieties (quartz, feldspar, beryl) and *other varieties* (jade included), all `omittable`; Nickel–Strunz classes as `omitted` inclusion groups. `_Build_Specs.md#minerals`.
- **Base gap found (2026-11-26):** mica (82), tourmalines (66), amphibole (56) are *mineral supergroups*, biotite (53), hornblende, lepidolite and 14 more *mineral series*, zeolite a *mineral subclass*: none of the three base classes, so the base takes those classes too (about 380 from 20). Default cut at 40 sitelinks (about 116), the rest behind *allow minerals below 40*.

- *Solid:* groups by chemical class: all 3,127 minerals from 5 sitelinks link to one (P279 / P361): sulfates 166, phosphates 159, sulfides 149, carbonates 112, arsenates 98, oxides 94, halides 85, sulfosalts 81, borates 57, the silicate subclasses (neso-, ino-, phyllo-, cyclo-, soro-) and native elements 29: about 15 groups, the classic Strunz / Dana level.
- *Worth considering:* the mineral groups one level down (garnet, pyroxene, spinel, autunite, eudialyte: 20–30 members each), as finer inclusion groups or folded into their class where small.

## [to Navigation](#navigation)
