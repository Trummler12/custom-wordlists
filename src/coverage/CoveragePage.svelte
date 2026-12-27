<script lang="ts">
  // The "Language Coverage" page (strand W1). Reads the topic/lang from the URL, loads its
  // data/coverage/<topic>.json, and renders which languages Wikidata has a label for, per
  // item — sortable by any column, paged, its chrome localized and switchable in place.
  import { COVERAGE_TOPICS, resolveRoute, type CoverageTopic } from "./route";
  import { categoryName, coverageTree, pageName, pagesOf, pathTo } from "./tree";
  import CoverageTree from "./CoverageTree.svelte";
  import { firstDir, sortItems, type SortKey, type SortState } from "./sort";
  import { placement } from "../components/shared/placement";
  import { nameLanding, numberLanding, parseJump } from "./jump";
  import { tick } from "svelte";
  import { plain } from "../locale/html/plain";
  import { FALLBACK_LANG, strings, UI_LANGS } from "../locale";
  import { loadManifest } from "../lib/data";
  import type { Manifest } from "../lib/types";
  import { PAGE_SIZE } from "../lib/_tunables";
  import Msg from "../locale/html/Msg.svelte";
  import { plainText } from "../locale/html/markup";
  import SiteFooter from "../components/layout/SiteFooter.svelte";

  import { type CoverageItem, foreignMul, hoverOf, signOf } from "./states";
  import { CASES, type Case } from "./legend";
  import { drawingOf, hasMarks } from "./marks";
  import CellMarks from "./CellMarks.svelte";
  import { caseCosmetic as cosmeticCase, countCases, mergeCombos, nested, type CaseCounts } from "./cases";
  import { cellOf, clockOf, scaleOf, SHARED, valueLine, type VariantCell, type VariantForm, type VariantItem, type Variants } from "./variants";
  interface Coverage {
    /** `variants`: the name forms the variant view offers (`shared`: the language of one
     *  every language shares), read before their file is loaded. */
    meta: { topic: string; numeric: string | null; langs: string[]; variants?: VariantForm[]; shared?: string };
    items: CoverageItem[];
  }

  const base = import.meta.env.BASE_URL;
  const route = resolveRoute(location.pathname, location.search, base);

  // The interface language: an explicit URL segment wins, else the reader's last choice
  // (persisted below, since the canonical URL drops the segment), else the content language,
  // else English — and switchable at runtime via the dropdown. Only the languages that have
  // a dictionary are offered; anything else falls through strings() to English anyway.
  const asUiLang = (l: string | null): string | null => (l && UI_LANGS.includes(l) ? l : null);
  const UILANG_KEY = "wordlists:coverageUiLang";
  const storedUiLang = (): string | null => {
    try {
      return asUiLang(localStorage.getItem(UILANG_KEY));
    } catch {
      return null; // private mode or storage disabled — fall through to the other sources
    }
  };
  let uiLang = $state(asUiLang(route.uiLang) ?? storedUiLang() ?? asUiLang(route.lang) ?? FALLBACK_LANG);
  // Remember the choice so a reload keeps it, rather than snapping back to the content language.
  $effect(() => {
    try {
      localStorage.setItem(UILANG_KEY, uiLang);
    } catch {
      // ignore — nothing depends on the write succeeding
    }
  });
  // The fallback language the reader chose in the app's 🌐 panel, for labels the interface
  // dictionary lacks. Read once: this page offers no control for it.
  const fallbackLang = (() => {
    try {
      return asUiLang(localStorage.getItem("wordlists:fallbackLang")) ?? FALLBACK_LANG;
    } catch {
      return FALLBACK_LANG;
    }
  })();
  const appUi = $derived(strings(uiLang, fallbackLang));
  const ui = $derived(appUi.coveragePage);
  const numLabel = (key: string): string => (ui.numeric as Record<string, string>)[key] ?? key;

  // Topic names come from the topic data, not a duplicated locale table (the "locale-like
  // data" rule): the manifest carries each topic's localized title, and the pages hang in
  // its category tree (tree.ts), named by their long titles.
  let manifest = $state.raw<Manifest | null>(null);
  let manifestError = $state<string | null>(null);
  loadManifest()
    .then((m) => (manifest = m))
    .catch((e) => (manifestError = e instanceof Error ? e.message : String(e)));
  const tree = $derived(manifest ? coverageTree(manifest.topics, COVERAGE_TOPICS) : null);
  const trail = $derived(tree && route.topic ? pathTo(tree, route.topic) : []);
  /** A page's name; the bare id until the manifest is in. */
  function topicTitle(topic: CoverageTopic, lang: string): string {
    const t = tree && [...pathTo(tree, topic).at(-1)?.topics ?? tree.topics].find((x) => x.id === topic);
    return t ? pageName(t, lang) : topic;
  }
  const topicName = $derived(route.topic ? topicTitle(route.topic, uiLang) : "");
  /** The topic menu's button: the page, the case count page, or a dash on the index. */
  const navLabel = $derived(route.topic ? topicName : route.cases ? plain(ui.cases.title) : "—");
  /** The current page's place in the tree: its categories, then itself. */
  const crumbs = $derived([...trail.map((c) => categoryName(c, manifest?.categories, uiLang)), topicName]);

  // The topic menu: a button with the current page's path, opening the tree below it, the
  // path to the current page unfolded; a press outside closes it, as the legend does.
  let navOpen = $state(false);
  let navBtn = $state<HTMLButtonElement>();
  const openPaths = $derived(new Set(trail.map((c) => c.path)));
  const closeNavOutside = (e: PointerEvent) => {
    if (navOpen && !(e.target as Element | null)?.closest?.(".topic-nav")) navOpen = false;
  };
  // Escape closes the open panel (the legend, the topic menu) and hands the focus back to
  // its button, as its ✕ does.
  const closeOnEscape = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    if (filterOpen) {
      filterOpen = false;
      filterBtn?.focus();
    } else if (legendOpen) closeLegend();
    else if (navOpen) {
      navOpen = false;
      navBtn?.focus();
    }
  };

  // The dropdown lists each UI language under its own name (endonym), computed once.
  const endonym = (code: string): string => {
    try {
      return new Intl.DisplayNames([code], { type: "language" }).of(code) ?? code;
    } catch {
      return code;
    }
  };
  const uiLangOptions = UI_LANGS.map((code) => ({ code, name: endonym(code) }));

  // The two-script Chinese tags are far longer than the other codes and skew the columns;
  // show a short badge in the header, the real code on hover (see the dotted underline).
  const SHORT_LANG: Record<string, string> = { "zh-Hans": "zs", "zh-Hant": "zt" };

  // Column headers carry the language's spelled-out name on hover, in the current UI
  // language (English the natural fallback), via the same CLDR source the main app uses.
  const langNamer = $derived.by(() => {
    try {
      return new Intl.DisplayNames([uiLang, "en"], { type: "language" });
    } catch {
      return new Intl.DisplayNames(["en"], { type: "language" });
    }
  });
  const langName = (code: string): string => {
    try {
      return langNamer.of(code) ?? code;
    } catch {
      return code;
    }
  };
  // A shortened zh tag shows its real code first, then the name on a second line.
  const langTitle = (lang: string): string => {
    if (!SHORT_LANG[lang]) return langName(lang);
    const name = langName(lang);
    return name.includes("(") ? `${lang}: ${name}` : `${lang} (${name})`;
  };

  // The interface language is applied but not shown: the shareable URL stays
  // <base>coverage/<topic>/<lang>. Drop any /<uiLang> segment or ?/ leftover once.
  if (route.topic || route.cases) {
    const canonical = `${base}coverage/${route.topic ?? "cases"}${route.lang ? `/${route.lang}` : ""}`;
    if (location.pathname !== canonical || location.search) history.replaceState(null, "", canonical);
  }

  // Raw, not deep: the dataset is only ever replaced, and a deep proxy over its thousands of
  // items made every read of a sort go through one (seconds on languages).
  let data = $state.raw<Coverage | null>(null);
  let error = $state<string | null>(null);

  // The URL's language starts "pre-clicked" (its gaps on top); with none, the default order
  // (fewest gaps first, see sort.ts) kicks in.
  let sort = $state<SortState>(route.lang ? { key: route.lang, dir: "desc" } : { key: null, dir: "desc" });
  let page = $state(0);


  const wikidata = (qid: string) => `https://www.wikidata.org/wiki/${qid}`;
  // A link to another page keeps the content language the reader came with (/coverage/<page>/<lang>).
  const topicHref = (t: string) => `${base}coverage/${t}${route.lang ? `/${route.lang}` : ""}`;
  // The legend: its own panel, open until its ✕, the core states first, then the special cases.
  let legendOpen = $state(false);
  // A press outside the button and its panel closes it, as the main app's panels do.
  const closeLegendOutside = (e: PointerEvent) => {
    if (legendOpen && !(e.target as Element | null)?.closest?.(".legend-host")) legendOpen = false;
  };
  let legendBtn = $state<HTMLButtonElement>();
  const closeLegend = () => {
    legendOpen = false;
    legendBtn?.focus();
  };
  let legendHeadH = $state(0);
  let mainEl = $state<HTMLElement>();
  const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  // The legend's cases (legend.ts): the core states, then the special cases, each with its
  // subcases under it while Details is on. A case is cosmetic when all its marks are.
  const caseCosmetic = cosmeticCase;
  const legendCases = (special: boolean) => CASES.filter((c) => !!c.special === special && (details || !c.parent));
  // A sample cell to draw a case's chip from, and its sign.
  const sample = (c: Case): CoverageItem => ({ qid: c.id, ...(c.miss ? { miss: ["x"] } : c.cell ? { c: { x: c.cell } } : {}) });

  // The legend's table view: per case, what label, `mul`, Wikipedia and the special column
  // say; the special column also says "Cosmetic".
  const COLUMNS = ["cell", "label", "mul", "wiki", "special"] as const;
  function specialText(c: Case): { text: string; hover: string } | null {
    const t = ui.legend.table;
    const own = c.cond[3] ? t.conds[c.cond[3]] : null;
    if (!caseCosmetic(c)) return own;
    if (!own) return { text: t.cosmetic, hover: plain(ui.cosmeticHint) };
    return { text: `${t.cosmeticShort}, ${own.text}`, hover: `${t.cosmetic}; ${own.hover}` };
  }

  // Which marks the table shows: the cosmetic ones only while the box is on. Remembered per
  // viewer, as the legend's view and Details are.
  const COSMETIC_KEY = "wordlists:coverageCosmetic";
  const SUBCASES_KEY = "wordlists:coverageSortSubcases";
  const DETAILS_KEY = "wordlists:coverageLegendDetails";
  const readFlag = (key: string): boolean => {
    try {
      return localStorage.getItem(key) === "1";
    } catch {
      return false;
    }
  };
  const writeFlag = (key: string, on: boolean) => {
    try {
      localStorage.setItem(key, on ? "1" : "0");
    } catch {
      /* storage blocked: the choice lasts for this visit */
    }
  };
  let cosmetic = $state(readFlag(COSMETIC_KEY));
  let details = $state(readFlag(DETAILS_KEY));
  $effect(() => writeFlag(COSMETIC_KEY, cosmetic));
  // "Sort subcases": a sorted language column orders its states by their subcases too.
  let sortSubcases = $state(readFlag(SUBCASES_KEY));
  $effect(() => writeFlag(SUBCASES_KEY, sortSubcases));
  $effect(() => writeFlag(DETAILS_KEY, details));

  // Which view the legend opens in, remembered per viewer; the text stays the default.
  const LEGEND_VIEW_KEY = "wordlists:coverageLegendTable";
  let legendTable = $state(
    (() => {
      try {
        return localStorage.getItem(LEGEND_VIEW_KEY) === "1";
      } catch {
        return false;
      }
    })(),
  );
  function setLegendTable(on: boolean) {
    legendTable = on;
    try {
      localStorage.setItem(LEGEND_VIEW_KEY, on ? "1" : "0");
    } catch {
      /* storage blocked: the choice lasts for this visit */
    }
  }

  // The name's hover: the full name (the cell may cut it off), and on a row framed for its
  // non-Latin `mul` label, why.
  const nameHover = (item: CoverageItem) => {
    const name = item.name ?? item.qid;
    return foreignMul(item) ? `${name}\n${plain(ui.foreignMulRow(item.mul ?? ""))}` : name;
  };

  // A cell's hover: the language, then the fields its case involves (states.ts), each as
  // "Label: …" or "- no label" with what is wrong with it below; on a row framed for its
  // non-Latin `mul`, why.
  const nameOf = $derived(new Map((data?.items ?? []).map((it) => [it.qid, it.name ?? it.qid])));
  function cellHover(item: CoverageItem, lang: string): string {
    const h = ui.cellHover;
    const lines = [langTitle(lang)];
    const named = (qid: string) => nameOf.get(qid) ?? qid;
    for (const f of hoverOf(item, lang)) {
      lines.push(f.value === undefined ? `- ${h.none[f.kind]}` : `${h.fields[f.kind]}: ${f.value}`);
      for (const n of f.notes) {
        const text =
          n.id === "crossed"
            ? h.crossed(named(n.other!))
            : n.id === "aliasOther"
              ? h.aliasOther(named(n.other!))
              : n.id === "aliasOtherTitle"
                ? h.aliasOtherTitle(named(n.other!))
                : n.own
                  ? h.notes[n.id as keyof typeof h.notes]
                  : plain(ui.legend.cases[n.id]);
        lines.push(`- ${text}${n.cosmetic ? ` ${plain(ui.legend.cosmetic)}` : ""}`);
      }
    }
    if (foreignMul(item) && item.c?.[lang]?.s !== "¿") lines.push(plain(ui.foreignMulRow(item.mul ?? "")));
    return lines.join("\n");
  }

  // Clicking a header sorts by it: a new column takes its natural first direction, the
  // active one flips. Any re-sort returns to the first page.
  function sortBy(key: SortKey) {
    sort = sort.key === key ? { key, dir: sort.dir === "asc" ? "desc" : "asc" } : { key, dir: firstDir(key) };
    page = 0;
  }
  const arrow = (key: SortKey) => (sort.key !== key ? "" : sort.dir === "asc" ? " ▲" : " ▼");

  // The pager's "Page n / m" is also a jump field. A page number in range goes there and
  // leaves the order alone; any other number is a value of the numeric column (sorted
  // largest first), anything else an entry name (sorted A→Z) — and the table lands
  // where it would sort, with that row flashed.
  let jumping = $state(false);
  let jumpText = $state("");
  let jumpError = $state(false);
  let landed = $state<string | null>(null);
  let errorTimer: ReturnType<typeof setTimeout> | undefined;
  let landTimer: ReturnType<typeof setTimeout> | undefined;
  // The field takes the place of the "Page 3" it replaces, at exactly that width: wide
  // enough for nearly anything typed, and the pager around it doesn't move.
  let currentEl = $state<HTMLElement>();
  let jumpWidth = $state("");
  const pageLabel = $derived.by(() => {
    const [before, current, after] = ui.pageParts(page + 1, pageCount);
    const no = String(page + 1);
    return { before, current, after, no, at: current.indexOf(no) };
  });

  function startJump() {
    jumpWidth = currentEl ? `${currentEl.getBoundingClientRect().width}px` : "";
    jumpText = String(page + 1);
    jumpError = false;
    jumping = true;
  }
  function stopJump() {
    jumping = false;
    jumpError = false;
    clearTimeout(errorTimer);
  }
  function land(index: number) {
    page = Math.floor(index / PAGE_SIZE);
    landed = sorted[index]?.qid ?? null;
    clearTimeout(landTimer);
    landTimer = setTimeout(() => (landed = null), 2000);
    void tick().then(() => document.querySelector("tr.landed")?.scrollIntoView({ block: "center" }));
  }
  function commitJump() {
    const target = parseJump(jumpText);
    if (!target || !data) return stopJump();
    if (target.kind === "number" && target.value >= 1 && target.value <= pageCount) {
      page = target.value - 1;
      return stopJump();
    }
    if (target.kind === "number" && !data.meta.numeric) {
      // Nothing to read the number against: say so on the field for a moment.
      jumpError = true;
      clearTimeout(errorTimer);
      errorTimer = setTimeout(() => (jumpError = false), 3000);
      return;
    }
    stopJump();
    if (target.kind === "number") {
      sort = { key: "num", dir: "desc" };
      land(numberLanding(sorted, target.value));
    } else {
      sort = { key: "name", dir: "asc" };
      land(nameLanding(sorted, target.text));
    }
  }
  function jumpKey(e: KeyboardEvent) {
    if (e.key === "Enter") commitJump();
    else if (e.key === "Escape") stopJump();
  }
  function focusSelect(node: HTMLInputElement) {
    node.focus();
    node.select();
  }

  // The language columns group the official languages (UI_LANGS) to the left and the rest
  // after — a stable partition, so each side keeps the dump's order and `en` stays leftmost.
  // The list is always complete: "UI languages only" dims the non-official columns (see
  // `.dim`) rather than removing them, so the table's width stays constant (the width cap
  // relies on it) and toggling shifts nothing. A divider marks the boundary.
  let uiOnly = $state(false);
  const isOfficial = (l: string): boolean => UI_LANGS.includes(l);
  const officialLangs = $derived((data?.meta.langs ?? []).filter(isOfficial));
  const otherLangs = $derived((data?.meta.langs ?? []).filter((l) => !isOfficial(l)));
  const displayLangs = $derived([...officialLangs, ...otherLangs]);
  const dividerLang = $derived(otherLangs.length ? officialLangs[officialLangs.length - 1] : null);

  // The variant view: "primary" is the label states; a form loads its file on first pick and
  // swaps the cells for its counts (variants.ts). A form every language shares shows as one
  // column. Until the file is in, the table stays as it was.
  let variant = $state<"primary" | VariantForm>("primary");
  let variants = $state.raw<Variants | null>(null);
  let variantError = $state<string | null>(null);
  const variantOn = $derived(variant !== "primary" && !!variants);
  const variantByQid = $derived(new Map<string, VariantItem>((variants?.items ?? []).map((it) => [it.qid, it])));
  const vcell = (item: CoverageItem, lang: string): VariantCell =>
    cellOf(variantByQid.get(item.qid), lang, variant === "primary" ? "official" : variant);
  const cols = $derived(variantOn && data?.meta.shared ? [SHARED] : displayLangs);
  async function pickVariant(v: "primary" | VariantForm) {
    variant = v;
    variantError = null;
    page = 0;
    if (v === "primary" || variants || !route.topic) return;
    try {
      const res = await fetch(`${base}data/coverage/${route.topic}.variants.json`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      variants = (await res.json()) as Variants;
    } catch (e) {
      variantError = e instanceof Error ? e.message : String(e);
      variant = "primary";
    }
  }
  const variantInfo = $derived.by(() => {
    const t = ui.variant;
    const forms = data?.meta.variants ?? [];
    const lines = [t.info.primary, ...forms.map((f) => t.info[f])];
    if (data?.meta.shared) lines.push(t.shared(langName(data.meta.shared)));
    return [...lines, "", t.scale, t.clock].map((l) => plain(l)).join("\n");
  });
  // The cell's values under the form's name (one value on its line, several as a list, none
  // as the "- no …" line the label hover uses), then, where there are values, whether the
  // language has a label at all, as in the label states' hover. The shared column stands for
  // every language, so it has no one label to name.
  function variantHover(item: CoverageItem, lang: string, cell: VariantCell): string {
    const h = ui.variant.hover;
    const names = h.names[variant === "primary" ? "official" : variant];
    const head = lang === SHARED ? plain(ui.variant.allLangs) : langTitle(lang);
    const vals = cell.values.map((v) => plain(valueLine(v, h)));
    if (!vals.length) return [head, `- ${plain(names.none)}`].join("\n");
    const lines = vals.length === 1 ? [head, `${plain(names.one)}: ${vals[0]}`] : [head, `${plain(names.many)}:`, ...vals.map((v) => `- ${v}`)];
    if (variant !== "primary" && clockOf(variantByQid.get(item.qid), lang, variant)) lines.push(`⏱ ${plain(ui.variant.hover.clock)}`);
    // Several values: why the colour follows the number it does (variants.ts, variantCell).
    if (cell.n > 1) {
      const preferredN = cell.values.filter((v) => v.r === "+").length;
      const ended = variant === "old" || variant === "shold";
      lines.push(plain(ended ? h.colour.ended(cell.c, cell.n) : preferredN ? h.colour.preferred(cell.c, cell.n) : h.colour.none(cell.n)));
    }
    if (lang !== SHARED) {
      const label = hoverOf(item, lang).find((f) => f.kind === "label")?.value;
      lines.push(label === undefined ? `- ${plain(ui.cellHover.none.label)}` : `${plain(ui.cellHover.fields.label)}: ${label}`);
    }
    return lines.join("\n");
  }

  const sorted = $derived(
    data ? sortItems(data.items, sort, variantOn ? { variants: { langs: cols, cell: vcell } } : sortSubcases ? { subcases: { cosmetic } } : {}) : [],
  );
  const pageCount = $derived(Math.max(1, Math.ceil(sorted.length / PAGE_SIZE)));
  const pageItems = $derived(sorted.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE));

  async function load(topic: CoverageTopic) {
    try {
      const res = await fetch(`${base}data/coverage/${topic}.json`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      data = (await res.json()) as Coverage;
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    }
  }

  if (route.topic) void load(route.topic);

  // The case count page (cases.ts): every topic's coverage file, each column filled in as
  // its file arrives. The links to it keep the content language, as the topic links do.
  const casesHref = `${base}coverage/cases${route.lang ? `/${route.lang}` : ""}`;
  let caseCounts = $state.raw<Record<string, CaseCounts>>({});
  let caseErrors = $state.raw<Record<string, string>>({});
  let caseView = $state<"case" | "combo">("case");
  let subMode = $state<"off" | "on" | "both">("both");
  async function loadCases() {
    await Promise.all(
      COVERAGE_TOPICS.map(async (t) => {
        try {
          const res = await fetch(`${base}data/coverage/${t}.json`);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const d = (await res.json()) as Coverage;
          caseCounts = { ...caseCounts, [t]: countCases(d.meta.langs, d.items) };
        } catch (e) {
          caseErrors = { ...caseErrors, [t]: e instanceof Error ? e.message : String(e) };
        }
      }),
    );
  }
  if (route.cases) void loadCases();
  const fmt = $derived(new Intl.NumberFormat(uiLang));
  const pct = $derived(new Intl.NumberFormat(uiLang, { style: "percent", maximumFractionDigits: 1 }));
  const cosmeticKey = $derived(cosmetic ? "on" : "off");
  const allCells = $derived(COVERAGE_TOPICS.reduce((a, t) => a + (caseCounts[t]?.cells ?? 0), 0));
  // The columns: the pages in the topic tree's order, grouped by their top category. A group
  // can be hidden, remembered per viewer; "All" then shows the shown topics' count before
  // its own, so both stay in view.
  const HIDDEN_KEY = "wordlists:coverageCasesHidden";
  const readHidden = (): string[] => {
    try {
      const v: unknown = JSON.parse(localStorage.getItem(HIDDEN_KEY) ?? "[]");
      return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
    } catch {
      return [];
    }
  };
  let hiddenGroups = $state<string[]>(readHidden());
  // The case texts' column, off for a reader who knows the signs; remembered like the groups.
  const TEXT_KEY = "wordlists:coverageCasesText";
  const readShowText = (): boolean => {
    try {
      return localStorage.getItem(TEXT_KEY) !== "off";
    } catch {
      return true;
    }
  };
  let showText = $state(readShowText());
  $effect(() => {
    try {
      localStorage.setItem(TEXT_KEY, showText ? "on" : "off");
    } catch {
      /* storage blocked: the choice lasts for this visit */
    }
  });
  function showGroup(path: string, shown: boolean) {
    hiddenGroups = shown ? hiddenGroups.filter((p) => p !== path) : [...hiddenGroups, path];
    try {
      localStorage.setItem(HIDDEN_KEY, JSON.stringify(hiddenGroups));
    } catch {
      /* storage blocked: the choice lasts for this visit */
    }
  }
  interface CaseGroup {
    path: string;
    name: string;
    pages: string[];
  }
  const caseGroups = $derived.by((): CaseGroup[] => {
    if (!tree) return [{ path: "", name: "", pages: [...COVERAGE_TOPICS] }];
    const groups = tree.children.map((c) => ({ path: c.path, name: categoryName(c, manifest?.categories, uiLang), pages: pagesOf(c) }));
    return tree.topics.length ? [{ path: "", name: "", pages: tree.topics.map((t) => t.id) }, ...groups] : groups;
  });
  const shownGroups = $derived(caseGroups.filter((g) => g.pages.length && !hiddenGroups.includes(g.path)));
  const shownTopics = $derived(shownGroups.flatMap((g) => g.pages));
  const groupStart = $derived(new Set(shownGroups.map((g) => g.pages[0])));
  const partial = $derived(shownTopics.length < COVERAGE_TOPICS.length);
  let groupRowH = $state(0);
  // The filter: a button with a panel of the top categories, so the bar stays one line
  // however many categories come; it closes as the legend does.
  let filterOpen = $state(false);
  let filterBtn = $state<HTMLButtonElement>();
  const closeFilterOutside = (e: PointerEvent) => {
    if (filterOpen && !(e.target as Element | null)?.closest?.(".filter-host")) filterOpen = false;
  };
  /** The case texts' column as narrow as lets every text fit in `TEXT_LINES` lines (a few
   *  texts are long enough that two would make it wide): each text's narrowest such width,
   *  found by halving, the widest of them wins. Measured on the cases only, again when their texts change; the
   *  combinations keep that width, since their joined texts would ask for far more. */
  const TEXT_LINES = 3;
  function fitLines(table: HTMLTableElement, deps: [view: string, ...rest: unknown[]]) {
    let view = deps[0];
    const fit = () => {
      if (view !== "case") return;
      const cells = [...table.querySelectorAll<HTMLElement>("tbody td.case-text")];
      if (!cells.length) return;
      const probe = document.createElement("div");
      probe.style.cssText = "position:absolute;visibility:hidden;left:-9999px;top:0;white-space:normal";
      document.body.append(probe);
      probe.style.font = getComputedStyle(cells[0]).font;
      probe.textContent = "x";
      const line = probe.getBoundingClientRect().height;
      let need = 0;
      for (const td of cells) {
        const cs = getComputedStyle(td);
        const pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
        probe.innerHTML = td.innerHTML;
        probe.style.width = "max-content";
        let hi = probe.getBoundingClientRect().width;
        if (hi + pad <= need) continue;
        let lo = 0;
        while (hi - lo > 1) {
          const mid = (lo + hi) / 2;
          probe.style.width = `${mid}px`;
          if (probe.getBoundingClientRect().height <= TEXT_LINES * line + 1) hi = mid;
          else lo = mid;
        }
        need = Math.max(need, hi + pad);
      }
      probe.remove();
      table.style.setProperty("--case-text-w", `${Math.ceil(need)}px`);
    };
    fit();
    return {
      update: (next: [view: string, ...rest: unknown[]]) => {
        view = next[0];
        requestAnimationFrame(fit);
      },
    };
  }
  const selHint = $derived(plain(ui.cases.selHint));
  const ownCellsHint = $derived(plain(ui.cases.ownCells));
  const ownShortText = $derived(plain(ui.cases.ownShort));
  const sumOver = (ts: readonly string[], f: (t: string) => number): number => ts.reduce((a, t) => a + (caseCounts[t] ? f(t) : 0), 0);
  // Cosmetic cases only while the box shows them.
  const caseRows = $derived(CASES.filter((c) => (subMode !== "off" || !c.parent) && (cosmetic || !caseCosmetic(c))));
  // A combination names each case once: a subcase of "✓" or "w" says what its case says. The
  // other base cases stay, as their subcases leave the state unsaid ("A": no label at all).
  const caseById = new Map(CASES.map((c) => [c.id, c]));
  const SAID_BY_SUBCASE = new Set(["check", "w"]);
  const comboText = (ids: string[]): string =>
    ids
      .filter((id) => !SAID_BY_SUBCASE.has(id) || !ids.some((o) => caseById.get(o)?.parent === id && nested(caseById.get(o)!)))
      .map((id) => plain(ui.legend.cases[id] ?? id))
      .join(" + ");
  /** Whether "both" splits a base case: it has refining subcases, the cosmetic ones only
   *  while shown. The others (a label in another script under "¿") are cells of their own. */
  const splits = (c: Case): boolean =>
    subMode === "both" && !c.parent && CASES.some((s) => s.parent === c.id && nested(s) && (cosmetic || !caseCosmetic(s)));
  const comboRows = $derived(caseView === "combo" ? mergeCombos(COVERAGE_TOPICS.map((t) => caseCounts[t]?.combos[cosmeticKey] ?? [])) : []);
  const shareText = (n: number, cells: number): string => plain(ui.cases.share(pct.format(cells ? n / cells : 0), fmt.format(cells)));

</script>

<svelte:window
  onpointerdown={(e) => {
    closeLegendOutside(e);
    closeNavOutside(e);
    closeFilterOutside(e);
  }}
  onkeydown={closeOnEscape}
/>

<header>
  <a class="home" href={base}>← <Msg text={ui.home} /></a>
  <div class="controls">
    <!-- Captions, not <label>s: a label hands its hover to the dropdown, which then
         lights up under a pointer that can't open it. -->
    <span class="control topic-nav"
      ><span id="coverage-topic-label"><Msg text={ui.topicLabel} /></span>
      <button
        bind:this={navBtn}
        type="button"
        class="nav-btn"
        aria-labelledby="coverage-topic-label"
        aria-expanded={navOpen}
        aria-controls="coverage-topic-tree"
        title={crumbs.join(" › ")}
        onclick={() => (navOpen = !navOpen)}>{navLabel} ▾</button
      >
      {#if navOpen && tree}
        <div
          id="coverage-topic-tree"
          class="nav-panel"
          use:placement={{ trigger: navBtn, horizontal: "trigger-right", vertical: "below" }}
        >
          <CoverageTree node={tree} categories={manifest?.categories} lang={uiLang} current={route.topic} open={(p) => openPaths.has(p)} href={topicHref} />
          <!-- The whole tree unfolded, laid out but zero tall and unseen: it holds the menu at
               the width its widest branch needs in this language, so unfolding one doesn't
               make the menu jump. -->
          <div class="nav-sizer" aria-hidden="true" inert>
            <CoverageTree node={tree} categories={manifest?.categories} lang={uiLang} current={null} open={() => true} href={topicHref} />
          </div>
        </div>
      {/if}</span
    >
    <span class="control uilang"
      ><span aria-hidden="true">🌐</span>
      <select bind:value={uiLang} aria-label={plain(ui.uiLanguage)}>
        {#each uiLangOptions as opt}<option value={opt.code}>{opt.name}</option>{/each}
      </select></span
    >
  </div>
</header>

{#snippet chipOf(it: CoverageItem, missing: boolean)}
  {@const cell = it.c?.x}
  {@const d = drawingOf(cell, missing, true)}
  <span class="cell chip fill-{d.fill}">{#if hasMarks(cell, true)}<CellMarks {d} />{/if}<span class="sign">{signOf(it, "x")}</span></span>
{/snippet}

<!-- A count: "–" for none; under "both" its plain cells, its total in brackets below where
     they differ; with topics hidden the shown topics' count first, greyed. -->
{#snippet countCell(total: number, plainN?: number, sel?: number, selPlain?: number)}
  {#if total === 0}–
  {:else}
    {@const first = plainN ?? total}
    <span class="count-line">{#if sel !== undefined}<span class="sel">{fmt.format(selPlain ?? sel)}/</span>{/if}{fmt.format(first)}</span>
    {#if plainN !== undefined && plainN !== total}<span class="count-line total">({#if sel !== undefined}<span class="sel">{fmt.format(sel)}/</span>{/if}{fmt.format(total)})</span>{/if}
  {/if}
{/snippet}

{#snippet countRow(chipItem: CoverageItem, missing: boolean, text: string, sub: boolean, count: (t: string) => number, plainOf?: (t: string) => number, own = false)}
  {@const total = sumOver(COVERAGE_TOPICS, count)}
  <tr class:sub>
    <!-- The text as the cell's hover too, so the column can go. -->
    <td class="chip-cell" title={own ? `${text} (${ownShortText}): ${ownCellsHint}` : text}>{@render chipOf(chipItem, missing)}</td>
    {#if showText}
      <td class="case-text" title={own ? ownCellsHint : undefined}
        ><span class="case-text-in">{text}{#if own}{" "}<span class="own-cells">({ownShortText})</span>{/if}</span></td
      >
    {/if}
    <td class="num all" title={total ? shareText(total, allCells) : ""}>
      {@render countCell(
        total,
        plainOf ? sumOver(COVERAGE_TOPICS, plainOf) : undefined,
        partial ? sumOver(shownTopics, count) : undefined,
        partial && plainOf ? sumOver(shownTopics, plainOf) : undefined,
      )}
    </td>
    {#each shownTopics as t (t)}
      {@const tc = caseCounts[t]}
      <td class="num" class:group-start={groupStart.has(t)}>
        {#if !tc}<span title={caseErrors[t] ?? ""}>{#if caseErrors[t]}!{:else}{plain(ui.cases.loading)}{/if}</span>
        {:else if count(t) === 0}–
        {:else}<a href={topicHref(t)} title={shareText(count(t), tc.cells)}>{@render countCell(count(t), plainOf?.(t))}</a>{/if}
      </td>
    {/each}
  </tr>
{/snippet}

{#if route.cases}
  <main class="cases">
    <h1><Msg text={ui.title} /> — <Msg text={ui.cases.title} /></h1>
    <p class="lead"><Msg text={ui.cases.lead} /></p>
    <div class="bar">
      <span class="bar-left">
        <span class="control"
          ><span id="cases-view-label"><Msg text={ui.cases.view} /></span>
          <select aria-labelledby="cases-view-label" bind:value={caseView}>
            <option value="case">{plain(ui.cases.byCase)}</option>
            <option value="combo">{plain(ui.cases.byCombo)}</option>
          </select></span
        >
        {#if caseView === "case"}
          <span class="control" title={plain(ui.cases.plainHint)}
            ><span id="cases-sub-label"><Msg text={ui.cases.subcases} /></span>
            <select aria-labelledby="cases-sub-label" bind:value={subMode}>
              <option value="off">{plain(ui.cases.subOff)}</option>
              <option value="on">{plain(ui.cases.subOn)}</option>
              <option value="both">{plain(ui.cases.subBoth)}</option>
            </select></span
          >
        {/if}
        {#if caseGroups.some((g) => g.path)}
          {@const hidden = caseGroups.filter((g) => g.path && hiddenGroups.includes(g.path)).length}
          <span class="filter-host">
            <button bind:this={filterBtn} type="button" aria-expanded={filterOpen} aria-controls="cases-filter" onclick={() => (filterOpen = !filterOpen)}
              >{plain(ui.cases.filter)}{#if hidden}{" "}({hidden}){/if} ▾</button
            >
            {#if filterOpen}
              <div id="cases-filter" class="filter-panel" use:placement={{ trigger: filterBtn, horizontal: "trigger-right", vertical: "below" }}>
                <strong><Msg text={ui.cases.topics} /></strong>
                {#each caseGroups.filter((g) => g.path) as g (g.path)}
                  <!-- The last category shown stays: a table of no topics only counts nothing. -->
                  <label class="group-toggle"
                    ><input
                      type="checkbox"
                      checked={!hiddenGroups.includes(g.path)}
                      disabled={shownGroups.length === 1 && shownGroups[0].path === g.path}
                      onchange={(e) => showGroup(g.path, e.currentTarget.checked)}
                    />{g.name}</label
                  >
                {/each}
              </div>
            {/if}
          </span>
        {/if}
      </span>
      <span class="case-boxes">
        <label class="uionly" title={plain(ui.cases.descriptionHint)}>
          <input type="checkbox" bind:checked={showText} />
          <div class="uionly-text"><Msg text={ui.cases.description} /></div>
        </label>
        <label class="uionly" title={plain(ui.cosmeticHint)}>
          <input type="checkbox" bind:checked={cosmetic} />
          <div class="uionly-text"><Msg text={ui.cosmetic} /></div>
        </label>
      </span>
    </div>
    <div class="case-scroll" style:--group-row-h={`${groupRowH}px`}>
    <table class="case-table" class:no-text={!showText} use:fitLines={[caseView, subMode, cosmetic, uiLang, showText]}>
      <thead>
        <tr bind:clientHeight={groupRowH}>
          <th rowspan="2" class="chip-cell">{plain(ui.cases.cell)}</th>
          {#if showText}<th rowspan="2" class="case-text">{plain(ui.cases.case)}</th>{/if}
          <th rowspan="2" class="num all" title={partial ? selHint : undefined}>{plain(ui.cases.all)}</th>
          {#each shownGroups as g (g.path)}<th colspan={g.pages.length} class="group group-start">{g.name}</th>{/each}
        </tr>
        <tr class="topic-row">
          {#each shownTopics as t (t)}<th class="num" class:group-start={groupStart.has(t)}><a href={topicHref(t)}>{topicTitle(t, uiLang)}</a></th>{/each}
        </tr>
      </thead>
      <tbody>
        {#if caseView === "case"}
          {#each caseRows as c (c.id)}
            {@render countRow(
              sample(c),
              !!c.miss,
              plain(ui.legend.cases[c.id]) + (caseCosmetic(c) ? ` ${plain(ui.legend.cosmetic)}` : ""),
              !!c.parent,
              (t) => caseCounts[t].byCase[c.id],
              splits(c) ? (t) => caseCounts[t].plain[cosmeticKey][c.id] : undefined,
              !!c.parent && !nested(c),
            )}
          {/each}
        {:else}
          {#each comboRows as row (row.combo.key)}
            {@render countRow(
              { qid: row.combo.key, ...(row.combo.missing ? { miss: ["x"] } : { c: { x: row.combo.cell! } }) },
              row.combo.missing,
              comboText(row.combo.cases),
              false,
              (t) => row.counts[COVERAGE_TOPICS.indexOf(t)],
            )}
          {/each}
        {/if}
      </tbody>
    </table>
    </div>
  </main>
{:else if !route.topic}
  <main class="index">
    <h1><Msg text={ui.title} /></h1>
    <p><Msg text={ui.intro} /></p>
    <p><a href={casesHref}><Msg text={ui.cases.link} /></a></p>
    {#if tree}
      <div class="cov-tree-root">
        <CoverageTree node={tree} categories={manifest?.categories} lang={uiLang} current={null} open={() => true} href={topicHref} />
      </div>
    {:else if manifestError}
      <!-- Without the manifest there is no tree: the pages by id, so they stay reachable. -->
      <p class="error" role="alert"><Msg text={appUi.tree.loadError(manifestError)} /></p>
      <ul>
        {#each COVERAGE_TOPICS as t (t)}<li><a href={topicHref(t)}>{t}</a></li>{/each}
      </ul>
    {/if}
  </main>
{:else if error}
  <main><p class="error"><Msg text={ui.loadError(topicName, error)} /></p></main>
{:else if !data}
  <main><p><Msg text={ui.loading(topicName)} /></p></main>
{:else}
  <!-- The width follows all language columns, also in a variant view of one shared column,
       so the bar above keeps its place. -->
  <div class="wrap" style:--lang-count={displayLangs.length}>
  <main bind:this={mainEl}>
    <h1><Msg text={ui.title} /> — {topicName}</h1>
    <p class="lead"><Msg text={ui.lead} /></p>
    <details class="notes">
      <summary><Msg text={ui.notesTitle} /></summary>
      <ul>
        <li><Msg text={ui.noteAdd} /></li>
        <li><Msg text={ui.noteLabelLister} /></li>
        <li><Msg text={ui.noteProtected} /></li>
        <li><Msg text={ui.noteStale} /></li>
      </ul>
    </details>
    <div class="bar">
      <span class="count"><Msg text={ui.itemCount(data.items.length)} /></span>
      {#if data.meta.variants?.length}
        <!-- A caption, not a <label>, as with the topic menu: a label hands its hover on. -->
        <span class="control variant"
          ><span id="coverage-variant-label"><Msg text={ui.variant.label} /></span>
          <select aria-labelledby="coverage-variant-label" value={variant} onchange={(e) => pickVariant(e.currentTarget.value as "primary" | VariantForm)}>
            <option value="primary">{plain(ui.variant.primary)}</option>
            {#each data.meta.variants as f (f)}<option value={f}>{plain(ui.variant.forms[f])}</option>{/each}
          </select>
          <span class="variant-info" title={variantInfo} aria-label={variantInfo}>ℹ️</span>
          {#if variantError}<span class="error" role="alert">{variantError}</span>{/if}</span
        >
      {/if}
      <div class="legend-host" class:gone={variantOn}>
        <button bind:this={legendBtn} type="button" class="legend-btn" aria-expanded={legendOpen} aria-controls="coverage-legend" onclick={() => (legendOpen = !legendOpen)}
          >{plain(ui.legend.button)}</button
        >
        {#if legendOpen}
          <!-- Placed by the main app's panel rules: framed by the page's column, towards the side
               with more room, at most half the viewport tall and scrolling inside. -->
          <div
            id="coverage-legend"
            class="legend-panel"
            role="dialog"
            aria-label={plain(ui.legend.heading)}
            style:--legend-head-h={`${legendHeadH}px`}
            use:placement={{ trigger: legendBtn, frame: mainEl, horizontal: "frame-left", vertical: "more-room", maxWidth: 36 * rem() }}
          >
            <div class="legend-head" bind:clientHeight={legendHeadH}>
              <strong><Msg text={ui.legend.heading} /></strong>
              <span class="legend-toggles">
                <label class="legend-toggle"><input type="checkbox" checked={legendTable} onchange={(e) => setLegendTable(e.currentTarget.checked)} />{plain(ui.legend.table.toggle)}</label>
                <label class="legend-toggle"><input type="checkbox" bind:checked={details} />{plain(ui.legend.details)}</label>
              </span>
              <button type="button" class="legend-close" aria-label={plain(ui.legend.close)} title={plain(ui.legend.close)} onclick={closeLegend}>✕</button>
            </div>
            <p class="legend-mul"><Msg text={ui.legend.mul} /> <Msg text={ui.legend.corners} /></p>
            {#snippet chip(c: Case)}
              {@const it = sample(c)}
              {@const cell = it.c?.x}
              {@const d = drawingOf(cell, !!c.miss, true)}
              <span class="cell chip fill-{d.fill}">{#if hasMarks(cell, true)}<CellMarks {d} />{/if}<span class="sign">{signOf(it, "x")}</span></span>
            {/snippet}
            {#if legendTable}
              {@const t = ui.legend.table}
              <table class="legend-table">
                <thead>
                  <tr>
                    {#each COLUMNS as col (col)}<th>{plain(t.columns[col])}</th>{/each}
                  </tr>
                </thead>
                {#each [false, true] as special (special)}
                  <tbody class:special>
                    {#each legendCases(special) as c (c.id)}
                      {@const sp = specialText(c)}
                      <tr class:sub={!!c.parent} class:muted={caseCosmetic(c) && !cosmetic}>
                        <td class="chip-cell" title={plain(ui.legend.cases[c.id])}>{@render chip(c)}</td>
                        {#each c.cond.slice(0, 3) as k, ci (ci)}
                          <td class:any={k === "any"} title={plain(t.conds[k!].hover)}>{t.conds[k!].text}</td>
                        {/each}
                        <td class="special-col" title={sp?.hover ?? ""}>{sp?.text ?? ""}</td>
                      </tr>
                    {/each}
                  </tbody>
                {/each}
              </table>
            {:else}
              {#each [false, true] as special (special)}
                {#if special}<strong><Msg text={ui.legend.special} /></strong>{/if}
                <ul>
                  {#each legendCases(special) as c (c.id)}
                    <li class:sub={!!c.parent} class:muted={caseCosmetic(c) && !cosmetic}>
                      {@render chip(c)}<span
                        ><Msg text={ui.legend.cases[c.id]} />{#if caseCosmetic(c)}{" "}{plain(ui.legend.cosmetic)}{/if}{#if c.id === "check" && !details}{" "}{plain(ui.legend.detailsHint)}{/if}{#if c.parent && !nested(c)}{" "}<span
                            class="own-cells"
                            title={ownCellsHint}>({plain(ui.cases.ownShort)})</span
                          >{/if}</span
                      >
                    </li>
                  {/each}
                </ul>
                {#if !special}<p><Msg text={ui.legend.action} /></p>{/if}
              {/each}
            {/if}
            <p class="legend-more"><a href={casesHref}><Msg text={ui.cases.link} /></a></p>
          </div>
        {/if}
      </div>
      <div class="bar-right">
        <label class="uionly" class:gone={variantOn} title={plain(ui.cosmeticHint)}>
          <input type="checkbox" bind:checked={cosmetic} />
          <div class="uionly-text"><Msg text={ui.cosmetic} /></div>
        </label>
        <label class="uionly" class:gone={variantOn} title={plain(ui.sortSubcasesHint)}>
          <input type="checkbox" bind:checked={sortSubcases} />
          <div class="uionly-text"><Msg text={ui.sortSubcases} /></div>
        </label>
        <label class="uionly" title={plainText(ui.uiOnlyHint, "\n")}>
          <input type="checkbox" bind:checked={uiOnly} />
          <div class="uionly-text"><Msg text={ui.uiOnly} /></div>
        </label>
        {#if pageCount > 1}
          <span class="pager">
            <button onclick={() => (page = 0)} disabled={page === 0} aria-label={plain(ui.first)} title={plain(ui.first)}>‹‹‹</button>
            <button onclick={() => (page = Math.max(0, page - 1))} disabled={page === 0} aria-label={plain(ui.prev)} title={plain(ui.prev)}>‹</button>
            {#if jumping}
              <span class="page-label"
                >{pageLabel.before}<span class="jump"
                  ><input
                    class="jump-input"
                    class:error={jumpError}
                    style:width={jumpWidth}
                    aria-label={plain(ui.pageJumpInput)}
                    aria-invalid={jumpError}
                    placeholder={plain(ui.pageJumpInput)}
                    bind:value={jumpText}
                    use:focusSelect
                    onkeydown={jumpKey}
                    onblur={stopJump}
                  />{#if jumpError}<span class="jump-error" role="alert"><Msg text={ui.pageNoNumeric} /></span
                    >{/if}</span
                >{pageLabel.after}</span
              >
            {:else}
              <!-- The whole label is the click target; only the number looks like one. -->
              <button
                class="page-jump"
                title={plain(ui.pageJumpHint(data.meta.numeric ? numLabel(data.meta.numeric) : null), "\n")}
                onclick={startJump}
                >{pageLabel.before}<span bind:this={currentEl}
                  >{#if pageLabel.at < 0}{pageLabel.current}{:else}{pageLabel.current.slice(0, pageLabel.at)}<span class="page-no">{pageLabel.no}</span
                    >{pageLabel.current.slice(pageLabel.at + pageLabel.no.length)}{/if}</span
                >{pageLabel.after}</button
              >
            {/if}
            <button onclick={() => (page = Math.min(pageCount - 1, page + 1))} disabled={page >= pageCount - 1} aria-label={plain(ui.next)} title={plain(ui.next)}>›</button>
            <button onclick={() => (page = pageCount - 1)} disabled={page >= pageCount - 1} aria-label={plain(ui.last)} title={plain(ui.last)}>›››</button>
          </span>
        {/if}
      </div>
    </div>
    <div class="scroll">
      <table>
        <thead>
          <tr>
            <th class="item"><button class="sort" onclick={() => sortBy("name")}><Msg text={ui.item} />{arrow("name")}</button></th>
            {#if data.meta.numeric}
              <th class="num"><button class="sort" onclick={() => sortBy("num")}><Msg text={numLabel(data.meta.numeric)} />{arrow("num")}</button></th>
            {/if}
            {#each cols as lang (lang)}
              {#if lang === SHARED}
                <th class="lang shared">
                  <button class="sort" onclick={() => sortBy(lang)} title={plain(ui.variant.shared(langName(data.meta.shared ?? "")))}>
                    {plain(ui.variant.allLangs)}{arrow(lang)}
                  </button>
                </th>
              {:else}
                <th class="lang" class:here={lang === route.lang} class:divider={lang === dividerLang} class:dim={uiOnly && !isOfficial(lang)}>
                  <button class="sort" onclick={() => sortBy(lang)} title={langTitle(lang)}>
                    <span class:abbr={!!SHORT_LANG[lang]}>{SHORT_LANG[lang] ?? lang}</span>{arrow(lang)}
                  </button>
                </th>
              {/if}
            {/each}
          </tr>
        </thead>
        <tbody>
          {#each pageItems as item (item.qid)}
            <tr class:landed={item.qid === landed} class:foreign-mul={foreignMul(item)}>
              <th class="item" scope="row">
                <a href={wikidata(item.qid)} target="_blank" rel="noopener noreferrer" title={nameHover(item)} class:noname={!item.name}>{item.name ?? item.qid}</a>
              </th>
              {#if data.meta.numeric}<td class="num">{item.num?.toLocaleString(uiLang) ?? "—"}</td>{/if}
              {#each cols as lang (lang)}
                {#if variantOn}
                  {@const vc = vcell(item, lang)}
                  <td class="cell count-{scaleOf(vc.c)}" class:clock={variant !== "primary" && clockOf(variantByQid.get(item.qid), lang, variant)} title={variantHover(item, lang, vc)} class:here={lang === route.lang} class:divider={lang === dividerLang} class:dim={uiOnly && lang !== SHARED && !isOfficial(lang)}>
                    <span class="sign">{vc.n}</span>
                  </td>
                {:else}
                  {@const cell = item.c?.[lang]}
                  {@const d = drawingOf(cell, !cell && !!item.miss?.includes(lang), cosmetic)}
                  <td class="cell fill-{d.fill}" title={cellHover(item, lang)} class:here={lang === route.lang} class:divider={lang === dividerLang} class:dim={uiOnly && !isOfficial(lang)}>
                    {#if hasMarks(cell, cosmetic)}<CellMarks {d} />{/if}<span class="sign">{signOf(item, lang)}</span>
                  </td>
                {/if}
              {/each}
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
  </main>
  <SiteFooter footer={strings(uiLang, fallbackLang).footer} flow sticky />
  </div>
{/if}

<style>
  /* The <body> baseline (margin, tighter font) lives in coverage.css — it cannot be
     component-scoped. Everything below is scoped to this page. */
  header {
    /* Pinned to the top so the home link + topic/language selects stay reachable while the
       page scrolls. Opaque (Canvas = the page background) so the table doesn't show through,
       and above everything below it — including the table's sticky header (z-index up to 3). */
    position: sticky;
    top: 0;
    z-index: 10;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.6rem 1rem;
    background: Canvas;
    border-bottom: 1px solid rgba(128, 128, 128, 0.35);
  }
  .home {
    text-decoration: none;
    opacity: 0.85;
  }
  .controls {
    display: flex;
    flex-wrap: wrap; /* a long topic title on a phone: the language menu goes below it */
    justify-content: flex-end;
    align-items: center;
    gap: 0.75rem;
  }
  .controls .control {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
  }
  .controls select {
    font: inherit;
  }
  /* The loaded content (main + footer) is capped and centred at --content-cap ≈ the table's
     natural full width, so wide windows don't stretch it and narrow ones scroll the table
     rather than the cap forcing it. --content-cap is defined HERE, on .wrap, on purpose: it
     reads --lang-count (set inline below from the data), and a custom property resolves its
     nested var()s where it is DECLARED — defining it on <body> froze in <body>'s static count,
     so the cap never tracked the data. On .wrap the real per-topic count drives it. Tunables:
     --lang-col (one 2-char language column) and --table-buffer (extra slack). */
  .wrap {
    --lang-col: 1.9ch;
    --content-cap: calc(
      28ch + 13ch + var(--lang-count) * var(--lang-col) + (var(--lang-count) + 2) * 1rem + 5rem
    );
    --table-buffer: 0px; /* extra allowance around the table, tune as needed */
    --dim-opacity: 0.42; /* how faint the non-official columns go under "UI languages only" */
    max-width: calc(var(--content-cap) + var(--table-buffer, 0px));
    margin-inline: auto;
  }
  /* The header stays a full-width top bar (home link + the topic/language selects); only the
     loaded table below is capped. */
  main {
    padding: 1rem;
  }
  h1 {
    font-size: 1.3rem;
    margin: 0 0 0.3rem;
  }
  .lead {
    max-width: 70ch;
    margin: 0 0 0.6rem;
    opacity: 0.9;
  }
  .notes {
    max-width: 70ch;
    margin: 0 0 0.9rem;
  }
  .notes summary {
    cursor: pointer;
    font-weight: 600;
  }
  .notes ul {
    margin: 0.4rem 0 0;
    padding-left: 1.2rem;
  }
  .notes li {
    margin: 0.3rem 0;
    opacity: 0.9;
  }
  .bar {
    display: flex;
    flex-wrap: wrap; /* narrow windows: the controls go to a second line, the page stays as wide */
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin: 0 0 0.8rem;
  }
  .count {
    opacity: 0.75;
  }
  .bar-right {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1rem;
  }
  .uionly {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    cursor: pointer;
    white-space: nowrap;
  }
  .uionly-text {
    text-wrap: wrap;
  }
  .pager {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
  }
  .pager button {
    font: inherit;
    cursor: pointer;
  }
  /* The page count reads as text and only hints at being a control: a soft outline around
     the current number. */
  .pager .page-jump {
    border: 0;
    background: none;
    color: inherit;
    padding: 0;
  }
  .page-no {
    border: 1px solid color-mix(in srgb, currentColor 25%, transparent);
    border-radius: 0.3rem;
    padding: 0 0.3rem;
  }
  .pager .page-jump:hover .page-no,
  .pager .page-jump:focus-visible .page-no {
    border-color: color-mix(in srgb, currentColor 55%, transparent);
  }
  .jump {
    position: relative;
  }
  .jump-input {
    box-sizing: border-box;
    font: inherit;
    min-width: 0;
  }
  .jump-input.error {
    outline: 2px solid var(--danger, #c0392b);
    outline-offset: 0;
  }
  /* Under the field, so the pager doesn't jump sideways when it appears. */
  .jump-error {
    position: absolute;
    top: calc(100% + 0.2rem);
    right: 0;
    white-space: nowrap;
    color: var(--danger, #c0392b);
    font-size: 0.85em;
  }
  /* The row a jump landed on, picked out for a moment. */
  tbody tr.landed th,
  tbody tr.landed td {
    animation: landed 2s ease-out;
  }
  @keyframes landed {
    from {
      background: color-mix(in srgb, Highlight 45%, transparent);
    }
  }
  .pager button:disabled {
    cursor: default;
    opacity: 0.5;
  }
  .sort {
    width: 100%;
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    font-weight: 600;
    text-align: inherit;
    cursor: pointer;
    padding: 0;
    white-space: nowrap;
  }
  .error {
    color: #c0392b;
  }
  /* The case count page: one row per case or combination, one column per topic. */
  .cases {
    max-width: 90rem; /* the table with every topic column fits from about 1280px on */
    margin-inline: auto;
  }
  .bar-left {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1rem;
  }
  /* The table scrolls on its own, both ways: its header and its cell column stay in view,
     and the sideways scrollbar sits at the window's foot, not the table's. */
  .case-scroll {
    overflow: auto;
    max-height: calc(100vh - 6rem); /* below the page's own header, also scrolled to the end */
  }
  .case-table {
    /* `separate`: collapsed borders belong to the table and scroll away under sticky cells. */
    --grid: rgba(127, 127, 127, 0.25);
    --group-edge: 3px solid rgba(128, 128, 128, 0.85);
    width: auto; /* as wide as its columns, as the legend's table */
    border-collapse: separate;
    border-spacing: 0;
    font-variant-numeric: tabular-nums;
  }
  .case-table th,
  .case-table td {
    padding: 0.2rem 0.5rem;
    border-bottom: 1px solid var(--grid);
    vertical-align: middle;
  }
  .case-table thead th {
    position: sticky;
    top: 0;
    z-index: 2;
    background: Canvas;
    text-align: left;
    vertical-align: bottom;
  }
  .case-table thead .topic-row th {
    top: var(--group-row-h, 0);
  }
  .case-table th.group {
    text-align: center;
    vertical-align: middle;
    font-weight: 600;
  }
  /* Between the top categories, as the official languages end on a topic page. */
  .case-table .group-start {
    border-left: var(--group-edge);
  }
  .case-table .num {
    width: auto; /* not the topic table's slack column (.num below) */
    text-align: right;
    white-space: nowrap;
  }
  /* A title wraps between its words, its column as wide as its longest word. */
  .case-table th.num {
    white-space: normal;
    text-align: right;
  }
  .case-table .count-line {
    display: block;
  }
  .case-table .count-line.total {
    font-size: 0.9em;
  }
  .case-table .sel {
    color: var(--muted);
    font-weight: normal;
  }
  .own-cells {
    color: var(--muted);
  }
  /* The case texts in at most three lines (`fitLines`), on a phone narrower still. The width
     sits on a block inside the cell: a cell's own width is only its least, and the table
     would hand the window's spare room to the columns. */
  .case-table .case-text {
    white-space: normal;
  }
  .case-table .case-text-in {
    display: block;
    width: min(var(--case-text-w, 28rem), 48rem, 60vw);
  }
  .case-table .all {
    font-weight: 600;
  }
  .case-table tr.sub .case-text {
    padding-left: 1.5rem;
  }
  /* Without the texts a subcase shows by its cell alone, set in a little. */
  .case-table.no-text tr.sub .chip-cell {
    padding-left: 1rem;
  }
  .case-boxes {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem 1rem;
  }
  /* The cell column stays put when the table scrolls sideways. */
  .case-table .chip-cell {
    position: sticky;
    left: 0;
    z-index: 1;
    width: 1.6rem;
    background: Canvas;
    text-align: center;
  }
  .case-table thead .chip-cell {
    z-index: 3;
  }
  .filter-host {
    position: relative;
  }
  .filter-panel {
    position: absolute; /* top, left and the caps written by `placement` */
    z-index: 10;
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    padding: 0.5rem 0.8rem 0.6rem;
    background: Canvas;
    border: 1px solid var(--panel-border);
    border-radius: var(--radius);
    box-shadow: 0 0.3rem 1rem rgba(0, 0, 0, 0.25);
  }
  .group-toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.25rem;
    white-space: nowrap;
  }
  .legend-more {
    margin-top: 0.6rem;
  }
  .legend-mul {
    margin: 0.4rem 0 0.6rem;
  }
  .index .cov-tree-root {
    line-height: 1.9;
  }
  .scroll {
    overflow: auto;
    max-height: 80vh;
    margin-bottom: -0.5rem; /* clear space below the horizontal scrollbar, before the footer */
  }
  table {
    /* `separate`, not `collapse`: collapsed borders belong to the table, so a sticky
       cell's background can't cover them (they bleed through) and the browser rebuilds the
       border grid on every sticky repaint (scroll jank). With separate borders each cell
       owns its own — right and bottom below, top/left on the outer edge — so the grid is a
       clean single line and the sticky header/column stay put smoothly. */
    --grid: rgba(128, 128, 128, 0.35);
    width: 100%; /* fill the capped wrapper; the numeric column (width:100%) absorbs the slack */
    border-collapse: separate;
    border-spacing: 0;
    font-variant-numeric: tabular-nums;
  }
  th,
  td {
    border-right: 1px solid var(--grid);
    border-bottom: 1px solid var(--grid);
    padding: 0.25rem 0.5rem;
    text-align: left;
    white-space: nowrap;
  }
  thead th {
    border-top: 1px solid var(--grid); /* the grid's top edge */
  }
  th.item {
    border-left: 1px solid var(--grid); /* the grid's left edge (the Item column) */
  }
  /* The Entry name is capped at the reference width and truncates with an ellipsis; the full
     name sits on the link's `title`. A block-level link so the max-width and ellipsis take
     hold (a table cell's own max-width is unreliable under table-layout:auto). */
  th.item a {
    display: block;
    max-width: 28ch;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  /* The numeric column absorbs the leftover width, so the numeric + language columns sit as a
     block flush against the right of the table (the columns move right, not their contents).
     The numeric value keeps its conventional right alignment; the language cells stay centred. */
  th.lang {
    text-align: center;
  }
  .num {
    text-align: right;
    width: 100%;
  }
  /* The header row and the Item column stay in view while scrolling the big grid; both
     need an opaque background so the cells behind don't bleed through. */
  thead th {
    position: sticky;
    top: 0;
    z-index: 2;
    background: Canvas;
  }
  th.item {
    position: sticky;
    left: 0;
    z-index: 1;
    background: Canvas;
  }
  thead th.item {
    z-index: 3; /* the top-left corner is sticky on both axes */
  }
  /* A translucent grey layer lightens a dark cell and darkens a light one, so the hovered
     row reads on the neutral cells and the green/red ones alike. */
  tbody tr:hover td,
  tbody tr:hover th {
    box-shadow: inset 0 0 0 100px rgba(127, 127, 127, 0.18);
  }
  .abbr {
    text-decoration: underline dotted;
    text-underline-offset: 2px;
  }
  .cell {
    position: relative; /* the marks' layer (CellMarks) stretches over it */
    text-align: center;
    color: #fff;
    font-weight: 600;
    /* Keep the marks as plain text, never colour-font emoji, so they stay white. */
    font-variant-emoji: text;
  }
  /* The sign sits over the marks, at least as wide as "M", the widest sign, so every
     language column is too. */
  .sign {
    position: relative;
    display: inline-block;
    min-width: 0.85em;
  }
  /* One fill per state, from how much work the cell takes (green: none, through yellow and
     orange, to red), plus the kinds off that scale (marks.ts). The sign carries the meaning,
     so the table reads without the colours: white, dark on the lighter fills (themes.css). */
  .fill-in {
    background: var(--fill-in);
  }
  .fill-mul {
    background: var(--fill-mul);
    color: var(--sign-on-mul);
  }
  .fill-title {
    background: var(--fill-title);
    color: var(--sign-on-title);
  }
  .fill-suggest {
    background: var(--fill-suggest);
    color: var(--sign-on-suggest);
  }
  .fill-out {
    background: var(--fill-out);
  }
  td.fill-out .sign {
    font-size: smaller;
  }
  .fill-alias {
    background: var(--fill-alias);
  }
  .fill-foreign {
    background: var(--fill-foreign);
  }
  .fill-redirect {
    background: var(--fill-redirect);
  }
  /* The variant view's counts (variants.ts): one scale for every form, 0 grey through green,
     yellow and orange to red for 4 or more. */
  .count-0 {
    background: var(--color-gray-500);
    color: var(--sign-on-none);
  }
  .count-1 {
    background: var(--fill-in);
  }
  .count-2 {
    background: var(--fill-title);
    color: var(--sign-on-title);
  }
  .count-3 {
    background: var(--fill-suggest);
    color: var(--sign-on-suggest);
  }
  .count-4 {
    background: var(--fill-out);
  }
  /* ⏱, a preferred value that has ended: a blue corner, as the redirect's, top right. */
  td.clock {
    background-image: linear-gradient(225deg, var(--fill-redirect) 25%, transparent 0);
  }
  /* The one column of a form every language shares, wide enough for its header. */
  th.shared {
    min-width: 6ch;
  }
  .variant {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    white-space: nowrap;
  }
  .variant-info {
    cursor: help;
  }
  /* What only the label states use stays in place but out of sight in the variant view, so
     the bar doesn't shift on a switch. */
  .gone {
    visibility: hidden;
  }
  /* A non-Latin `mul` concerns the whole item: the row is framed in purple, drawn as inset
     shadows on its cells so nothing shifts (a border would add width). */
  /* The frame comes first in each list, so it is drawn over the grey layer the hovered row
     adds (the frame keeps priority over the hover). */
  tbody tr.foreign-mul > * {
    --frame: inset 0 3px 0 var(--fill-foreign), inset 0 -3px 0 var(--fill-foreign);
    box-shadow: var(--frame);
  }
  tbody tr.foreign-mul > :first-child {
    --frame: inset 3px 3px 0 var(--fill-foreign), inset 0 -3px 0 var(--fill-foreign);
  }
  tbody tr.foreign-mul > :last-child {
    --frame: inset -3px 3px 0 var(--fill-foreign), inset 0 -3px 0 var(--fill-foreign);
  }
  tbody tr.foreign-mul:hover > * {
    box-shadow: var(--frame), inset 0 0 0 100px rgba(127, 127, 127, 0.18);
  }
  /* The legend: a panel below its button that stays until its ✕, so it can be read beside
     the table. */
  /* The topic menu's tree, placed like the legend (below its button, half the viewport tall
     at most, scrolling inside). */
  .topic-nav {
    position: relative;
  }
  .nav-btn {
    max-width: 60vw;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .nav-sizer {
    height: 0;
    overflow: hidden;
    visibility: hidden;
  }
  .nav-panel {
    position: absolute;
    z-index: 20; /* over the sticky header and the legend */
    overscroll-behavior: contain;
    padding: 0.5rem 0.8rem;
    background: Canvas;
    color: CanvasText;
    border: 1px solid var(--panel-border);
    border-radius: var(--radius);
    box-shadow: 0 0.3rem 1rem rgba(0, 0, 0, 0.25);
    font-size: 0.9rem;
    text-align: left;
  }
  .legend-host {
    position: relative;
    margin-right: auto; /* beside the count, not centred in the bar */
  }
  .legend-panel {
    position: absolute; /* top, left and the caps written by `placement` */
    /* A fixed width, so the head stays put whether Table or Details is on. */
    width: 36rem;
    box-sizing: border-box;
    z-index: 10; /* over the sticky table header */
    overscroll-behavior: contain;
    padding: 0 0.8rem 0.6rem;
    background: Canvas;
    border: 1px solid var(--panel-border);
    border-radius: var(--radius);
    box-shadow: 0 0.3rem 1rem rgba(0, 0, 0, 0.25);
    font-size: 0.9rem;
  }
  .legend-panel ul {
    list-style: none;
    margin: 0.4rem 0 0.6rem;
    padding: 0;
  }
  .legend-panel li {
    display: flex;
    gap: 0.5rem;
    align-items: center;
    margin: 0.25rem 0;
  }
  .legend-panel p {
    margin: 0 0 0.6rem;
  }
  /* Subcases (Details) step in under their case; cosmetic ones grey while the box is off. */
  .legend-panel li.sub {
    margin-left: 1.6rem;
  }
  .legend-panel .muted {
    opacity: 0.5;
  }
  .legend-toggles {
    display: inline-flex;
    gap: 0.8rem;
  }
  /* The heading and its ✕ stay at the top while the panel scrolls inside. */
  .legend-head {
    position: sticky;
    top: 0;
    z-index: 2; /* over the table's chips and its own sticky header */
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 1rem;
    padding: 0.6rem 0 0.2rem;
    background: Canvas;
  }
  /* Right after the heading, not pushed to the right edge: the panel's width changes with the
     view, and the toggle should stay under the pointer that just clicked it. */
  .legend-toggle {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    cursor: pointer;
    font-size: 0.85rem;
  }
  /* The table view: a sign per row, its conditions beside it; the special cases below a
     thicker rule; "-" (any) greyed, since it is the condition that doesn't count. */
  .legend-table {
    border-collapse: collapse;
    margin: 0.4rem 0 0.2rem;
  }
  .legend-table th,
  .legend-table td {
    padding: 0.2rem 0.5rem;
    text-align: center;
    border-bottom: 1px solid var(--grid, rgba(128, 128, 128, 0.35));
  }
  /* The table's header row stays right under the panel's head while the rows scroll. */
  .legend-table thead th {
    position: sticky;
    top: var(--legend-head-h, 0);
    z-index: 1;
    background: Canvas;
    font-weight: 600;
    /* Covers the sub-pixel gap to the panel's head, where a row slid under it peeked through. */
    box-shadow: 0 -0.2rem 0 Canvas;
  }
  .legend-table tbody.special {
    border-top: 3px solid rgba(128, 128, 128, 0.6);
  }
  /* Cases sit left in the first column, their subcases right, by padding alone so the
     column stays as narrow as before (Trummler, 2026-12-04). */
  .legend-table td.chip-cell {
    padding-left: 0.1rem;
    padding-right: 0.9rem;
  }
  .legend-table tr.sub td.chip-cell {
    padding-left: 0.9rem;
    padding-right: 0.1rem;
  }
  .legend-table td.special-col {
    text-align: left;
  }
  .legend-table td.any {
    opacity: 0.45;
  }
  .legend-table td[title] {
    cursor: help;
  }
  .legend-close {
    margin-left: auto;
    background: none;
    border: none;
    cursor: pointer;
    font-size: 1rem;
    color: inherit;
  }
  /* Square and of one size whatever the sign (in rem, so the smaller ✗ doesn't shrink its
     box), the sign centred in it: a table cell in miniature. */
  .chip {
    position: relative;
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.6rem;
    height: 1.6rem;
    line-height: 1;
    border-radius: var(--radius-sm);
  }
  .noname {
    font-style: italic; /* a bare Q-id: Wikidata has no label in any of these languages */
    opacity: 0.8;
  }
  /* The URL language's column: a yellow line down each side. Not round each cell: its bottom
     edge would read as the yellow band of "w" and "e", and it would melt into a yellow cell. */
  .here {
    --here: inset 3px 0 #e3b23c, inset -3px 0 #e3b23c;
    box-shadow: var(--here);
  }
  tbody tr:hover td.here {
    box-shadow: var(--here), inset 0 0 0 100px rgba(127, 127, 127, 0.18);
  }
  /* The boundary between the official languages and the rest. A thicker, more opaque grey
     than the 1px grid, so it reads as a divider in both themes; the yellow `.here` lines
     are painted inside the cell, so they still show where the two land on the same column. */
  .divider {
    border-right: 3px solid rgba(128, 128, 128, 0.85);
  }
  /* "UI languages only" fades the non-official columns instead of removing them, so the table
     keeps its width and nothing shifts (`--dim-opacity`, set on .wrap, tunable). A body cell
     fades whole — nothing sits behind it — but the sticky header would let the scrolled body
     show through if its background went translucent too, so there only the label fades while
     the opaque cell background stays put. */
  .cell.dim {
    opacity: var(--dim-opacity, 0.42);
  }
  thead th.lang.dim .sort {
    opacity: var(--dim-opacity, 0.42);
  }
  /* The footer is passed `flow` (see the markup), so SiteFooter renders it in-flow at the
     bottom of the capped .wrap rather than as the app's fixed bar — it no longer overlaps the
     table, and its inner width follows the content cap instead of the main app's 60rem. */
</style>
