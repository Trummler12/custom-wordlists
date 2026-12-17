import type { UIStrings } from "./index";

/** English UI strings (the fallback locale). */
export const en: UIStrings = {
  header: {
    taglineBefore: "Build custom word lists for",
    taglineAfter: "and similar word games.",
  },
  tree: {
    topics: "Topics",
    loading: "Loading topics…",
    loadError: (message) => `Could not load topics: ${message}`,
    empty: "No topics available yet.",
    toggle: (expanded, title) => `${expanded ? "Collapse" : "Expand"} ${title}`,
    loadingShort: "loading…",
    wordsOf: (selected, total) => `${selected} of ${total} word${total === 1 ? "" : "s"}`,
    duplicatesRemoved: (count) => `${count} duplicate${count === 1 ? "" : "s"} removed`,
    incompleteTopic: (url) => `This topic is marked as incomplete.{br}[Help us add what's missing!](${url})`,
    plannedTopic: (url) => `This topic is planned, but not ready yet.{br}[Help us prepare its data!](${url})`,
    incompleteCategory: (url) =>
      `This category contains topics that are marked as incomplete.{br}[Help us add what's missing!](${url})`,
    plannedCategory: (url) =>
      `This category contains planned topics that aren't ready yet.{br}[Help us prepare their data!](${url})`,
    plannedUnselectable: "Planned topics can't be selected yet",
  },
  tip: {
    unpin: "Unpin",
  },
  names: {
    form: { pref: "pref", short: "short", long: "long", both: "both", all: "all" },
    formHint: {
      short: "Prefer short names",
      long: "Prefer full/official names",
      both: "Use both short AND full names",
      pref: "Use only the primary label",
      all: "Use ALL available variants",
    },
    formLabel: (group) => `Name form for ${group}`,
  },
  fame: {
    depthLabel: (group) => `Fame depth for ${group}`,
    valueText: (depth, total) =>
      depth === 1 ? `top tier of ${total}` : `top ${depth} of ${total} tiers`,
    groupsDefined: (count) => `Fame groups defined: ${count}`,
    none: "No fame groups defined yet. See the Contribution Guide in the footer to propose some!",
    selected: "Selected:",
    mostlySelected: "Mostly selected:",
    stored: (body) => `(Stored: ${body})`,
    toggle: (shown) => (shown ? "Hide this list's fame ruler" : "Show this list's fame ruler"),
    toggleAll: (allShown) => (allShown ? "Hide these fame rulers" : "Show these fame rulers"),
  },
  omitted: {
    label: "What this list leaves out",
    title: "Left out of this list:",
    toggle: (omitted) =>
      omitted ? "Toggle to include these in your list" : "Toggle to leave these out",
    locked: "These are game data rather than words, so they can't be added.",
    upTo: (n) => `Up to ${n}`,
    unknown: (n, primary, secondary) =>
      `Up to ${n} entr${n === 1 ? "y" : "ies"} the source data has no ${primary}${secondary} name for`,
    unknownHint: (omitted) =>
      omitted
        ? "Toggle to include these under their English names (the only ones known for them)."
        : "Toggle to leave these out again.",
    unknownTier: (tier, n) => `Tier ${tier}: ${n} entr${n === 1 ? "y" : "ies"}`,
    tooLong: (n, maxLen) => `Up to ${n} name${n === 1 ? "" : "s"} longer than ${maxLen} characters`,
    tooShort: (n, minLen) => `Up to ${n} name${n === 1 ? "" : "s"} shorter than ${minLen} characters`,
    tooShortHint: (omitted) =>
      omitted ? "Toggle to include them anyway." : "Toggle to leave them out again.",
    separatorIn: (n, sep, removing) =>
      `Up to ${n} name${n === 1 ? "" : "s"} that ${removing ? "{i}would{/i} contain" : "contain"} the chosen separator ({code}${sep}{/code})`,
    separatorHint: (omitted, removing) =>
      omitted
        ? removing
          ? "Toggle to keep them, with the separator removed."
          : "Toggle to include them anyway: skribbl.io would split each of them at the separator."
        : removing
          ? "Toggle to leave them out instead of removing the separator."
          : "Toggle to leave them out again.",
    tooLongHint: (omitted) =>
      omitted
        ? "Toggle to include them anyway (skribbl.io won't take them, but another game might)."
        : "Toggle to leave them out again.",
    helpAdd: (url) => `; [help us add what's missing!](${url})`,
  },
  custom: {
    title: "Custom",
    infoHint:
      "Use the input field below to add word lists of your own.{br}" +
      "The following rules apply:{br}" +
      "- All items are separated by one separator character, kept consistent across the whole input.{br}" +
      "- Avoid items that contain the separator character themselves.{br}" +
      "- On every change to the content, the separator is auto-detected as the most common separator character.{br}" +
      "- skribbl.io ignores punctuation, other special characters and leading or trailing spaces; some of these are already cleaned up right here.",
    separatorLabel: "Separator:",
    separatorPick: "Separator character",
    internalDupes: (n) => `${n} duplicate ${n === 1 ? "entry" : "entries"} within an active custom list`,
    localDupes: (n) => `${n} duplicate${n === 1 ? "" : "s"} between your active custom lists`,
    globalDupes: (n) => `${n} duplicate${n === 1 ? "" : "s"} with the selected topics`,
    dupesNote: "Duplicates are reduced to a single copy in the output.",
    dupesNoteSave: "Duplicates within a list are also removed when it is saved.",
    dupesSamples: {
      internal: "Internal duplicates:",
      local: "Duplicates between your active custom lists:",
      global: "Duplicates with the selected topics:",
    },
    fitToggle: "Fit the input to its full height",
    fewerRows: "Show fewer rows",
    moreRows: "Show more rows",
    moreRowsOver: (steps) => `(${steps} step${steps === 1 ? "" : "s"} above the content height)`,
    clearHint: "Clear the custom input field",
    clearConfirm: "You're about to empty the Custom input field.",
    clearConfirmButton: "Click here to confirm",
    listsLabel: "Saved lists",
    listsTitle: "Saved custom lists",
    listsInfo:
      "Custom lists are stored in local storage.{br}" +
      "Each browser keeps its own local storage,{br}" +
      "separate from other browsers or devices.{br}" +
      "To take your custom lists elsewhere,{br}" +
      "export them here and import them at the destination.{br}{br}" +
      "{b}IMPORTANT{/b}: export your lists after every larger change " +
      "and keep those exports as a backup; various browser actions " +
      "can clear your local storage, and Safari even clears it automatically " +
      "once a site has gone unvisited for 7 days.",
    listActivate: "Use this list",
    listRename: "Rename",
    listSave: "Save the current input into this list",
    listLoad: "Load this list into the input field",
    listDelete: "Delete this list",
    listUp: "Move up",
    listDown: "Move down",
    listSaveNew: "Save the current input as a new list",
    phActivate: "CAN'T use Placeholder",
    phRename: "CAN'T rename Placeholder",
    phLoad: "CAN'T load Placeholder",
    phDelete: "CAN'T delete Placeholder",
    phMove: "CAN'T move Placeholder",
    exportLabel: "Export lists",
    exportTitle: "Export saved lists",
    selectAll: "Select all",
    exportDownload: "Download",
    importLabel: "Import lists",
    importTitle: "Import saved lists",
    importColName: "Name",
    importColSize: "Size",
    importColDupes: "Dupes",
    importColWith: "with",
    importButton: "Import selected",
    importEmpty: "No saved lists in this file.",
    importDupesSecondary: (pct) => `Secondary: ${pct}`,
    listReplaceConfirm: (name) => `Replace the list "${name}" with the current input?`,
    listDeleteConfirm: (name) => `Delete the list "${name}"?`,
    listLoadConfirm: "Overwrite the input field with this list?",
    confirm: "Confirm",
    cancel: "Cancel",
    charsLabel: "Characters skribbl.io will probably ignore",
    charsIgnored: "Characters skribbl.io will probably ignore:",
    charsProblematic: "Problematic characters:",
    charsTolerated: "Tolerated characters:",
    charsRemove: "Please consider removing this character.",
    charsLists: "Lists affected:",
    inputName: "{i}Input field{/i}",
    charsAccepted: "Accepted characters:",
    charsRemoveMaybe: "Maybe consider removing this character.",
    charsLone: (char, partner) => `Lone {code}${char}{/code} without a matching {code}${partner}{/code};`,
    charsPaired: (open, close) => `As part of a {code}${open}{/code}-{code}${close}{/code} pair;`,
    cleanChars: "Your list contains unusual special characters that can be removed on saving:",
    cleanDupes: (n) =>
      `Your list contains ${n} internal duplicate${n === 1 ? "" : "s"}, which will be removed on saving:`,
    settingsLabel: "Custom settings",
    settingsTitle: "Custom settings",
    maxPreviewItems: "Max preview items",
    maxPreviewChars: "Max preview characters",
    exampleListS: "Example list S",
    exampleListL: "Example list L",
    examplePreviewEmpty: "No topic names loaded yet.",
  },
  coverage: {
    label: "Geoguessr / Street View coverage",
    all: "All countries",
    withCoverage: "With official coverage",
    reliable: "Reliable coverage only",
  },
  languageType: {
    label: "Which language types to include",
    base: "Living modern languages",
    submillion: "Also languages with <1 million users",
    notRecommended: "A poor fit for casual drawing: far less familiar than its speaker numbers suggest.",
    toggle: (included) =>
      included
        ? "Ticked: these are in the list. Untick to leave them out."
        : "Tick to add these to the list.",
  },
  sportType: {
    label: "Which sports to include",
  },
  elementGroup: {
    label: "Which element groups to include",
    selectAll: "Select all groups",
  },
  tierOrder: {
    label: "Order of the fame groups",
    toggle: (on) =>
      on
        ? "Ticked: the fame groups are in this order. Untick for the usual one."
        : "Tick to put the fame groups in this order.",
  },
  sovereignty: {
    label: "Sovereignty & recognition",
    wiki: "https://en.wikipedia.org/wiki/List_of_states_with_limited_recognition",
    axisRow: "de jure",
    axisCol: "de facto",
    cols: ["Fully independent", "Partially autonomous"],
    rows: ["Universally recognized", "Widely recognized", "Partially recognized", "Unrecognized"],
    colDefs: [
      "Runs its own borders, courts, army and taxes.",
      "Has its own laws and parliament, but shares core powers (currency, defence, foreign policy) with another state.",
    ],
    rowDefs: [
      "A UN member state, recognized by essentially every other.",
      "Recognized by a large share of UN members, with some hold-outs.",
      "Recognized by only a few states, though often with a strong functional or perceived presence.",
      "Internationally regarded as part of another sovereign state.",
    ],
    regular: "Regular states",
  },
  language: {
    label: (current) => `Language: ${current}`,
    panelTitle: "Language settings",
    slot: { primary: "Primary:", interface: "Interface:", fallback: "UI Fallback:" },
    slotHint: {
      primary: "Primary language for list items, and the default for most other language settings.",
      interface: "The interface language in particular.",
      fallback: "Used wherever the interface language has no translation.{br}If this one lacks it too, English is used.",
    },
    followPrimary: "{i}Primary{/i}",
    showSecondaryBefore: "Show the option to use", showSecondaryAfter: "entries instead",
    showSecondaryHint:
      "Lets you use, for example, country names in your native language while using your preferred dub language for the names of series characters.",
    secondaryMoot: "These toggles only appear while the primary and the secondary language differ.",
    flagType: "Flag type:",
    flagTypes: { country: "Country", mixed: "Mixed", linguistic: "Linguistic" },
    unsupported: (language) => `Not confirmed for ${language} yet; this topic may be incomplete.`,
    fallback: "English is used where a translation is missing.",
    usesEnglish: (primary, secondary) => `${primary}${secondary} officially uses the English names too.`,
    variant: {
      romaji: "Use Romaji for list entries",
      es419: "Use Latin American Spanish for list entries",
    },
    variantNote: { romaji: "Hepburn spellings with long vowels doubled (Moomoomiruku).{br}Wāpuro romaji is NOT supported: it would conflict with official spellings (Butterfree, not Batafurii),{br}and solving that and the problems it leads to is out of scope for now." },
    generatedRomaji:
      "These romaji were generated from the Japanese names. If one is spelled differently in practice, feel free to [let us know](https://github.com/Trummler12/custom-wordlists/issues/new)!",
    variantDiffers: (n) => `${n} entr${n === 1 ? "y" : "ies"} spelled differently`,
    variantShowList: "Show which",
    useSecondary: (forced, secondary) =>
      forced ? "Use this list in the selected language" : `Use the entries of this list in ${secondary}`,
    useSecondaryAll: (allForced, secondary) =>
      allForced
        ? "Use these lists in the selected language"
        : `Use the entries of these lists in ${secondary}`,
  },
  settings: {
    label: "Settings",
    outputSeparator: "Output separator:",
    outputSeparatorHint:
      "skribbl.io only accepts {code},{/code} as the separator. The others only change what gets copied; the Output looks the same either way.",
    charLimits: "Character limits:",
    minChars: "Min",
    maxChars: "Max",
    removeSeparator: (sep) => `Remove {code}${sep}{/code} found in names`,
    charMaxOver: (gameMax) => `skribbl.io accepts at most ${gameMax} characters per name.`,
    scriptLimitsHint:
      "Limits for names in this language's own script, where a single character usually stands for a whole syllable or word. Romaji and other names in Latin letters follow the general limits.",
    showTopicsBefore: "Show",
    showTopicsAfter: "topics",
    showTopicsKind: { incomplete: "incomplete", planned: "planned", all: "all" },
    showTopicsHint:
      "Incomplete topics are still missing entries. Planned topics are announced but can't be selected yet.",
    reset: "Reset selection settings{br}to default",
    resetConfirm: "Click again to confirm",
    resetCancel: "Cancel",
  },
  output: {
    label: "Output",
    copy: "Copy",
    copied: "Copied!",
    copyFailed: "Copy failed",
    copyManual: "The list is selected; copy it yourself.",
    empty: "Select topics, categories or custom lists to generate an output.",
    generatedList: "Generated word list",
    words: "words",
    chars: "chars",
    belowMin: (min) => `· below skribbl minimum (${min})`,
    overMax: "· over the maximum",
    overLong: (count, maxLen) =>
      `${count} word${count === 1 ? "" : "s"} longer than ${maxLen} characters`,
    splitting: (count, sep) =>
      `${count} word${count === 1 ? "" : "s"} holding the separator "${sep}" (split apart when pasted)`,
  },
  footer: {
    repository: "GitHub Repository",
    helpOut: "Want to help with the project? Feel free to check out the",
    contributionGuide: "Contribution Guide",
    helpOutAfter: "!",
  },
  coveragePage: {
    home: "Main App Page",
    topicLabel: "Topic:",
    uiLanguage: "Interface language",
    title: "Language Coverage",
    intro: "Pick a topic to see which languages Wikidata already has a label for, per item.",
    lead: "This topic's contents come from [Wikidata](https://www.wikidata.org/wiki/Wikidata:Main_Page). The table shows which languages already have a label for each item. (See Legend below for Details)",
    legend: {
      button: "Legend",
      heading: "What the signs mean",
      close: "Close",
      details: "Details",
      detailsHint: "(check Details for subcases)",
      cases: {
        check: "has a label in that language",
        invis: "holds invisible characters",
        case: "starts with a capital letter, while most labels of this topic in this language start in lower case",
        spCase: "the Wikipedia page writes a letter inside the name in the other case",
        spDia: "the Wikipedia page uses other diacritics",
        spPunct: "the Wikipedia page uses other punctuation or spaces",
        spStem: "the Wikipedia page gives the same word another ending",
        more: "the Wikipedia page's title is more specific",
        less: "the Wikipedia page's title is a shorter form the label contains",
        alias: "the Wikipedia page's title is one of the aliases",
        abbr: "the label is an abbreviation of the Wikipedia page's title",
        mulLocal: "the \"mul\" label differs, but other languages confirm it",
        mulNowhere: "the \"mul\" label differs and matches no label or Wikipedia title in any language",
        dup: "another item of this topic has the same label",
        wEn: "the Wikipedia page keeps the English name, the label is a local form",
        M: "no label, but a Wikipedia page with the same title as the \"mul\" label (the default for all languages)",
        Mspell: "the Wikipedia page spells the \"mul\" label slightly differently, so it isn't taken (needs checking)",
        tilde: "no label, but a Wikipedia page with a different title than \"mul\" (needs checking)",
        tildeNowhere: "the \"mul\" label matches no label or Wikipedia title in any language",
        q: "no label and no Wikipedia page, only the \"mul\" label, which may not hold in this language (needs checking)",
        qNowhere: "the \"mul\" label matches no label or Wikipedia title in any language",
        x: "neither a label nor a corresponding Wikipedia page, nor a \"mul\" label that could apply",
        A: "no label, but an alias in that language (needs checking)",
        Acodes: "the aliases are only codes, no names",
        inv: "the \"mul\" label is in a non-Latin script this language doesn't use; the row is framed in purple",
        script: "the label is written (partly) in a script this language doesn't use",
        scriptLook: "the label holds look-alike letters of another script, or characters of the other Chinese script",
        aliasScript: "an alias is written in a script this language doesn't use, or holds look-alike letters",
        redirect: "no label, and the Wikipedia title only redirects to another page (needs checking)",
        brEnd: "a label, but with a disambiguator in brackets, which Wikidata's labels should not carry (needs cleaning)",
        brStart: "the bracket stands at the start",
        brMid: "the bracket stands inside the name, as in Cocos (Keeling) Islands",
        brAlias: "the bracket holds another name of the item, which belongs in the aliases",
        twoNames: "the label holds two names, one of which belongs in the aliases",
        w: "a label, but the Wikipedia page in this language uses another name (needs checking)",
        e: "the label equals the English one: likely copied",
        wScript: "the Wikipedia page writes it in another script",
        wL1: "the Wikipedia page's name is 1 (or 2) letters apart",
        wCrossed: "the Wikipedia page's name is another item's label, whose own page goes by another name: labels or sitelinks crossed (needs fixing)",
      },
      cosmetic: "(cosmetic)",
      action: "\"✓\" and \"M\" don't need any action (their cosmetic subcases at most a cosmetic one); every other sign does: \"¿\" also on a label, \"~\", \"?\", \"✗\" and the Special Cases.",
      special: "Special Cases:",
      table: {
        toggle: "Table",
        columns: { cell: "Cell", label: "Label", mul: "mul", wiki: "Wikipedia", special: "Special" },
        conds: {
          any: { text: "-", hover: "Doesn't matter here" },
          lYes: { text: "✓", hover: "There is a label in this language" },
          lNo: { text: "✗", hover: "There is no label in this language" },
          lChars: { text: "!chars", hover: "The label holds invisible characters" },
          lCase: { text: "!case", hover: "The label starts with a capital letter, while most labels of this topic in this language start in lower case" },
          lAbbr: { text: "abbr.", hover: "The label is an abbreviation" },
          lDup: { text: "✓*", hover: "Another item of this topic has the same label" },
          lScript: { text: "なに？", hover: "The label is (partly) in a script this language doesn't use" },
          lLook: { text: "!script", hover: "The label holds look-alike letters of another script, or characters of the other Chinese script" },
          lBrEnd: { text: "✓(*)", hover: "The label ends in a disambiguator in brackets" },
          lBrStart: { text: "(*)✓", hover: "The label starts with a bracket" },
          lBrMid: { text: "✓(*)✓", hover: "The label holds a bracket inside the name" },
          lBrAlias: { text: "✓(A)", hover: "The label's bracket holds another name of the item" },
          lTwo: { text: "✓/✓", hover: "The label holds two names" },
          lEn: { text: "= en", hover: "The label equals the English one" },
          lCrossed: { text: "⇄", hover: "The label is the Wikipedia title of another item, whose own page goes by another name" },
          mLatin: { text: "✓ Latin", hover: "There is a \"mul\" label (the default for all languages), written in the Latin script" },
          mLatinNowhere: { text: "✓ Latin?", hover: "There is a Latin \"mul\" label, but no label or Wikipedia title in any language confirms it" },
          mNowhere: { text: "?", hover: "The \"mul\" label matches no label or Wikipedia title in any language" },
          mNone: { text: "✗", hover: "No \"mul\" label that could apply: there is none, or it isn't written in this language's script" },
          mForeign: { text: "なに？", hover: "There is a \"mul\" label, but in a script this language doesn't use" },
          mOther: { text: "≠ label", hover: "The \"mul\" label differs from the label, but other languages confirm it" },
          mOtherNowhere: { text: "≠ label?", hover: "The \"mul\" label differs from the label, and no language confirms it" },
          wCase: { text: "case", hover: "The Wikipedia title writes a letter inside the name in the other case" },
          wDia: { text: "àéïõü", hover: "The Wikipedia title uses other diacritics" },
          wPunct: { text: "punct.", hover: "The Wikipedia title uses other punctuation or spaces" },
          wStem: { text: "ending", hover: "The Wikipedia title gives the same word another ending" },
          wMore: { text: ">label", hover: "The Wikipedia title is more specific than the label" },
          wLess: { text: "<label", hover: "The Wikipedia title is a shorter form the label contains" },
          wAlias: { text: "= alias", hover: "The Wikipedia title is one of the aliases" },
          wFull: { text: "!abbr.", hover: "The Wikipedia title spells the abbreviation out" },
          wEn: { text: "= en", hover: "The Wikipedia title is the English label" },
          wEqual: { text: "= mul", hover: "The Wikipedia page in this language is titled like the \"mul\" label (a disambiguator removed)" },
          wNear: { text: "≈ mul", hover: "The Wikipedia title spells the \"mul\" label slightly differently" },
          wOther: { text: "≠ mul", hover: "There is a Wikipedia page in this language, titled otherwise than \"mul\" (or there is no \"mul\")" },
          wNone: { text: "✗", hover: "There is no Wikipedia page in this language" },
          wRedirect: { text: "↪", hover: "The Wikipedia title only redirects to another page" },
          wLabelOther: { text: "≠ label", hover: "The Wikipedia title is another name" },
          wLabelNear: { text: "≈ label", hover: "The Wikipedia title is another name, 1 or 2 letters apart" },
          wScript: { text: "!script", hover: "The Wikipedia title is in another script" },
          wCrossed: { text: "⇄", hover: "The Wikipedia title is another item's label" },
          sAlias: { text: "Alias", hover: "There is at least one alias in this language" },
          sAliasScript: { text: "Alias なに？", hover: "An alias is in a script this language doesn't use" },
          sCodes: { text: "codes", hover: "The aliases are only codes, no names" },
          sFramed: { text: "framed", hover: "The row is framed in purple" },
        },
        cosmetic: "Cosmetic",
        cosmeticShort: "C",
      },
    },
    cosmetic: "Cosmetic",
    cosmeticHint: "Show the cosmetic marks too: fixes on Wikidata that change nothing the word lists show",
    cellHover: {
      title: (title) => `Wikipedia: ${title}`,
      mul: (mul) => `mul: ${mul}`,
      aliases: (aliases) => `Aliases: ${aliases}`,
      label: (label) => `Label: ${label}`,
      crossed: (name) => `Crossed with: ${name}`,
    },
    foreignMulRow: (mul) => `The "mul" label "${mul}" is in a script the Latin-script languages don't use.`,
    notesTitle: "How to help",
    noteAdd: "Open an item from the first column and, once logged in, add any missing label you're sure of.",
    noteLabelLister: "To add a language that isn't listed at all, go to your [Wikidata preferences](https://www.wikidata.org/wiki/Special:Preferences#mw-prefsection-gadgets) and enable the {i}labelLister{/i} gadget in the \"Gadgets\" tab; each item then shows a “Labels list” (top right, under Tools) that accepts any language code.",
    noteProtected: "Some Wikidata items are protected and need an account at least four days old with 100 or more edits to change.",
    noteStale: "Note that this table comes from a manual dump, so the coverage shown here can lag the current state on Wikidata by up to several weeks or even months.",
    itemCount: (n) => `${n.toLocaleString()} items`,
    uiOnly: "UI languages only",
    uiOnlyHint: "The raw data dumps already cover every language skribbl.io supports,{br}plus a few more with many users.{br}So the data already supports every planned language,{br}while the interface is kept up by us maintainers and naturally lags well behind.{br}And there is little point in trying to add a new interface language{br}while barely any topics cover that language yet.{br}But the more people help, the sooner new languages are greenlit!{br}=> Feel free to check out the Contribution Guide below!",
    item: "Item",
    numeric: {
      population: "Population",
      area: "Area (km{smaller sup}2{/smaller sup})",
      users: "Users",
      atomicNumber: "Atomic number",
      wikipedias: "Wikipedias",
    },
    first: "First page",
    prev: "Previous page",
    next: "Next page",
    last: "Last page",
    pageParts: (current, total) => ["", `Page ${current}`, ` / ${total}`],
    pageJumpHint: (numeric) =>
      numeric
        ? `Click: jump to a page, an (English) entry name or a value in "${numeric}"`
        : "Click: jump to a page or an (English) entry name",
    pageJumpInput: "Page, value or entry name",
    pageNoNumeric: "This table has no numeric column.",
    loading: (topic) => `Loading ${topic}…`,
    loadError: (topic, message) => `Could not load coverage for ${topic}: ${message}`,
  },
};
