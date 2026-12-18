# Wikidata Query Analysis: Miraculous

What Wikidata offers for Miraculous: Tales of Ladybug & Cat Noir, and how far it can serve as a source.

## Legend

✅ Wikidata **already in use** as Source  
☑️ Wikidata **approved** as Source  
🔵 Good Wikidata Coverage expected (**not checked yet**)  
➕ Wikidata only has **minor Gaps**  
✖️ Wikidata has **LOTS of Gaps**  
❌ Wikidata **not viable** at all  
❓ Viability not yet clear

## Navigation

[Animation](../README.md#animation)
- ❌[Episodes](#episodes)

## ❌Episodes

**Series:** [Miraculous: Tales of Ladybug & Cat Noir (Q6470744)](https://www.wikidata.org/wiki/Q6470744), seasons 1 to 7 as items (Q41669439, Q41669294, Q59159483, Q101061569, Q112279273, Q136350915, Q141271836)

**Check (2026-12-04):** 3 episodes of 166 on the fan wiki had items (Stormy Weather Q139762044, The Collector Q65215811, Despair Bear Q65216660).

**Wikidata build (2026-12-04):** `miraculous-episodes.mjs` from the fan wiki's `{{Infobox episode}}`, on the model of Stormy Weather: P31 television series episode, P179 the series + P1545 overall, P4908 the season + P1545, P577 the first airing worldwide and the French one (P291 each), P495 France, P364 French, P8345 the franchise, P1476 en + fr, P6262; labels en / fr / de with descriptions.
- Numbers: the wiki's production order (its boxes and the existing item use it; specials keep their slot, "26 (Special)").
- fr title: the French wiki via the interlanguage link; de title: the German wiki's box `|Name` (its page title is sometimes the villain).
- Seasons 6 and 7: the English boxes have no airdates yet, so the French wiki's `|diffusion` / `|interdiffusion` (sourced to that page); dates still to come do not count.
- Left out: 4 episodes not aired by 2026-12-04 (Manageman, Camilo, La Piedra del Toro, Chut !), 2 unproduced (Gagotor, Le Gourmangeur). Crew: P57 / P58 only for Thomas Astruc, Fred Lenoir and Sébastien Thibaudeau; the other names have bare same-name items (Q727607xx, no statement to tell them apart) or none, Matthieu Choquet has three.
- Batches: `miraculous-episodes-create_PRE1` (159 CREATE), `miraculous-episodes-existing` (the three), `POST1_miraculous-episodes-order` (P155 / P156, in backlog until the CREATE is in).

**Assessment:** as for the other series, barely anyone knows individual episodes' titles, so no list topic; the build completes the family on Wikidata (Trummler, 2026-12-03: complete the episode families).
