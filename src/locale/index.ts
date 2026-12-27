// UI-chrome strings (everything the app itself renders — not topic content).
// English and German implement UIStrings in full; the machine-written locales may
// leave fields out, and strings(lang, fallback) fills each missing one from the
// reader's fallback language, then from English.
//
// Topic content (titles, tier conditions, rule reasons) is translatable too but
// lives with the build that bakes it, not here — see README.md for the full map.
//
// Grouped rather than flat, and a group is one of two things: a PLACE, when its
// strings only ever appear there (header, tree, settings, output, footer), or a
// FEATURE, when they follow a control that turns up on several rows (names, fame,
// omitted, language). Which one a string is can be read off the component tree —
// `settings.reset` labels a button that exists in exactly one popover, so it is a
// place, while `language.useSecondary` sits on every topic row, so it is a feature. The group carries the prefix, so no key repeats it.

import type { FlagType } from "./flags";
import type { VariantId } from "./variants";
import type { Cond } from "../coverage/legend";

/** The banner. */
export interface HeaderStrings {
  /** Tagline around the inline skribbl.io link: "<before> skribbl.io <after>". */
  taglineBefore: string;
  taglineAfter: string;
}

/** The topic tree's own chrome — its controls have their own groups below. */
export interface TreeStrings {
  topics: string;
  loading: string;
  /** Error banner for a failed manifest load. */
  loadError: (message: string) => string;
  empty: string;
  /** Expander aria-label, e.g. "Expand Pokémon" / "Collapse Pokémon". The title
   *  is passed whole and the locale places it: German puts the verb last. */
  toggle: (expanded: boolean, title: string) => string;
  /** Per-topic inline "loading…" while its data streams in. */
  loadingShort: string;
  /** Selection meta, e.g. "12 of 30 words" (topic, group and category rows).
   *  A list of one is a list of one word, not "1 of 1 words". */
  wordsOf: (selected: number, total: number) => string;
  /** A merged topic's extra hover line under `wordsOf`: how many entries its lists
   *  share, counted once in its total. */
  duplicatesRemoved: (count: number) => string;
  /** The 🚧 / 📅 notes on a topic marked incomplete / planned, and on a category holding
   *  such topics; each ends in a link to the contribution guide (`url`). Carry markup. */
  incompleteTopic: (url: string) => string;
  plannedTopic: (url: string) => string;
  incompleteCategory: (url: string) => string;
  plannedCategory: (url: string) => string;
  /** Hover on a planned topic's disabled checkbox and greyed count, in place of
   *  `wordsOf`. */
  plannedUnselectable: string;
}

/** The short/long name-form dropdown. */
export interface NamesStrings {
  form: { pref: string; short: string; long: string; both: string; all: string };
  /** A terse hint per form, carried as the `<option>`'s native `title` — what picking it
   *  does, phrased for a group that actually has an entry in that form. */
  formHint: { pref: string; short: string; long: string; both: string; all: string };
  formLabel: (group: string) => string;
}

/** The fame ruler and the 📏 that shows it. */
export interface FameStrings {
  depthLabel: (group: string) => string;
  /** Slider aria-valuetext. At depth 1 there is no "top 1 of" to speak of. */
  valueText: (depth: number, total: number) => string;
  /** Ruler tooltip for a list that has been ranked. */
  groupsDefined: (count: number) => string;
  /** Ruler tooltip for a list that hasn't — an invitation to rank it. */
  none: string;
  /** The prefix a topic's `rulerTooltip.text` wears — what the ruler position has
   *  selected, down to the condition the text then names. */
  selected: string;
  /** The same prefix for a merged topic whose contributors don't all sit at its
   *  ruler position: most are there, not all. */
  mostlySelected: string;
  /** The parenthetical second line the ruler tooltip adds when a fame cap (the
   *  languages "< 1M" box, unchecked) clamps the selection to its floor while a
   *  deeper position stays stored — so the reader sees the setting a re-check
   *  restores. Wraps the same "…with {condition}…" body the primary line uses. */
  stored: (body: string) => string;
  /** Toggle a single list's fame ruler; label reflects the current state. */
  toggle: (shown: boolean) => string;
  /** Toggle from a category row all the rulers it governs; label on current state. */
  toggleAll: (allShown: boolean) => string;
}

/** The 🚫 button and the panel it opens: what this list leaves out. */
export interface OmittedStrings {
  label: string;
  title: string;
  /** Checkbox beside one omission rule; label reflects what a click would do. */
  toggle: (omitted: boolean) => string;
  /** Why one rule's checkbox is disabled. */
  locked: string;
  /** The "up to N" a counting rule leads with, its `reason` reading on from it —
   *  an upper bound, since how many a click brings back depends on the ruler. */
  upTo: (n: number) => string;
  /** The panel row for entries the list has no name for, and its hint — which,
   *  like `toggle`, says what a click would do. The language is named rather than
   *  referred to: the interface may be in a different one, and "no German names"
   *  under a German interface showing Korean lists would be a lie. In two halves,
   *  as `usesEnglish` — see `splitName` in lib/languages.
   *
   *  An upper bound rather than a plain count: `n` is what the whole list is
   *  missing, and how many of them a click actually brings back depends on where
   *  the reader's fame ruler stands. */
  unknown: (n: number, primary: string, secondary: string) => string;
  unknownHint: (omitted: boolean) => string;
  /** One line of the hint's breakdown, for a ranked list: which fame tier the
   *  missing names fall in, counted from the famous end as the ruler counts its
   *  stops. The useful half of the bound above — it says how far down a reader
   *  has to go before any of this concerns them. */
  unknownTier: (tier: number, n: number) => string;
  /** The panel row for names the target game would refuse for their length, and
   *  its hint — which names them, since unlike the row above these have names.
   *
   *  Names rather than entries: what leaves the list is one form of an entry, and
   *  the entry itself is fine under its other one. Also an upper bound, for the
   *  same reason as `unknown`. */
  tooLong: (n: number, maxLen: number) => string;
  tooLongHint: (omitted: boolean) => string;
  /** The same for names under the minimum. */
  tooShort: (n: number, minLen: number) => string;
  tooShortHint: (omitted: boolean) => string;
  /** Names holding the Output's separator. `removing`: the reader has it removed from
   *  names (then the rule is off by default and the label says "would"). Carries
   *  markup; render through html/Msg. The hint is a native tooltip, so plain text. */
  separatorIn: (n: number, sep: string, removing: boolean) => string;
  separatorHint: (omitted: boolean, removing: boolean) => string;
  /** Appended to the unknown-names row for a Wikidata-sourced topic: a link to that
   *  topic's Language-Coverage page, where a reader can fill the gaps. Leads with its
   *  own separator and carries a `[text](url)` link, so it renders through html/Msg
   *  (which opens it in a new tab). Absent on the row for any other topic. */
  helpAdd: (url: string) => string;
}

/** The Pegman filter behind its own button: a country has full Street View
 *  coverage, only sparse coverage, or none — the reader picks how strict to be. */
export interface CoverageStrings {
  /** Button aria-label and popup heading. */
  label: string;
  /** The three strictness levels, from loosest to strictest. `all` keeps every
   *  country; `withCoverage` (labelled "official") drops the uncovered ones but keeps
   *  the sparse; `reliable` keeps only the fully covered. */
  all: string;
  withCoverage: string;
  reliable: string;
}

/** The language-type inclusion panel behind its own ☑️ button: a checklist of the
 *  Wikidata types a language can carry — dead, dialect, family and so on — each
 *  default-off, plus a base box for the living modern languages the list shows by
 *  default. The type labels themselves come from the data (each rule's `reason`),
 *  so only the frame is here. */
export interface LanguageTypeStrings {
  /** Button aria-label and popup heading. */
  label: string;
  /** The base checkbox — the living modern languages shown by default. */
  base: string;
  /** The last box: lift the ruler's default ≥ 1M cap to reach the whole list. */
  submillion: string;
  /** The 👎 marker's note: a type whose fame lags its speaker numbers. */
  notRecommended: string;
  /** A checkbox's hover, on whether ticking it adds the type or removes it. Every
   *  inclusion panel uses it, not only the languages'. */
  toggle: (included: boolean) => string;
}

/** The ✅ panel of a list whose tiers can be reordered ("Southern before northern"). */
export interface TierOrderStrings {
  /** Button aria-label and popup heading; the boxes' labels come from the topic file. */
  label: string;
  /** A box's hover, on whether it is ticked: it reorders the list rather than adding to it. */
  toggle: (on: boolean) => string;
}

/** The chemical elements' group panel. */
export interface ElementGroupStrings {
  /** Button aria-label and popup heading. */
  label: string;
  /** The foot box ticking (or unticking) every group. */
  selectAll: string;
}

/** The Olympic sports' inclusion panel (☑️): the rule labels come from the data, so
 *  only the heading is here. */
export interface SportTypeStrings {
  /** Button aria-label and popup heading. */
  label: string;
}

/** The sovereignty & recognition matrix behind its own ✅ button: a grid of cells,
 *  de-jure recognition down the rows, de-facto control across the columns, that the
 *  reader fills as a top-left-anchored staircase. The cells are named by their row
 *  and column, so only the axes and the always-on corner need words. */
export interface SovereigntyStrings {
  /** Button aria-label and popup heading. */
  label: string;
  /** A Wikipedia URL for this language's "states with limited recognition" article,
   *  linked beside the heading. */
  wiki: string;
  /** The row and column axis names, for the corner cell (`de jure` down the rows,
   *  `de facto` across the columns). */
  axisRow: string;
  axisCol: string;
  /** The two column headers, most independent first. */
  cols: [string, string];
  /** The four row headers, most recognized first. */
  rows: [string, string, string, string];
  /** A fuller definition of each column and row, shown on the header's hover. */
  colDefs: [string, string];
  rowDefs: [string, string, string, string];
  /** The always-on top-left cell (universally recognized, fully independent). */
  regular: string;
}

/** The 🌐 panel, the ⚠️/ℹ️ markers, and the per-list language toggles. */
export interface LanguageStrings {
  /** Globe-button aria-label, e.g. "Language: English". */
  label: (current: string) => string;
  /** The 🌐 panel (§B): its title, the three language slots' labels (each reads as one
   *  line with its dropdown, so it carries its own colon) and their persistent tooltips. */
  panelTitle: string;
  slot: { primary: string; interface: string; fallback: string };
  slotHint: { primary: string; interface: string; fallback: string };
  /** The Interface dropdown's first option, and its default: follow the Primary language.
   *  Carries markup (rendered through html/Msg). */
  followPrimary: string;
  /** The checkbox that reveals the per-list secondary-language toggles, around its bound
   *  language dropdown: "<before> [dropdown] <after>" — split like `header.tagline*`, since
   *  a locale may need words on either side of the control. */
  showSecondaryBefore: string;
  showSecondaryAfter: string;
  showSecondaryHint: string;
  /** Why that checkbox does nothing while the secondary language equals the primary one. */
  secondaryMoot: string;
  /** The radio row choosing which kind of flag marks the per-list switch (label with its
   *  own colon), and one name per kind. */
  flagType: string;
  flagTypes: Record<FlagType, string>;
  /** Warning marker for a topic that doesn't fully support the selected language. */
  unsupported: (language: string) => string;
  /** Second half of that warning — see `langWarning()` for when it applies. */
  fallback: string;
  /** Info marker for a topic whose names in the selected language are the English
   *  ones, on purpose. The content language named in the interface one, so it is
   *  genuinely a variable: a German interface says this about Korean lists.
   *
   *  Handed over in two halves — see `splitName` in lib/languages — because a
   *  locale may need to decline the name, and `Chinesisch (vereinfacht)` can only
   *  take an ending on its first word. A locale that puts the name in front of
   *  its sentence simply concatenates them. */
  usesEnglish: (primary: string, secondary: string) => string;
  /** The switch for a language that is written two ways — romaji beside kana, or
   *  Latin American Spanish beside Spanish. Only ever shown while that language is
   *  selected, but shown in whatever language the interface is in. */
  variant: Record<VariantId, string>;
  /** What a variant offers, where that needs saying — the romaji one names its
   *  spelling convention and why the other convention isn't offered. Partial: a
   *  variant that speaks for itself needs no note. */
  variantNote: Partial<Record<VariantId, string>>;
  /** Said of a list whose romaji were transliterated rather than sourced: correct
   *  as readings, not necessarily as spellings. Carries `[text](url)` — render it
   *  through html/Msg. */
  generatedRomaji: string;
  /** How many of a list's entries the variant spells differently. The number is
   *  the point: it says where a variant matters, which is otherwise invisible. */
  variantDiffers: (n: number) => string;
  /** Opens the list of those entries, side by side. */
  variantShowList: string;
  /** Toggle a single list to the secondary language's names, and a category row's lists
   *  all at once; the label reflects the current state. `secondary` is the language's name
   *  in the interface language, placed as "entries **in** <name>" so it needs no declension. */
  useSecondary: (forced: boolean, secondary: string) => string;
  useSecondaryAll: (allForced: boolean, secondary: string) => string;
}

/** The ⚙️ popover. */
export interface SettingsStrings {
  /** Button aria-label and the menu's own label. */
  label: string;
  /** The Output Separator dropdown (§G): its label (own colon) and persistent tooltip. The
   *  separator only changes what gets copied, never how the Output looks. */
  outputSeparator: string;
  outputSeparatorHint: string;
  /** The character limits: the row's caption (own colon), then a short caption before
   *  each number field. The rows for Chinese, Japanese and Korean are captioned with
   *  the language's own name and share `scriptLimitsHint`. */
  charLimits: string;
  minChars: string;
  maxChars: string;
  /** The checkbox that removes the Output's separator from names. Carries markup. */
  removeSeparator: (sep: string) => string;
  /** Warning beside a maximum above skribbl.io's own. */
  charMaxOver: (gameMax: number) => string;
  scriptLimitsHint: string;
  /** The checkbox revealing the topics marked incomplete or planned, around its bound
   *  dropdown: "<before> [kind] <after>", split like `language.showSecondary*`. The kinds
   *  are the dropdown's options, so they can't carry markup. */
  showTopicsBefore: string;
  showTopicsAfter: string;
  showTopicsKind: { incomplete: string; planned: string; all: string };
  showTopicsHint: string;
  /** The reset button: drops the selection settings back to the shipped default (the
   *  reader's custom lists, input and language are left untouched — see `state/reset`).
   *  Carries a `{br}` so it wraps predictably in the narrow menu. */
  reset: string;
  /** The armed label after the first click — a second click confirms, so the reset
   *  is never one stray click away. */
  resetConfirm: string;
  /** Accessible name of the ✕ that disarms the reset without firing it. */
  resetCancel: string;
}

/** The output panel and its counter. */
export interface OutputStrings {
  label: string;
  copy: string;
  copied: string;
  /** Button label when the clipboard refused — an insecure origin, a document
   *  that isn't focused, a denied permission. */
  copyFailed: string;
  /** What to do about it, shown beside the list. The chips are selected for the
   *  reader at the same moment, so this describes a state as much as it asks. */
  copyManual: string;
  empty: string;
  generatedList: string;
  /** Counter labels: "<words>: 42 · <chars>: 310 / 1,000". */
  words: string;
  chars: string;
  belowMin: (min: number) => string;
  overMax: string;
  /** How many of the words in the list skribbl would refuse for their length —
   *  which can only happen where a reader switched the ✂️ rule off, so it states a
   *  consequence rather than warning about a surprise. The words themselves are on
   *  the hover, since the number is the part worth a line. */
  overLong: (count: number, maxLen: number) => string;
  /** Names in the Output that hold its separator and will be split when pasted. */
  splitting: (count: number, sep: string) => string;
}

/** The footer. */
export interface FooterStrings {
  /** Label of the link to the repository. */
  repository: string;
  /** Around the inline guide link: "<helpOut> <contributionGuide><helpOutAfter>".
   *  `helpOutAfter` carries the trailing punctuation, which German and English
   *  place differently around the link. */
  helpOut: string;
  contributionGuide: string;
  helpOutAfter: string;
}

/** The standalone "Language Coverage" page (strand W1): its header controls, the table
 *  chrome and the pager. A separate Vite entry renders it, but its text is app chrome like
 *  any other, so it lives here (distinct from `CoverageStrings`, the Geoguessr filter). */
export interface CoveragePageStrings {
  /** The link back to the main app (an arrow precedes it in the markup). */
  home: string;
  /** The Topic dropdown's label. */
  topicLabel: string;
  /** The interface-language dropdown's aria-label — a 🌐 marks it visually. */
  uiLanguage: string;
  /** The page and index title. (Topic names are not here — they come from the topic
   *  data via the manifest, so a title is defined once; see the page's `topicTitle`.) */
  title: string;
  /** The index page's prompt to pick a topic. */
  intro: string;
  /** The case count page (#40 step 7b, `coverage/cases`): its link (index, legend), heading,
   *  lead, the two views and the subcase switch, the table heads, a base case's "plain
   *  (total)", a count's hover (its share of the topic's cells) and the stand-in while a
   *  topic loads. */
  cases: {
    link: string;
    title: string;
    lead: string;
    view: string;
    byCase: string;
    byCombo: string;
    subcases: string;
    subOff: string;
    subOn: string;
    subBoth: string;
    cell: string;
    case: string;
    all: string;
    /** The button of the panel that hides top categories, and the panel's heading. */
    filter: string;
    topics: string;
    /** The box that shows or hides the case texts' column; the cell column's hover carries
     *  the text either way. */
    description: string;
    descriptionHint: string;
    /** "All"'s hover while topics are hidden. */
    selHint: string;
    plainHint: string;
    /** The hover of a subcase listed under a case it doesn't refine. */
    ownCells: string;
    /** Its visible note beside the case text. */
    ownShort: string;
    share: (share: string, cells: string) => string;
    loading: string;
  };
  /** The table view's lead paragraph: where the data comes from and what the table shows.
   *  Carries a [Wikidata](url) link, so it renders through html/Msg. */
  lead: string;
  /** The legend behind its own button: a panel that stays open until its ✕, one line per
   *  case (src/coverage/legend.ts, keyed by its ids) with its chip drawn beside it, the core
   *  states first, then the special cases; Details shows the subcases under their parents. */
  legend: {
    button: string;
    heading: string;
    close: string;
    /** The Details toggle, and the hint on "✓" while Details is off. */
    details: string;
    detailsHint: string;
    /** The sentence above the cases: what the `mul` label is, which several of them read. */
    mul: string;
    /** Beside it: the yellow corners on "✓" ask for nothing. */
    corners: string;
    /** One text per case; the cell hovers reuse them for the state and the marks. */
    cases: Record<string, string>;
    /** Appended to a cosmetic case. */
    cosmetic: string;
    /** The line under the core states: which of them ask for work. */
    action: string;
    special: string;
    /** The table view behind its toggle: one row per case, what each condition must be. */
    table: {
      toggle: string;
      columns: Record<"cell" | "label" | "mul" | "wiki" | "special", string>;
      /** Each condition's short entry and its hover (src/coverage/legend.ts, Cond). */
      conds: Record<Cond, { text: string; hover: string }>;
      /** The special column's entry for a cosmetic case, alone and before another entry. */
      cosmetic: string;
      cosmeticShort: string;
    };
  };
  /** The box above the table that shows the cosmetic marks, and its hover. */
  cosmetic: string;
  cosmeticHint: string;
  /** The box beside it that sorts a language column's states by their subcases too. */
  sortSubcases: string;
  sortSubcasesHint: string;
  /** A cell's hover: per field its name ("Label: …") or its absence ("no label"), and the
   *  hover's own notes beside the legend's case texts. */
  cellHover: {
    fields: Record<"label" | "mul" | "aliases" | "wiki", string>;
    none: Record<"label" | "mul" | "aliases" | "wiki", string>;
    notes: Record<"M" | "tilde" | "tildeNoMul" | "redirect" | "q" | "foreign" | "A" | "mulUnfit", string>;
    /** The other item of a crossed label, by its name. */
    crossed: (name: string) => string;
    /** The other item an alias names, by its name: by its label, by its Wikipedia title. */
    aliasOther: (name: string) => string;
    aliasOtherTitle: (name: string) => string;
  };
  /** The hover on the name of a row framed for its non-Latin `mul` label. */
  foreignMulRow: (mul: string) => string;
  /** The "how to help" notes: a heading and four points — add a listed label, add a
   *  language not listed at all (links to the gadget preferences), the protection
   *  caveat, and the note that this table is a manual dump that may lag Wikidata.
   *  Each renders through html/Msg. */
  notesTitle: string;
  noteAdd: string;
  noteLabelLister: string;
  noteProtected: string;
  noteStale: string;
  /** The row count, e.g. "2,021 items". */
  itemCount: (n: number) => string;
  /** The checkbox above the table that keeps only the official-language columns (the rest
   *  are dumped for far more languages than the app itself offers), and its hover tooltip.
   *  The tooltip carries `{br}` breaks, rendered as newlines in the plain `title` attribute
   *  (not through html/Msg), so they fall at clause ends rather than mid-sentence. */
  uiOnly: string;
  uiOnlyHint: string;
  /** The variant view (#40 step 7): the dropdown beside the row count that switches the table
   *  from the label states to a name form's values, and its ℹ️. `info` explains each choice
   *  (one line each in the ℹ️ hover), `shared(lang)` the form every language shares, `scale`
   *  the counts and colours. `allLangs` heads the one column of a shared form; `hover` heads a
   *  cell's values (`names`: one, several, none) and words a value's notes. */
  variant: {
    label: string;
    primary: string;
    forms: { official: string; short: string; old: string; shold: string };
    info: { primary: string; official: string; short: string; old: string; shold: string };
    shared: (lang: string) => string;
    scale: string;
    /** The ℹ️ line on the ⏱ corner. */
    clock: string;
    allLangs: string;
    hover: {
      names: Record<"official" | "short" | "old" | "shold", { one: string; many: string; none: string }>;
      preferred: string;
      deprecated: string;
      from: (date: string) => string;
      until: (date: string) => string;
      title: string;
      /** The ⏱ line: a preferred value with an end time. */
      clock: string;
      /** Why a cell of several values has its colour: what the colour counts of them. */
      colour: { preferred: (c: number, n: number) => string; none: (n: number) => string; ended: (c: number, n: number) => string };
    };
  };
  /** The first column's header. */
  item: string;
  /** The numeric column's header, chosen by the dataset's `numeric` key. */
  numeric: { population: string; area: string; users: string; atomicNumber: string; wikipedias: string };
  /** Pager controls — the neutral ‹‹‹ ‹ › ››› glyphs are in the markup, these name them
   *  (aria-label and hover) for the first, previous, next and last page. */
  first: string;
  prev: string;
  next: string;
  last: string;
  /** The pager's "Page 3 / 21", in three pieces so the current-page piece can become the
   *  jump field: [before, current, after], each in the language's own order ("21 ページ中 "
   *  + "3 ページ" + ""). The number inside `current` is what gets marked as clickable. */
  pageParts: (current: number, total: number) => [string, string, string];
  /** The page-number jump (§H): the clickable page number's persistent tooltip — `numeric`
   *  is the table's numeric column header, or null when it has none — the input's
   *  aria-label, and the flash when a number can't be a page and there's no value to seek. */
  pageJumpHint: (numeric: string | null) => string;
  pageJumpInput: string;
  pageNoNumeric: string;
  /** While a topic's data loads, and when it fails. */
  loading: (topic: string) => string;
  loadError: (topic: string, message: string) => string;
}

/** The Custom word-list input row at the foot of the tree, and its 🚫 panel. */
export interface CustomStrings {
  /** The row's title — the "Custom" in "> Custom:". */
  title: string;
  /** The ℹ️ marker's note: how the input field is read. Carries `{br}` breaks and
   *  renders through html/Msg. */
  infoHint: string;
  /** The label before the separator dropdown, and the dropdown's aria-label. */
  separatorLabel: string;
  separatorPick: string;
  /** The 🚫 panel's rows for the reader's own duplicates: within this one list,
   *  across the several active custom lists (X3), and against the selected topics.
   *  Report-only — the count is the point — so their checkboxes are disabled. */
  internalDupes: (n: number) => string;
  localDupes: (n: number) => string;
  globalDupes: (n: number) => string;
  /** The duplicate rows' hover, in parts the panel stacks one per line: what happens to
   *  duplicates in the output (every type), what saving does on top (internal only), and
   *  the per-type label that introduces the sample list below it. */
  dupesNote: string;
  dupesNoteSave: string;
  dupesSamples: { internal: string; local: string; global: string };
  /** The ↕️ control: lift the row cap and fit the input to its whole content. */
  fitToggle: string;
  /** The − / + controls: show fewer / more rows before the input scrolls. */
  fewerRows: string;
  moreRows: string;
  /** Appended to `moreRows` while the cap already sits above the content: by how many
   *  row-steps (the `+` glyphs' count, so the hover says what the icon shows). */
  moreRowsOver: (steps: number) => string;
  /** The 🗑️ control's hover label, and its two-step confirm — the message and the
   *  button that carries out the clear. */
  clearHint: string;
  clearConfirm: string;
  clearConfirmButton: string;
  /** The 💾 saved-lists manager (§X3): the control's label, the panel title, and the
   *  ℹ️ note beside the title explaining that storage is per-browser, per-device. */
  listsLabel: string;
  listsTitle: string;
  listsInfo: string;
  /** Per-tile controls (aria-label / hover): activate, rename, save-into, load-from,
   *  delete, reorder, and the placeholder tile's save-as-new. */
  listActivate: string;
  listRename: string;
  listSave: string;
  listLoad: string;
  listDelete: string;
  listUp: string;
  listDown: string;
  listSaveNew: string;
  /** The placeholder tile's controls are disabled; these name why on hover — the
   *  separator and save keep their normal labels (`separatorPick` / `listSaveNew`). */
  phActivate: string;
  phRename: string;
  phLoad: string;
  phDelete: string;
  phMove: string;
  /** The 📤 export panel (§X4b): the control label, the panel title, the select-all
   *  toggle, and the download button. */
  exportLabel: string;
  exportTitle: string;
  selectAll: string;
  exportDownload: string;
  /** The 📥 import panel: the control label, title, the table's
   *  Name / Size / Dupes / with columns, the import button, and the empty-file note. */
  importLabel: string;
  importTitle: string;
  importColName: string;
  importColSize: string;
  importColDupes: string;
  importColWith: string;
  importButton: string;
  importEmpty: string;
  /** The Dupes cell's persistent tooltip: the secondary overlap (share of the larger
   *  set), spelled out rather than left as a bare number. */
  importDupesSecondary: (pct: string) => string;
  /** The tiles' two-step confirms, and the generic confirm / cancel buttons. */
  listReplaceConfirm: (name: string) => string;
  listDeleteConfirm: (name: string) => string;
  listLoadConfirm: string;
  confirm: string;
  cancel: string;
  /** The ⚠️ / ℹ️ panel of characters beyond letters, digits and spaces (§F2): the marker's
   *  label, the two section headings (each with its own colon), and one character's ℹ️ note
   *  — the removal advice (only for a character that isn't tolerated), the "lists
   *  affected" lead-in, and the name the input field goes by among those lists. */
  charsLabel: string;
  charsIgnored: string;
  charsProblematic: string;
  charsTolerated: string;
  charsRemove: string;
  charsLists: string;
  inputName: string;
  /** The third section's heading, the softer advice for a tolerated character, and a
   *  bracket's lead line: lone (`char` without its `partner`) or part of a pair. */
  charsAccepted: string;
  charsRemoveMaybe: string;
  charsLone: (char: string, partner: string) => string;
  charsPaired: (open: string, close: string) => string;
  /** The save-time cleanup confirm: the characters it can remove (ticked by the reader), then
   *  how many duplicate copies saving drops (`n` = the copies beyond the first). */
  cleanChars: string;
  cleanDupes: (n: number) => string;
  /** The ⚙️ Custom settings: the control's label, the panel title, and the two preview-cap
   *  fields — how many items a content preview lists, and how many characters it may run. */
  settingsLabel: string;
  settingsTitle: string;
  maxPreviewItems: string;
  maxPreviewChars: string;
  /** The two live examples under the cap fields — a short-skewed list (S, the item cap
   *  bites first) and a long-skewed one (L, the character cap does): the name on each
   *  preview-tooltip trigger, and the note's stand-in before any topic names have loaded. */
  exampleListS: string;
  exampleListL: string;
  examplePreviewEmpty: string;
}

/** The tooltip notes' own chrome. */
export interface TipStrings {
  /** The 📌 button on a pinned note, which lets it go again. */
  unpin: string;
}

/** Every user-facing string the app chrome renders, keyed and typed. */
export interface UIStrings {
  tip: TipStrings;
  header: HeaderStrings;
  tree: TreeStrings;
  names: NamesStrings;
  fame: FameStrings;
  omitted: OmittedStrings;
  custom: CustomStrings;
  coverage: CoverageStrings;
  languageType: LanguageTypeStrings;
  sportType: SportTypeStrings;
  tierOrder: TierOrderStrings;
  elementGroup: ElementGroupStrings;
  sovereignty: SovereigntyStrings;
  language: LanguageStrings;
  settings: SettingsStrings;
  output: OutputStrings;
  footer: FooterStrings;
  coveragePage: CoveragePageStrings;
}

import { en } from "./en";
import { de } from "./de";
import { es } from "./es";
import { fr } from "./fr";
import { it } from "./it";
import { ja } from "./ja";
import { ko } from "./ko";
import { zhHans } from "./zh-Hans";
import { zhHant } from "./zh-Hant";
import { ru } from "./ru";
import { pt } from "./pt";

/** The last resort for any label: the one dictionary that is always complete. */
export const FALLBACK_LANG = "en";

// All but English are machine-written and unreviewed by a native speaker; the
// contribution guide asks for proofreaders by name. Chinese (both scripts) is an
// official interface language now, not merely a content one — see
// docs/Language-Roadmap.md.
const UI: Record<string, LocaleDict> = { en, de, es, fr, it, ja, ko, "zh-Hans": zhHans, "zh-Hant": zhHant, ru, pt };

/** Languages the chrome can be rendered in — the ones with a dictionary above. A
 *  language is "official" once it has both a chrome dictionary and a picker slot, so
 *  this is also `CONTENT_LANGS`: the two used to differ (a list could be offered before
 *  its interface was translated) but no longer do. */
export const UI_LANGS: string[] = Object.keys(UI).sort();

/** Languages the app offers in its picker. Same set as `UI_LANGS` — a language is
 *  offered exactly when it is an official interface language — kept as its own name for
 *  the readers that mean "the picker" (the 🌐 dropdown, `matchTag`). Alphabetical, which
 *  is also the order `matchTag` prefers when a bare tag has to be widened; `zh-Hans` and
 *  `zh-Hant` are two lists, script and all, so a reader who wants Traditional can say so
 *  rather than have a script guessed. Tags nobody offers still resolve (see `matchTag`),
 *  so a browser asking for `zh-CN` lands here anyway. */
export const CONTENT_LANGS: string[] = UI_LANGS;

/** A dictionary that may leave labels out, down to single fields of a group. A
 *  function or a tuple is one label, so it is either there or not. */
export type DeepPartial<T> = T extends (...args: never[]) => unknown
  ? T
  : T extends readonly unknown[]
    ? T
    : T extends object
      ? { [K in keyof T]?: DeepPartial<T[K]> }
      : T;
export type LocaleDict = DeepPartial<UIStrings>;

function isGroup(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

/** `over` laid onto `base`, field by field: a group missing one label keeps the
 *  rest of its own instead of losing the whole group to the base. */
export function overlay<T>(base: T, over: DeepPartial<T> | undefined): T {
  if (!isGroup(base) || !isGroup(over)) return (over ?? base) as T;
  const out: Record<string, unknown> = { ...base };
  for (const [k, v] of Object.entries(over)) {
    if (v !== undefined) out[k] = overlay(base[k], v);
  }
  return out as T;
}

// Every lookup of the same pair returns the same object, so a component reading
// `lang.ui` doesn't see a new dictionary on every derivation.
const merged = new Map<string, UIStrings>();

/** UI strings for `lang`: each label from its dictionary, else from `fallback`'s,
 *  else from English. The fallback may itself be partial, hence the third layer. */
export function strings(lang: string, fallback: string = FALLBACK_LANG): UIStrings {
  const key = `${lang}|${fallback}`;
  let ui = merged.get(key);
  if (!ui) {
    ui = overlay<UIStrings>(overlay<UIStrings>(en, UI[fallback]), UI[lang]);
    merged.set(key, ui);
  }
  return ui;
}

/** The full ⚠️ warning for a topic, in the active language. The fallback sentence
 *  is dropped for English: an entry's `en` form is the base every other language
 *  falls back *to*, so with English selected nothing is being fallen back from.
 *
 *  Carries `{br}` — render through `html/Msg.svelte`, or `html/plain.ts` where the
 *  result has to be a plain string. */
export function langWarning(ui: UIStrings, code: string, name: string): string {
  const first = ui.language.unsupported(name);
  return code === FALLBACK_LANG ? first : `${first}{br}${ui.language.fallback}`;
}
