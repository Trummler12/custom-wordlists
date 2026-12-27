# Build & maintenance scripts

The tooling that turns the raw dumps in [`data-raw/**`](../data-raw) into the curated lists under [`data/topics/**`](../data/topics), plus the manifest the app loads. **None of it ships to the site** — the app reads only `data/topics/**` and the generated `data/index.json`; everything here runs at author time.

Two kinds of script, marked in the headings below:

- 🔧 **Everyday** — wired to an `npm run` script and part of the normal dev / contribution loop. Safe to run any time.
- 🔒 **Maintainer** — regenerates a topic's data from an external source (Wikidata, PokéAPI, CLDR, …) or is a one-off tool. Run rarely, usually needs `--write`, and re-running can overwrite hand-tuned tiers — read the script's own header first.

Contributors almost never need a 🔒 script: proposing or fixing a list goes through [CONTRIBUTING.md](../CONTRIBUTING.md), and a maintainer regenerates the data from the source.

## Contents

- [🔧 Everyday](#-everyday) — npm-wired, safe any time
- [🔒 Geography, languages & plates](#-geography-languages--plates) — the `dump` / `build:data` pipeline
- [🔒 Other topic pipelines](#-other-topic-pipelines) — elements, the Games' sports, Pokémon
- [🔒 One-off & analysis tools](#-one-off--analysis-tools)
- [Shared library](#shared-library)

## 🔧 Everyday

| script | npm | what it does |
| --- | --- | --- |
| `build-index.mjs` | `build:index` | Scans `data/topics/**` into `data/index.json`, the light manifest the frontend loads first. Runs automatically before `dev` and `build`. |
| `validate-data.mjs` | `validate` | Checks every topic against the schema plus the cross-checks it can't express — inherited tier bands, duplicate words, declared languages, omission rules still live. Run before opening a PR. |
| `check-wraps.mjs` | `check:wraps` | Flags mid-sentence line breaks in the project's Markdown (house style). Only reports, never fails. |
| `build-coverage-doc.mjs` | – | Writes `docs/Coverage.md` and its cell images (`docs/assets/coverage/`) from the coverage page's own cases, drawings, texts and data, so the document matches the page. Run after the case system or the coverage data changes. |
| `check-romaji.mjs` | `check:romaji` | Lists the Japanese names on `generatedRomaji` lists that `src/lib/languages/kana.mjs` can't yet read — the ones that fall back to raw kanji — and the missing characters. Only reports; run after adding such a list. Pass one topic's path to check just it. |

## 🔒 Geography, languages & plates

Two npm scripts drive the geography-family topics — Continents & Plates, Languages, Countries & Capitals — end to end. The raw dumps and the override / abbreviation files live under [`data-raw/geography/`](../data-raw/geography).

| step | npm | scripts |
| --- | --- | --- |
| dump | `dump` | `dump-plate-data` · `dump-language-data` · `dump-country-data` — (re)harvest the raw name, number and type files from the plate sources and Wikidata. |
| build | `build:data` | `build-continents` · `build-languages` · `build-country-data` — fill the topic JSONs from the dumps (`--write` to persist). |

Supporting, not run directly:

- `bucket-names.mjs` — the shared rule that turns one entity's flagged Wikidata names (`rdfs:label` / P1448 official / P1813 short / Wikipedia article title) into the `{ pref, short?, official?, old?, shold?, others? }` shape, every value kept with its rank mark (`{ "+": … }` preferred, `{ "-": … }` deprecated); the app picks the one a single form shows (`src/lib/nameForms.ts`). Imported by the country, language and class-topic builds.
- `coverage.mjs` — writes the slim per-topic dataset under `data/coverage/` that the app's Language Coverage page reads, and for a topic whose names carry forms its `<topic>.variants.json` (the page's variant view, loaded on demand). Imported by every build that is fed from Wikidata.

The country / capital names also draw on two raw-data files, kept as data rather than inline so they can be edited by hand:

- `data-raw/geography/countries/name-overrides.json` — where Wikidata's label is a formal/realm title or missing outright.
- `data-raw/geography/countries/name-abbreviations.json` — which code-like names are genuine abbreviations to keep (`USA`, `UK`) versus ISO/technical codes to drop (`NG`, `EC`).

## 🔒 Other topic pipelines

Per topic, run individually — no umbrella npm script.

| scripts | what they do |
| --- | --- |
| `science/dump-element-names` · `science/build-elements` | Chemical elements: dump names per language from Wikidata, then fill `elements.json` (names only — tiers stay editorial). |
| `science/dump-class-topic <topic>` · `science/build-class-topic <topic>` | The Science topics made from Wikidata (Western and Chinese constellations, …): per topic in `science/class-topics.mjs` its members (the instances of some classes, or the parts of some items), sitelink floor, tiers and rules; dump the members, then write the whole topic. Hand input: `data-raw/science/<folder>/<topic>-excluded.json`, what the members hold that is no entry. |
| `sports/dump-games-sports` · `sports/build-games-sports` | The sports of the multi-sport Games (Olympics, Paralympics, Asian, Commonwealth and World Games): dump them from Wikidata, then fill each Games' `sports.json`, tiered by how many Wikipedias cover a sport. |
| `pokemon/dump-names` · `pokemon/enrich-names` · `pokemon/romanize-names` | Pokémon lists from PokéAPI: dump per language, join every language onto a flat list by English name, and bake or strip `ja-Latn` romaji. |

## 🔒 One-off & analysis tools

Kept for the next list that needs them, not part of any routine.

| script | what it does |
| --- | --- |
| `tier-by-fame` | Orders a flat list into fame tiers from a quiz result (`data-raw/**/Fame.txt`). Writes only with `--write`, and won't be re-run once a list's tiers are hand-nudged. |
| `omission-report` | Shows what each omission rule actually catches and leaves behind — the *right?* companion to validate's *valid?*. |

`test/` holds the Wikidata overlap research behind the language dump's membership rule — `Wikidata_Language_Query.md`, `Wikidata_Language_Property_Counts.csv`, `Wikidata_Language_Types.csv` and `Language_Type_Venn.png`, cited from `geography/dump-language-data.mjs`.

## Shared library

Not executable on their own — imported by the scripts above.

- `lib/serialize.mjs` — the one house-style serializer every build writes through, so none can round-trip a topic file into a smaller one than it read.
- `lib/wikidata.mjs` — what every Wikidata dump shares: the content languages and where Wikidata keeps each, a SPARQL query that retries, and the label fetch.
- `lib/omissions.mjs` — omission-rule matching for the scripts, mirroring the tested `src/lib/omitted.ts` (a `.mjs` can't import the TypeScript).
