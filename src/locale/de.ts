import type { UIStrings } from "./index";

/** German UI strings. */
export const de: UIStrings = {
  header: {
    taglineBefore: "Erstelle eigene Wortlisten für",
    taglineAfter: "und ähnliche Wortspiele.",
  },
  tree: {
    topics: "Themen",
    loading: "Themen werden geladen…",
    loadError: (message) => `Themen konnten nicht geladen werden: ${message}`,
    empty: "Noch keine Themen verfügbar.",
    // Verb last, which is where German puts it: "Pokémon ausklappen".
    toggle: (expanded, title) => `${title} ${expanded ? "einklappen" : "ausklappen"}`,
    loadingShort: "lädt…",
    wordsOf: (selected, total) => `${selected} von ${total} ${total === 1 ? "Wort" : "Wörtern"}`,
    duplicatesRemoved: (count) => `${count} ${count === 1 ? "Duplikat" : "Duplikate"} entfernt`,
    incompleteTopic: (url) =>
      `Dieses Thema ist als unvollständig markiert.{br}[Hilf uns, das Fehlende zu ergänzen!](${url})`,
    plannedTopic: (url) => `Dieses Thema ist geplant, aber noch nicht bereit.{br}[Hilf uns, seine Daten vorzubereiten!](${url})`,
    incompleteCategory: (url) =>
      `Diese Kategorie enthält Themen, die als unvollständig markiert sind.{br}[Hilf uns, das Fehlende zu ergänzen!](${url})`,
    plannedCategory: (url) =>
      `Diese Kategorie enthält geplante Themen, die noch nicht bereit sind.{br}[Hilf uns, ihre Daten vorzubereiten!](${url})`,
    plannedUnselectable: "Geplante Themen können noch nicht ausgewählt werden",
  },
  tip: {
    unpin: "Lösen",
  },
  names: {
    form: { pref: "pref.", short: "kurz", long: "lang", both: "beide", all: "alle" },
    formHint: {
      short: "Kurze Namen bevorzugen",
      long: "Volle/offizielle Namen bevorzugen",
      both: "Kurze UND volle Namen verwenden",
      pref: "Nur das primäre Label verwenden",
      all: "ALLE verfügbaren Varianten verwenden",
    },
    formLabel: (group) => `Namensform für ${group}`,
  },
  fame: {
    depthLabel: (group) => `Bekanntheitstiefe für ${group}`,
    valueText: (depth, total) =>
      depth === 1 ? `oberste von ${total} Stufen` : `oberste ${depth} von ${total} Stufen`,
    groupsDefined: (count) => `Fame-Gruppen definiert: ${count}`,
    none: "Noch keine Fame-Gruppen definiert. Im Contribution Guide im Footer erfährst du, wie du welche vorschlagen kannst!",
    selected: "Ausgewählt:",
    mostlySelected: "Grösstenteils ausgewählt:",
    stored: (body) => `(Gespeichert: ${body})`,
    toggle: (shown) =>
      shown ? "Fame-Regler dieser Liste ausblenden" : "Fame-Regler dieser Liste einblenden",
    toggleAll: (allShown) =>
      allShown ? "Diese Fame-Regler ausblenden" : "Diese Fame-Regler einblenden",
  },
  omitted: {
    label: "Was diese Liste weglässt",
    title: "Nicht in dieser Liste:",
    toggle: (omitted) =>
      omitted
        ? "Umschalten, um diese in die Liste aufzunehmen"
        : "Umschalten, um diese wegzulassen",
    locked: "Das sind Spieldaten und keine Wörter, sie lassen sich nicht aufnehmen.",
    upTo: (n) => `Bis zu ${n}`,
    unknown: (n, primary, secondary) =>
      `Bis zu ${n} ${n === 1 ? "Eintrag" : "Einträge"} ohne Namen auf ${primary}${secondary} in den Ausgangsdaten`,
    unknownHint: (omitted) =>
      omitted
        ? "Umschalten, um deren englische Namen (Fallback) in die Liste zu lassen."
        : "Umschalten, um diese wieder wegzulassen.",
    unknownTier: (tier, n) => `Stufe ${tier}: ${n} ${n === 1 ? "Eintrag" : "Einträge"} betroffen`,
    tooLong: (n, maxLen) =>
      `Bis zu ${n} ${n === 1 ? "Name" : "Namen"} mit mehr als ${maxLen} Zeichen`,
    tooShort: (n, minLen) =>
      `Bis zu ${n} ${n === 1 ? "Name" : "Namen"} mit weniger als ${minLen} Zeichen`,
    tooShortHint: (omitted) =>
      omitted ? "Umschalten, um sie trotzdem aufzunehmen." : "Umschalten, um sie wieder wegzulassen.",
    separatorIn: (n, sep, removing) =>
      `Bis zu ${n} ${n === 1 ? "Name" : "Namen"}, ${n === 1 ? "der" : "die"} das gewählte Trennzeichen ({code}${sep}{/code}) ${removing ? (n === 1 ? "enthalten {i}würde{/i}" : "enthalten {i}würden{/i}") : n === 1 ? "enthält" : "enthalten"}`,
    separatorHint: (omitted, removing) =>
      omitted
        ? removing
          ? "Umschalten, um sie zu behalten, ohne das Trennzeichen."
          : "Umschalten, um sie trotzdem aufzunehmen: skribbl.io würde sie am Trennzeichen auftrennen."
        : removing
          ? "Umschalten, um sie wegzulassen, statt das Trennzeichen zu entfernen."
          : "Umschalten, um sie wieder wegzulassen.",
    tooLongHint: (omitted) =>
      omitted
        ? "Umschalten, um sie trotzdem aufzunehmen (skribbl.io nimmt sie nicht an, ein anderes Spiel vielleicht schon)."
        : "Umschalten, um sie wieder wegzulassen.",
    helpAdd: (url) => `; [hilf mit, Fehlendes zu ergänzen!](${url})`,
  },
  custom: {
    title: "Custom",
    infoHint:
      "Nutze das Eingabefeld unten, um eigene Wortlisten hinzuzufügen.{br}" +
      "Es gelten dabei folgende Regeln:{br}" +
      "- Alle Einträge werden durch ein Trennzeichen getrennt, das über die gesamte Eingabe hinweg gleich bleibt.{br}" +
      "- Einträge, die das Trennzeichen selbst enthalten, sind zu vermeiden.{br}" +
      "- Bei jeder inhaltlichen Änderung wird das Trennzeichen automatisch als das häufigste Trennzeichen bestimmt.{br}" +
      "- Satz- und andere Sonderzeichen, sowie führende und nachgestellte Leerzeichen, werden von skribbl.io ignoriert und teilweise schon direkt hier vor Ort bereinigt.",
    separatorLabel: "Trennzeichen:",
    separatorPick: "Trennzeichen",
    internalDupes: (n) =>
      n === 1 ? "1 doppelter Eintrag innerhalb einer aktiven Custom-Liste" : `${n} doppelte Einträge innerhalb einer aktiven Custom-Liste`,
    localDupes: (n) => `${n} ${n === 1 ? "Duplikat" : "Duplikate"} zwischen deinen aktiven Custom-Listen`,
    globalDupes: (n) => `${n} ${n === 1 ? "Duplikat" : "Duplikate"} mit den ausgewählten Themen`,
    dupesNote: "Duplikate werden für die Ausgabe automatisch auf je 1 Exemplar reduziert.",
    dupesNoteSave: "Duplikate innerhalb einer Liste werden zusätzlich auch beim Speichern bereinigt.",
    dupesSamples: {
      internal: "Interne Duplikate:",
      local: "Duplikate zwischen deinen aktiven Custom-Listen:",
      global: "Duplikate mit den ausgewählten Themen:",
    },
    fitToggle: "Eingabefeld auf volle Höhe ausklappen",
    fewerRows: "Weniger Zeilen anzeigen",
    moreRows: "Mehr Zeilen anzeigen",
    moreRowsOver: (steps) => `(${steps} ${steps === 1 ? "Schritt" : "Schritte"} über der Inhaltshöhe)`,
    clearHint: "Custom-Eingabefeld leeren",
    clearConfirm: "Du bist dabei, das Custom-Eingabefeld zu leeren.",
    clearConfirmButton: "Zum Bestätigen hier klicken",
    listsLabel: "Gespeicherte Listen",
    listsTitle: "Gespeicherte Custom-Listen",
    listsInfo:
      "Zum Speichern von Custom-Listen wird der LocalStorage verwendet;{br}" +
      "Jeder Browser unterhält seinen eigenen LocalStorage,{br}" +
      "welcher getrennt ist von anderen Browsern oder Geräten;{br}" +
      "Um deine Custom-Listen an einen anderen Ort mitzunehmen,{br}" +
      "exportiere diese hier und importiere sie am Zielort.{br}{br}" +
      "{b}WICHTIG{/b}: Exportiere bei jeder grösseren Änderung deine Listen " +
      "und halte diese Exports dann als Backup; Verschiedene Browser-Aktionen " +
      "können nämlich deinen LocalStorage bereinigen - Safari beispielsweise " +
      "bereinigt diesen sogar automatisch, wenn betroffene Seite für 7d unbesucht bleibt.",
    listActivate: "Diese Liste verwenden",
    listRename: "Umbenennen",
    listSave: "Aktuelle Eingabe in diese Liste speichern",
    listLoad: "Diese Liste ins Eingabefeld laden",
    listDelete: "Diese Liste löschen",
    listUp: "Nach oben",
    listDown: "Nach unten",
    listSaveNew: "Aktuelle Eingabe als neue Liste speichern",
    phActivate: "Platzhalter kann NICHT verwendet werden",
    phRename: "Platzhalter kann NICHT umbenannt werden",
    phLoad: "Platzhalter kann NICHT geladen werden",
    phDelete: "Platzhalter kann NICHT gelöscht werden",
    phMove: "Platzhalter kann NICHT verschoben werden",
    exportLabel: "Listen exportieren",
    exportTitle: "Gespeicherte Listen exportieren",
    selectAll: "Alle auswählen",
    exportDownload: "Herunterladen",
    importLabel: "Listen importieren",
    importTitle: "Gespeicherte Listen importieren",
    importColName: "Name",
    importColSize: "Grösse",
    importColDupes: "Dupes",
    importColWith: "mit",
    importButton: "Auswahl importieren",
    importEmpty: "Keine gespeicherten Listen in dieser Datei.",
    importDupesSecondary: (pct) => `Sekundär: ${pct}`,
    listReplaceConfirm: (name) => `Die Liste "${name}" mit der aktuellen Eingabe ersetzen?`,
    listDeleteConfirm: (name) => `Die Liste "${name}" löschen?`,
    listLoadConfirm: "Das Eingabefeld mit dieser Liste überschreiben?",
    confirm: "Bestätigen",
    cancel: "Abbrechen",
    charsLabel: "Zeichen, die skribbl.io vermutlich ignoriert",
    charsIgnored: "Zeichen, die skribbl.io vermutlich ignoriert:",
    charsProblematic: "Problematische Zeichen:",
    charsTolerated: "Tolerierte Zeichen:",
    charsRemove: "Bitte erwäge, dieses Zeichen zu entfernen.",
    charsLists: "Betroffene Listen:",
    inputName: "{i}Eingabefeld{/i}",
    charsAccepted: "Akzeptierte Zeichen:",
    charsRemoveMaybe: "Erwäge vielleicht, dieses Zeichen zu entfernen.",
    charsLone: (char, partner) => `Einsames {code}${char}{/code} ohne passendes {code}${partner}{/code};`,
    charsPaired: (open, close) => `Als Teil eines {code}${open}{/code}-{code}${close}{/code}-Paars;`,
    cleanChars: "Deine eingegebene Liste enthält ungewöhnliche Sonderzeichen, die beim Speichern automatisch bereinigt werden können:",
    cleanDupes: (n) =>
      `Deine eingegebene Liste enthält ${n} ${n === 1 ? "internes Duplikat, das" : "interne Duplikate, die"} beim Speichern automatisch bereinigt ${n === 1 ? "wird" : "werden"}:`,
    settingsLabel: "Custom-Einstellungen",
    settingsTitle: "Custom-Einstellungen",
    maxPreviewItems: "Max. Vorschau-Einträge",
    maxPreviewChars: "Max. Vorschau-Zeichen",
    exampleListS: "Beispielliste S",
    exampleListL: "Beispielliste L",
    examplePreviewEmpty: "Noch keine Themen-Namen geladen.",
  },
  coverage: {
    label: "Geoguessr / Street-View-Abdeckung",
    all: "Alle Länder",
    withCoverage: "Mit offizieller Abdeckung",
    reliable: "Nur zuverlässige Abdeckung",
  },
  languageType: {
    label: "Welche Sprachtypen einbeziehen",
    base: "Lebende moderne Sprachen",
    submillion: "Auch Sprachen mit <1 Million Nutzern",
    notRecommended: "Für gemütliches Malen wenig geeignet: deutlich unbekannter, als die Sprecherzahl vermuten lässt.",
    toggle: (included) =>
      included
        ? "Angehakt: diese sind in der Liste. Abwählen, um sie wegzulassen."
        : "Anhaken, um diese zur Liste hinzuzufügen.",
  },
  sportType: {
    label: "Welche Sportarten einbeziehen",
  },
  elementGroup: {
    label: "Welche Elementgruppen einbeziehen",
    selectAll: "Alle Gruppen auswählen",
  },
  tierOrder: {
    label: "Reihenfolge der Fame-Gruppen",
    toggle: (on) =>
      on
        ? "Angehakt: die Fame-Gruppen stehen in dieser Reihenfolge. Abwählen für die übliche."
        : "Anhaken, um die Fame-Gruppen in diese Reihenfolge zu bringen.",
  },
  sovereignty: {
    label: "Souveränität & Anerkennung",
    wiki: "https://de.wikipedia.org/wiki/Liste_der_Gebiete_mit_begrenzter_Anerkennung_als_Staat",
    axisRow: "de jure",
    axisCol: "de facto",
    cols: ["Vollständig unabhängig", "Teilweise autonom"],
    rows: ["Universell anerkannt", "Überwiegend anerkannt", "Teilweise anerkannt", "Nicht anerkannt"],
    colDefs: [
      "Kontrolliert Grenzen, Justiz, Armee und Steuern selbst.",
      "Hat eigene Gesetze und ein eigenes Parlament, teilt aber Kernbereiche (Währung, Verteidigung, Aussenpolitik) mit einem anderen Staat.",
    ],
    rowDefs: [
      "UN-Mitgliedstaat, von praktisch allen anderen anerkannt.",
      "Von einem grossen Teil der UN-Mitglieder anerkannt, mit einigen Verweigerern.",
      "Nur von wenigen Staaten anerkannt, oft aber mit starker faktischer oder wahrgenommener Präsenz.",
      "International als Teil eines anderen souveränen Staates betrachtet.",
    ],
    regular: "Reguläre Staaten",
  },
  language: {
    label: (current) => `Sprache: ${current}`,
    panelTitle: "Spracheinstellungen",
    slot: { primary: "Primär:", interface: "Oberfläche:", fallback: "UI-Fallback:" },
    slotHint: {
      primary: "Primäre Sprache für die Listeneinträge und Standard für die meisten anderen Spracheinstellungen.",
      interface: "Sprache der Oberfläche.",
      fallback: "Wird verwendet, wo der Oberflächensprache eine Übersetzung fehlt.{br}Fehlt auch hier eine, greift Englisch.",
    },
    followPrimary: "{i}Primär{/i}",
    showSecondaryBefore: "Option zum Verwenden von Einträgen auf", showSecondaryAfter: "anzeigen",
    showSecondaryHint:
      "Damit lassen sich z. B. Ländernamen in deiner Muttersprache, die Namen von Serienfiguren dagegen in deiner bevorzugten Synchronfassung verwenden.",
    secondaryMoot: "Diese Schalter erscheinen nur, solange sich Primär- und Zweitsprache unterscheiden.",
    flagType: "Flaggentyp:",
    flagTypes: { country: "Land", mixed: "Gemischt", linguistic: "Sprachlich" },
    unsupported: (language) =>
      `Für ${language} noch nicht bestätigt; dieses Thema ist evtl. unvollständig.`,
    fallback: "Fehlende Übersetzungen erscheinen auf Englisch.",
    // Declined, which every language name ending in -isch takes an -en for:
    // Koreanisch → Koreanischen. The handful that don't (Urdu, Hindi, Suaheli)
    // are already correct undeclined — "auch im Urdu" — so the ending is added
    // where it belongs rather than always. The bracketed half never takes it.
    usesEnglish: (primary, secondary) =>
      `Auch im ${primary}${primary.endsWith("sch") ? "en" : ""}${secondary} werden offiziell die englischen Namen verwendet.`,
    variant: {
      romaji: "Romaji für die Listeneinträge verwenden",
      es419: "Lateinamerikanisches Spanisch für die Listeneinträge verwenden",
    },
    variantNote: { romaji: "Hepburn-Schreibung mit doppelten Langvokalen (Moomoomiruku).{br}" +
                           "Wāpuro-Romaji wird NICHT unterstützt: es würde im Konflikt stehen mit offiziellen Schreibweisen (Butterfree statt Batafurii),{br}" +
                           "und jede Lösung dieses und darauffolgender Probleme würde momentan den Rahmen sprengen." },
    generatedRomaji:
      "Diese Romaji wurden aus den japanischen Namen erzeugt. Wird eines davon anders geschrieben, [sag uns gerne Bescheid](https://github.com/Trummler12/custom-wordlists/issues/new)!",
    variantDiffers: (n) => `${n} ${n === 1 ? "Eintrag wird" : "Einträge werden"} anders geschrieben`,
    variantShowList: "Welche?",
    useSecondary: (forced, secondary) =>
      forced ? "Diese Liste in der gewählten Sprache verwenden" : `Die Einträge dieser Liste auf ${secondary} verwenden`,
    useSecondaryAll: (allForced, secondary) =>
      allForced
        ? "Diese Listen in der gewählten Sprache verwenden"
        : `Die Einträge dieser Listen auf ${secondary} verwenden`,
  },
  settings: {
    label: "Einstellungen",
    outputSeparator: "Ausgabe-Trennzeichen:",
    outputSeparatorHint:
      "skribbl.io akzeptiert nur {code},{/code} als Trennzeichen. Die anderen ändern nur, was kopiert wird; die Ausgabe sieht in jedem Fall gleich aus.",
    charLimits: "Zeichenlimits:",
    minChars: "Min",
    maxChars: "Max",
    removeSeparator: (sep) => `{code}${sep}{/code} aus Namen entfernen`,
    charMaxOver: (gameMax) => `skribbl.io akzeptiert höchstens ${gameMax} Zeichen pro Name.`,
    scriptLimitsHint:
      "Limits für Namen in der eigenen Schrift dieser Sprache, in der ein einzelnes Zeichen meist für (mindestens) eine ganze Silbe steht. Romaji und andere Namen in lateinischen Buchstaben folgen den allgemeinen Limits.",
    showTopicsBefore: "",
    showTopicsAfter: "Themen anzeigen",
    showTopicsKind: { incomplete: "Unvollständige", planned: "Geplante", all: "Alle" },
    showTopicsHint:
      "Unvollständigen Themen fehlen noch Einträge. Geplante Themen sind angekündigt, aber noch nicht auswählbar.",
    reset: "Auswahl-Einstellungen{br}zurücksetzen",
    resetConfirm: "Zum Bestätigen erneut klicken",
    resetCancel: "Abbrechen",
  },
  output: {
    label: "Ausgabe",
    copy: "Kopieren",
    copied: "Kopiert!",
    copyFailed: "Kopieren fehlgeschlagen",
    copyManual: "Die Liste ist markiert; bitte selbst kopieren.",
    empty: "Wähle Themen, Kategorien oder Custom-Listen, um eine Ausgabe zu generieren.",
    generatedList: "Generierte Wortliste",
    words: "Wörter",
    chars: "Zeichen",
    belowMin: (min) => `· unter skribbl-Minimum (${min})`,
    overMax: "· über dem Maximum",
    overLong: (count, maxLen) =>
      `${count} ${count === 1 ? "Wort" : "Wörter"} mit mehr als ${maxLen} Zeichen`,
    splitting: (count, sep) =>
      `${count} ${count === 1 ? "Wort" : "Wörter"} mit dem Trennzeichen "${sep}" (beim Einfügen aufgetrennt)`,
  },
  footer: {
    repository: "GitHub-Repository",
    helpOut: "Du möchtest mithelfen? Wirf dafür gerne einen Blick in den",
    // Link label stays English — the guide itself is only available in English.
    contributionGuide: "Contribution Guide",
    helpOutAfter: "!",
  },
  coveragePage: {
    home: "Zur Haupt-App",
    topicLabel: "Thema:",
    uiLanguage: "Oberflächensprache",
    title: "Sprachabdeckung",
    intro: "Wähle ein Thema, um zu sehen, für welche Sprachen Wikidata je Eintrag bereits eine Bezeichnung hat.",
    cases: {
      link: "Wie häufig ist jeder Fall? => Fallzählung",
      title: "Fallzählung",
      lead: "Wie viele Zellen jedes Themas welchen Fall der Legende zeigen. Ein Klick auf eine Zahl öffnet das Thema.",
      view: "Ansicht:",
      byCase: "nach Fall",
      byCombo: "nach Kombination",
      subcases: "Unterfälle:",
      subOff: "aus",
      subOn: "an",
      subBoth: "beides",
      cell: "Zelle",
      case: "Fall",
      all: "Alle",
      filter: "Filter",
      topics: "Gezeigte Themen",
      description: "Beschreibung",
      descriptionHint: "Die Falltexte als eigene Spalte zeigen; beim Überfahren einer Zelle erscheint ihr Text so oder so",
      selHint: "Mit ausgeblendeten Themen: grau die Zahl über die gezeigten Themen, dann die über alle.",
      plainHint: "Ohne jeden seiner Unterfälle, darunter in Klammern alle seine Zellen, wo sie abweichen. Ein Unterfall zählt jede Zelle mit seiner Markierung, welches Zeichen sie auch zeigt, und eine Zelle mit mehreren zählt in jedem. „✓“ zählt die Zellen, die es zeigen.",
      ownShort: "eigene Zellen",
      ownCells: "Eigene Zellen, in einem anderen Zustand als der Fall darüber: dort aufgeführt für das, was sie teilen, aber nicht darin mitgezählt.",
      share: (share, cells) => `${share} von ${cells} Zellen`,
      loading: "…",
    },
    lead: "Die Inhalte dieses Themas stammen aus [Wikidata](https://www.wikidata.org/wiki/Wikidata:Main_Page). Die Tabelle zeigt, für welche Sprachen jeder Eintrag bereits eine Bezeichnung hat. (Was die Zeichen bedeuten, zeigt der Knopf „Legende“.)",
    legend: {
      button: "Legende",
      heading: "Was die Zeichen bedeuten",
      close: "Schliessen",
      details: "Details",
      detailsHint: "(Unterfälle unter Details)",
      corners: "Gelbe Ecken auf einem „✓“ zeigen nur, dass die Wikipedia-Seite den Namen etwas anders schreibt; die Bezeichnung braucht nichts.",
      mul: "„mul“ ist die Bezeichnung, die Wikidata einem Objekt für alle Sprachen gibt, die seinen Namen gleich schreiben, etwa einen Namen in lateinischen Buchstaben.",
      cases: {
        check: "hat eine Bezeichnung in dieser Sprache",
        invis: "enthält unsichtbare Zeichen oder zu viel Leerraum",
        invisAlias: "ein Alias enthält unsichtbare Zeichen oder zu viel Leerraum",
        invisTitle: "der Wikipedia-Titel enthält unsichtbare Zeichen oder zu viel Leerraum",
        case: "beginnt mit einem Grossbuchstaben, während die meisten Bezeichnungen dieses Themas in dieser Sprache klein beginnen",
        spCase: "die Wikipedia-Seite schreibt einen Buchstaben im Namen in der anderen Gross-/Kleinschreibung",
        spDia: "die Wikipedia-Seite setzt andere diakritische Zeichen",
        spPunct: "die Wikipedia-Seite setzt andere Satzzeichen oder Leerzeichen",
        spStem: "die Wikipedia-Seite gibt demselben Wort eine andere Endung",
        more: "der Titel der Wikipedia-Seite ist spezifischer",
        less: "der Titel der Wikipedia-Seite ist eine kürzere Form, die in der Bezeichnung steckt",
        alias: "der Titel der Wikipedia-Seite ist einer der Aliase",
        abbr: "die Bezeichnung ist eine Abkürzung des Titels der Wikipedia-Seite",
        abbrTitle: "der Titel der Wikipedia-Seite ist eine Abkürzung der Bezeichnung",
        mulLocal: "die „mul“-Bezeichnung weicht ab, aber andere Sprachen bestätigen sie",
        mulNowhere: "die „mul“-Bezeichnung weicht ab und passt zu keiner Bezeichnung und keinem Wikipedia-Titel in irgendeiner Sprache",
        aliasCase: "ein Alias wiederholt die Bezeichnung in anderer Gross-/Kleinschreibung",
        aliasOther: "ein Alias ist die Bezeichnung eines anderen Items dieses Themas",
        aliasOtherTitle: "ein Alias ist der Wikipedia-Titel eines anderen Items dieses Themas",
        aliasBracket: "ein Alias trägt eine Begriffsklärung in Klammern",
        dup: "ein anderes Item dieses Themas hat dieselbe Bezeichnung",
        wEn: "die Wikipedia-Seite behält den englischen Namen, die Bezeichnung ist eine lokale Form",
        M: "keine Bezeichnung, aber eine Wikipedia-Seite mit demselben Titel wie die „mul“-Bezeichnung (der Standard für alle Sprachen)",
        Mspell: "die Wikipedia-Seite schreibt die „mul“-Bezeichnung leicht anders, daher wird sie nicht übernommen (zu prüfen)",
        tilde: "keine Bezeichnung, aber eine Wikipedia-Seite mit einem anderen Titel als „mul“ (zu prüfen)",
        tildeNowhere: "die „mul“-Bezeichnung passt zu keiner Bezeichnung und keinem Wikipedia-Titel in irgendeiner Sprache",
        q: "weder Bezeichnung noch Wikipedia-Seite, nur die „mul“-Bezeichnung, die in dieser Sprache nicht gelten muss (zu prüfen)",
        qNowhere: "die „mul“-Bezeichnung passt zu keiner Bezeichnung und keinem Wikipedia-Titel in irgendeiner Sprache",
        x: "weder eine Bezeichnung noch eine passende Wikipedia-Seite noch eine „mul“-Bezeichnung, die gelten könnte",
        A: "keine Bezeichnung, aber ein Alias in dieser Sprache (zu prüfen)",
        Acodes: "die Aliase sind nur Codes, keine Namen",
        inv: "die „mul“-Bezeichnung steht in einer nicht-lateinischen Schrift, die diese Sprache nicht nutzt; die Zeile ist lila umrahmt",
        script: "die Bezeichnung steht (teils) in einer Schrift, die diese Sprache nicht nutzt",
        scriptLook: "die Bezeichnung enthält gleich aussehende Buchstaben einer anderen Schrift, ein Zeichen anstelle eines Buchstabens (ein Ausrufezeichen für den Klicklaut ǃ) oder Zeichen der anderen chinesischen Schrift",
        aliasScript: "ein Alias steht in einer Schrift, die diese Sprache nicht nutzt",
        aliasLook: "ein Alias enthält gleich aussehende Buchstaben einer anderen Schrift",
        redirect: "keine Bezeichnung, und der Wikipedia-Titel leitet nur auf eine andere Seite weiter (zu prüfen)",
        redirectLabel: "der Wikipedia-Titel leitet nur auf eine andere Seite weiter",
        redirectIntent: "der Wikipedia-Titel leitet auf eine andere Seite weiter, auf Wikidata als beabsichtigt markiert",
        brEnd: "eine Bezeichnung, aber mit einem Klammerzusatz zur Begriffsklärung, den Wikidata-Bezeichnungen nicht tragen sollen (zu bereinigen)",
        brStart: "die Klammer steht am Anfang",
        brMid: "die Klammer steht im Namen, wie bei Kokosinseln (Keelinginseln)",
        brAlias: "die Klammer enthält einen anderen Namen des Items, der zu den Aliasen gehört",
        twoNames: "die Bezeichnung enthält zwei Namen, von denen einer zu den Aliasen gehört",
        w: "eine Bezeichnung, aber die Wikipedia-Seite in dieser Sprache nutzt einen anderen Namen (zu prüfen)",
        e: "die Bezeichnung gleicht der englischen, die Wikipedia-Seite in dieser Sprache nutzt aber einen anderen Namen: vermutlich kopiert",
        wScript: "die Wikipedia-Seite schreibt den Namen in einer anderen Schrift",
        wL1: "der Name der Wikipedia-Seite liegt 1 (oder 2) Buchstaben daneben",
        wCrossed: "der Name der Wikipedia-Seite ist die Bezeichnung eines anderen Items, dessen eigene Seite anders heisst: Bezeichnungen oder Sitelinks vertauscht (zu korrigieren)",
      },
      cosmetic: "(kosmetisch)",
      action: "„✓“ und „M“ brauchen nichts (ihre kosmetischen Unterfälle höchstens etwas Kosmetisches); jedes andere Zeichen schon: „¿“ auch auf einer Bezeichnung, „~“, „?“, „✗“ und die Sonderfälle.",
      special: "Sonderfälle:",
      table: {
        toggle: "Tabelle",
        columns: { cell: "Zelle", label: "Bezeichnung", mul: "mul", wiki: "Wikipedia", special: "Sonderfall" },
        conds: {
          any: { text: "-", hover: "Spielt hier keine Rolle" },
          lYes: { text: "✓", hover: "Es gibt eine Bezeichnung in dieser Sprache" },
          lNo: { text: "✗", hover: "Es gibt keine Bezeichnung in dieser Sprache" },
          lChars: { text: "!Zeichen", hover: "Die Bezeichnung enthält unsichtbare Zeichen oder zu viel Leerraum" },
          lCase: { text: "!Gross", hover: "Die Bezeichnung beginnt mit einem Grossbuchstaben, während die meisten Bezeichnungen dieses Themas in dieser Sprache klein beginnen" },
          lAbbr: { text: "Abk.", hover: "Die Bezeichnung ist eine Abkürzung" },
          lFull: { text: "!Abk.", hover: "Die Bezeichnung schreibt die Abkürzung aus" },
          lDup: { text: "✓*", hover: "Ein anderes Item dieses Themas hat dieselbe Bezeichnung" },
          lScript: { text: "fremde Schrift", hover: "Die Bezeichnung steht (teils) in einer Schrift, die diese Sprache nicht nutzt" },
          lLook: { text: "!Schrift", hover: "Die Bezeichnung enthält gleich aussehende Buchstaben einer anderen Schrift, ein Zeichen anstelle eines Buchstabens (ein Ausrufezeichen für den Klicklaut ǃ) oder Zeichen der anderen chinesischen Schrift" },
          lBrEnd: { text: "✓(*)", hover: "Die Bezeichnung endet auf einen Klammerzusatz zur Begriffsklärung" },
          lBrStart: { text: "(*)✓", hover: "Die Bezeichnung beginnt mit einer Klammer" },
          lBrMid: { text: "✓(*)✓", hover: "Die Bezeichnung enthält eine Klammer im Namen" },
          lBrAlias: { text: "✓(A)", hover: "Die Klammer der Bezeichnung enthält einen anderen Namen des Items" },
          lTwo: { text: "✓/✓", hover: "Die Bezeichnung enthält zwei Namen" },
          lEn: { text: "= en", hover: "Die Bezeichnung gleicht der englischen" },
          lCrossed: { text: "⇄", hover: "Die Bezeichnung ist der Wikipedia-Titel eines anderen Items, dessen eigene Seite anders heisst" },
          mLatin: { text: "✓ lateinisch", hover: "Es gibt eine „mul“-Bezeichnung (den Standard für alle Sprachen) in lateinischer Schrift" },
          mLatinNowhere: { text: "✓ lateinisch?", hover: "Es gibt eine lateinische „mul“-Bezeichnung, aber keine Bezeichnung und kein Wikipedia-Titel in irgendeiner Sprache bestätigt sie" },
          mNowhere: { text: "?", hover: "Die „mul“-Bezeichnung passt zu keiner Bezeichnung und keinem Wikipedia-Titel in irgendeiner Sprache" },
          mNone: { text: "✗", hover: "Keine „mul“-Bezeichnung, die gelten könnte: es gibt keine, oder sie steht nicht in der Schrift dieser Sprache" },
          mForeign: { text: "fremde Schrift", hover: "Es gibt eine „mul“-Bezeichnung, aber in einer Schrift, die diese Sprache nicht nutzt" },
          mOther: { text: "≠ Bez.", hover: "Die „mul“-Bezeichnung weicht von der Bezeichnung ab, aber andere Sprachen bestätigen sie" },
          mOtherNowhere: { text: "≠ Bez.?", hover: "Die „mul“-Bezeichnung weicht von der Bezeichnung ab, und keine Sprache bestätigt sie" },
          wCase: { text: "Gross/klein", hover: "Der Wikipedia-Titel schreibt einen Buchstaben im Namen in der anderen Gross-/Kleinschreibung" },
          wDia: { text: "àéïõü", hover: "Der Wikipedia-Titel setzt andere diakritische Zeichen" },
          wPunct: { text: "Satzz.", hover: "Der Wikipedia-Titel setzt andere Satzzeichen oder Leerzeichen" },
          wStem: { text: "Endung", hover: "Der Wikipedia-Titel gibt demselben Wort eine andere Endung" },
          wMore: { text: ">Bez.", hover: "Der Wikipedia-Titel ist spezifischer als die Bezeichnung" },
          wLess: { text: "<Bez.", hover: "Der Wikipedia-Titel ist eine kürzere Form, die in der Bezeichnung steckt" },
          wAlias: { text: "= Alias", hover: "Der Wikipedia-Titel ist einer der Aliase" },
          wAbbr: { text: "Abk.", hover: "Der Wikipedia-Titel ist eine Abkürzung" },
          wFull: { text: "!Abk.", hover: "Der Wikipedia-Titel schreibt die Abkürzung aus" },
          wEn: { text: "= en", hover: "Der Wikipedia-Titel ist die englische Bezeichnung" },
          wEqual: { text: "= mul", hover: "Die Wikipedia-Seite in dieser Sprache trägt den Titel der „mul“-Bezeichnung (ohne Klammerzusatz)" },
          wNear: { text: "≈ mul", hover: "Der Wikipedia-Titel schreibt die „mul“-Bezeichnung leicht anders" },
          wOther: { text: "≠ mul", hover: "Es gibt eine Wikipedia-Seite in dieser Sprache, mit einem anderen Titel als „mul“ (oder es gibt kein „mul“)" },
          wNone: { text: "✗", hover: "Es gibt keine Wikipedia-Seite in dieser Sprache" },
          wChars: { text: "!Zeichen", hover: "Der Wikipedia-Titel enthält unsichtbare Zeichen oder zu viel Leerraum" },
          wRedirect: { text: "↪", hover: "Der Wikipedia-Titel leitet nur auf eine andere Seite weiter" },
          wRedirectIntent: { text: "↪ ok", hover: "Der Wikipedia-Titel leitet auf eine andere Seite weiter, auf Wikidata als beabsichtigt markiert" },
          wLabelOther: { text: "≠ Bez.", hover: "Der Wikipedia-Titel ist ein anderer Name" },
          wLabelNear: { text: "≈ Bez.", hover: "Der Wikipedia-Titel ist ein anderer Name, 1 oder 2 Buchstaben daneben" },
          wScript: { text: "!Schrift", hover: "Der Wikipedia-Titel steht in einer anderen Schrift" },
          wCrossed: { text: "⇄", hover: "Der Wikipedia-Titel ist die Bezeichnung eines anderen Items" },
          sAlias: { text: "Alias", hover: "Es gibt mindestens einen Alias in dieser Sprache" },
          sAliasScript: { text: "A. fremde Schrift", hover: "Ein Alias steht in einer Schrift, die diese Sprache nicht nutzt" },
          sAliasLook: { text: "A. !Schrift", hover: "Ein Alias enthält gleich aussehende Buchstaben einer anderen Schrift" },
          sAliasChars: { text: "A. !Zeichen", hover: "Ein Alias enthält unsichtbare Zeichen oder zu viel Leerraum" },
          sAliasCase: { text: "A. aA", hover: "Ein Alias wiederholt die Bezeichnung in anderer Gross-/Kleinschreibung" },
          sAliasBracket: { text: "A. (*)", hover: "Ein Alias trägt eine Begriffsklärung in Klammern" },
          sAliasOther: { text: "A. ⇄", hover: "Ein Alias ist die Bezeichnung eines anderen Items dieses Themas" },
          sAliasOtherTitle: { text: "A. ⇄ W.", hover: "Ein Alias ist der Wikipedia-Titel eines anderen Items dieses Themas" },
          sCodes: { text: "Codes", hover: "Die Aliase sind nur Codes, keine Namen" },
          sFramed: { text: "Zeile lila umrahmt", hover: "Die Zeile ist lila umrahmt" },
        },
        cosmetic: "Kosmetisch",
        cosmeticShort: "K",
      },
    },
    cosmetic: "Kosmetisch",
    cosmeticHint: "Auch die kosmetischen Markierungen zeigen: Korrekturen auf Wikidata, die an den Wortlisten nichts ändern",
    sortSubcases: "Unterfälle sortieren",
    sortSubcasesHint: "Eine sortierte Sprachspalte ordnet die Zellen jedes Falls auch nach ihren Unterfällen, in der Reihenfolge der Legende (die kosmetischen nur, solange sie gezeigt werden)",
    cellHover: {
      fields: { label: "Bezeichnung", mul: "mul", aliases: "Aliase", wiki: "Wikipedia" },
      none: { label: "keine Bezeichnung", mul: "keine „mul“-Bezeichnung", aliases: "keine Aliase", wiki: "keine Wikipedia-Seite" },
      notes: {
        M: "heisst wie „mul“, was die Listen für diese Sprache übernehmen",
        tilde: "der Titel weicht von „mul“ ab (zu prüfen)",
        tildeNoMul: "der Titel könnte als Bezeichnung dienen (zu prüfen)",
        redirect: "der Titel leitet nur auf eine andere Seite weiter (zu prüfen)",
        q: "gilt in dieser Sprache womöglich nicht, da keine Seite hier sie bestätigt (zu prüfen)",
        foreign: "in einer nicht-lateinischen Schrift, die diese Sprache nicht nutzt; die Zeile ist lila umrahmt",
        A: "ein Alias, aber keine Bezeichnung (zu prüfen)",
        mulUnfit: "kann hier nicht einspringen: das tut nur ein lateinisches „mul“, in einer Sprache mit lateinischer Schrift",
      },
      crossed: (name) => `der Name der Seite ist die Bezeichnung von ${name}, dessen eigene Seite anders heisst: Bezeichnungen oder Sitelinks vertauscht (zu beheben)`,
      aliasOther: (name) => `ein Alias ist die Bezeichnung von ${name}`,
      aliasOtherTitle: (name) => `ein Alias ist der Wikipedia-Titel von ${name}`,
    },
    foreignMulRow: (mul) => `Die „mul“-Bezeichnung „${mul}“ steht in einer Schrift, die die Sprachen mit lateinischer Schrift nicht nutzen.`,
    notesTitle: "Wie du mithelfen kannst",
    noteAdd: "Öffne einen Eintrag über die erste Spalte und ergänze, einmal angemeldet, jede fehlende Bezeichnung, bei der du dir sicher bist.",
    noteLabelLister: "Um eine gar nicht aufgeführte Sprache zu ergänzen, geh in deine [Wikidata-Einstellungen](https://www.wikidata.org/wiki/Special:Preferences#mw-prefsection-gadgets) und aktiviere im Tab \"Helferlein\" (\"Gadgets\") das {i}labelLister{/i}-Gadget; jeder Eintrag zeigt dann eine „Labels list“ (oben rechts unter Werkzeuge), die jeden Sprachcode annimmt.",
    noteProtected: "Manche Wikidata-Einträge sind geschützt und lassen sich nur mit einem Konto ändern, das mindestens vier Tage alt ist und 100 oder mehr Bearbeitungen hat.",
    noteStale: "Beachte, dass diese Tabelle aus einem manuellen Dump stammt; die hier gezeigte Abdeckung kann dem aktuellen Stand auf Wikidata daher um bis zu mehrere Wochen oder gar Monate hinterherhinken.",
    itemCount: (n) => `${n.toLocaleString("de")} Einträge`,
    uiOnly: "Nur UI-Sprachen",
    uiOnlyHint: "Die Rohdaten-Dumps decken bereits jede von skribbl.io unterstützte Sprache ab,{br}"+
                "plus ein paar weitere mit vielen Nutzenden.{br}"+
                "Die Daten unterstützen also schon jede geplante Sprache,{br}"+
                "während die Oberfläche von uns Maintainern gepflegt wird und daher natürlich deutlich hinterher hinkt.{br}"+
                "Zudem bringt es recht wenig, eine neue UI-Sprache einführen zu wollen,{br}"+
                "während es noch kaum Themen gibt, welche diese Sprache überhaupt abdecken.{br}"+
                "Aber je mehr mithelfen, desto früher werden neue Sprachen freigeschaltet!{br}"+
                "=> Schau hierzu gerne in den Contribution Guide unten!",
    variant: {
      label: "Variante:",
      primary: "primär",
      forms: { official: "offiziell", short: "kurz", old: "alt", shold: "alt kurz" },
      info: {
        primary: "„primär“: die Bezeichnung, der Name, auf dem die Listen aufbauen; die Zellen zeigen ihre Zustände.",
        official: "„offiziell“: die offiziellen Namen (P1448) ohne Endzeitpunkt; die Langform der Listen zeigt den kürzesten, der noch länger ist als der primäre, einen bevorzugten zuerst.",
        short: "„kurz“: die Kurznamen (P1813) ohne Endzeitpunkt, sonst ein Wikipedia-Titel, der kürzer ist als der primäre Name; die Listen zeigen den primären Namen, wo er darunter ist, sonst den längsten, der noch kürzer ist.",
        old: "„alt“: die offiziellen Namen mit Endzeitpunkt (P582), der jüngste zuerst.",
        shold: "„alt kurz“: die Kurznamen mit Endzeitpunkt, der jüngste zuerst.",
      },
      shared: (lang) => `Hier ist der offizielle Name der auf ${lang}, in jeder Sprache derselbe.`,
      scale: "Eine Zelle zählt die Werte ohne die missbilligten; ihre Farbe folgt denen, die die Form ausmachen, den bevorzugten, wo es welche gibt, bei den beendeten Namen der grössten Gruppe mit demselben Endzeitpunkt: 0 grau, 1 grün, 2 gelb, 3 orange, 4 und mehr rot.",
      clock: "⏱ (eine blaue Ecke): ein bevorzugter Wert mit Endzeitpunkt, ein Widerspruch, der auf Wikidata eine Korrektur wert ist.",
      allLangs: "alle",
      hover: {
        names: {
          official: { one: "Offizieller Name", many: "Offizielle Namen", none: "kein offizieller Name angegeben" },
          short: { one: "Kurzname", many: "Kurznamen", none: "kein Kurzname angegeben" },
          old: { one: "Früherer Name", many: "Frühere Namen", none: "kein früherer Name angegeben" },
          shold: { one: "Früherer Kurzname", many: "Frühere Kurznamen", none: "kein früherer Kurzname angegeben" },
        },
        preferred: "bevorzugt",
        deprecated: "missbilligt",
        from: (date) => `ab ${date}`,
        until: (date) => `bis ${date}`,
        title: "der Wikipedia-Titel springt ein",
        clock: "Ein bevorzugter Wert ist beendet: bevorzugt markiert den aktuellen, also gehört der Rang oder der Endzeitpunkt auf Wikidata korrigiert",
        colour: {
          preferred: (c, n) => `${n} Werte, ${c} bevorzugt: die Farbe zählt die bevorzugten`,
          none: (n) => `${n} Werte, keiner bevorzugt: die Farbe zählt alle`,
          ended: (c, n) => `${n} Werte, ${c} mit demselben Ende: die Farbe zählt diese`,
        },
      },
    },
    item: "Eintrag",
    numeric: {
      population: "Einwohner",
      area: "Fläche (km{smaller sup}2{/smaller sup})",
      users: "Nutzer",
      atomicNumber: "Ordnungszahl",
      wikipedias: "Wikipedias",
    },
    first: "Erste Seite",
    prev: "Vorherige Seite",
    next: "Nächste Seite",
    last: "Letzte Seite",
    pageParts: (current, total) => ["", `Seite ${current}`, ` / ${total}`],
    pageJumpHint: (numeric) =>
      numeric
        ? `Klick: zu einer Seite, einem (englischen) Eintragsnamen oder einem Wert in „${numeric}“ springen`
        : "Klick: zu einer Seite oder einem (englischen) Eintragsnamen springen",
    pageJumpInput: "Seite, Wert oder Eintragsname",
    pageNoNumeric: "Diese Tabelle hat keine Zahlenspalte.",
    loading: (topic) => `${topic} werden geladen…`,
    loadError: (topic, message) => `Abdeckung für ${topic} konnte nicht geladen werden: ${message}`,
  },
};
