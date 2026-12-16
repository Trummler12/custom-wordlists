<script lang="ts">
  // The "Language Coverage" page (strand W1). Reads the topic/lang from the URL, loads its
  // data/coverage/<topic>.json, and renders which languages Wikidata has a label for, per
  // item — sortable by any column, paged, its chrome localized and switchable in place.
  import { COVERAGE_TOPICS, resolveRoute, type CoverageTopic } from "./route";
  import { categoryName, coverageTree, pageName, pathTo } from "./tree";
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

  import { type CellState, type CoverageItem, cellState, foreignMul, hoverValue, SIGN, signOf } from "./states";
  interface Coverage {
    meta: { topic: string; numeric: string | null; langs: string[] };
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
  const ui = $derived(strings(uiLang, fallbackLang).coveragePage);
  const numLabel = (key: string): string => (ui.numeric as Record<string, string>)[key] ?? key;

  // Topic names come from the topic data, not a duplicated locale table (the "locale-like
  // data" rule): the manifest carries each topic's localized title, and the pages hang in
  // its category tree (tree.ts), named by their long titles.
  let manifest = $state<Manifest | null>(null);
  loadManifest().then((m) => (manifest = m)).catch(() => {});
  const tree = $derived(manifest ? coverageTree(manifest.topics, COVERAGE_TOPICS) : null);
  const trail = $derived(tree && route.topic ? pathTo(tree, route.topic) : []);
  /** A page's name; the bare id until the manifest is in. */
  function topicTitle(topic: CoverageTopic, lang: string): string {
    const t = tree && [...pathTo(tree, topic).at(-1)?.topics ?? tree.topics].find((x) => x.id === topic);
    return t ? pageName(t, lang) : topic;
  }
  const topicName = $derived(route.topic ? topicTitle(route.topic, uiLang) : "");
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
  const langTitle = (lang: string): string => (SHORT_LANG[lang] ? `${lang}\n${langName(lang)}` : langName(lang));

  // The interface language is applied but not shown: the shareable URL stays
  // <base>coverage/<topic>/<lang>. Drop any /<uiLang> segment or ?/ leftover once.
  if (route.topic) {
    const canonical = `${base}coverage/${route.topic}${route.lang ? `/${route.lang}` : ""}`;
    if (location.pathname !== canonical || location.search) history.replaceState(null, "", canonical);
  }

  let data = $state<Coverage | null>(null);
  let error = $state<string | null>(null);

  // The URL's language starts "pre-clicked" (its gaps on top); with none, the most-gaps
  // default order kicks in (see sort.ts).
  let sort = $state<SortState>(route.lang ? { key: route.lang, dir: "desc" } : { key: null, dir: "desc" });
  let page = $state(0);

  const sorted = $derived(data ? sortItems(data.items, sort) : []);
  const pageCount = $derived(Math.max(1, Math.ceil(sorted.length / PAGE_SIZE)));
  const pageItems = $derived(sorted.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE));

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
  let legendHeadH = $state(0);
  let mainEl = $state<HTMLElement>();
  const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
  const CORE: CellState[] = ["label", "mul", "title", "suggest", "none"];
  const SPECIAL: CellState[] = ["alias", "foreign", "bracket"];

  // The legend's table view: per sign, what label, `mul`, article and special case must be,
  // each named by its hover (see the locale's legend.table.hovers). Mirrors the order the
  // build checks a cell in (scripts/geography/coverage.mjs).
  type Condition = keyof ReturnType<typeof strings>["coveragePage"]["legend"]["table"]["hovers"];
  const COLUMNS = ["cell", "label", "mul", "wiki", "special"] as const;
  const CONDITIONS: Record<CellState, [Condition, Condition, Condition, Condition]> = {
    label: ["labelYes", "any", "any", "any"],
    mul: ["labelNo", "mulYes", "wikiEqual", "any"],
    title: ["labelNo", "any", "wikiOther", "any"],
    suggest: ["labelNo", "mulLatin", "wikiNone", "any"],
    none: ["labelNo", "mulNone", "wikiNone", "any"],
    alias: ["labelNo", "any", "any", "alias"],
    foreign: ["labelNo", "mulForeign", "wikiNone", "any"],
    bracket: ["labelBracket", "any", "any", "any"],
  };
  const conditionText = (c: Condition): string => {
    const t = ui.legend.table;
    const signs: Partial<Record<Condition, string>> = {
      any: "-", notO: "!O", labelYes: "✓", labelNo: "✗", labelBracket: "(✓)", mulYes: "✓", mulNone: "✗",
      mulForeign: "なに？", wikiEqual: "= mul", wikiOther: "≠ mul", wikiNone: "✗",
    };
    return signs[c] ?? (c === "mulLatin" ? plain(t.latin) : plain(t.alias));
  };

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

  // A cell's hover: the language, then the candidate it offers to check, if any.
  // On a row framed for its non-Latin `mul`, every cell also says why.
  function cellHover(item: CoverageItem, lang: string): string {
    const h = hoverValue(item, lang);
    const lines = [langTitle(lang)];
    if (h) lines.push(ui.cellHover[h.kind](h.value));
    if (foreignMul(item)) lines.push(plain(ui.foreignMulRow(item.mul ?? "")));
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

</script>

<svelte:window
  onpointerdown={(e) => {
    closeLegendOutside(e);
    closeNavOutside(e);
  }}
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
        onclick={() => (navOpen = !navOpen)}>{route.topic ? topicName : "—"} ▾</button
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

{#if !route.topic}
  <main class="index">
    <h1><Msg text={ui.title} /></h1>
    <p><Msg text={ui.intro} /></p>
    {#if tree}
      <div class="cov-tree-root">
        <CoverageTree node={tree} categories={manifest?.categories} lang={uiLang} current={null} open={() => true} href={topicHref} />
      </div>
    {/if}
  </main>
{:else if error}
  <main><p class="error"><Msg text={ui.loadError(topicName, error)} /></p></main>
{:else if !data}
  <main><p><Msg text={ui.loading(topicName)} /></p></main>
{:else}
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
      <div class="legend-host">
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
              <label class="legend-toggle"><input type="checkbox" checked={legendTable} onchange={(e) => setLegendTable(e.currentTarget.checked)} />{plain(ui.legend.table.toggle)}</label>
              <button type="button" class="legend-close" aria-label={plain(ui.legend.close)} title={plain(ui.legend.close)} onclick={() => (legendOpen = false)}>✕</button>
            </div>
            {#if legendTable}
              {@const t = ui.legend.table}
              <table class="legend-table">
                <thead>
                  <tr>
                    {#each COLUMNS as c (c)}<th>{plain(t.columns[c])}</th>{/each}
                  </tr>
                </thead>
                {#each [CORE, SPECIAL] as group, gi (gi)}
                  <tbody class:special={gi === 1}>
                    {#each group as s (s)}
                      <tr>
                        <td><span class="cell chip {s}" title={plain(ui.legend.states[s])}>{SIGN[s]}</span></td>
                        {#each CONDITIONS[s] as hover, ci (ci)}
                          <td class:any={hover === "any"} title={plain(t.hovers[hover])}>{conditionText(hover)}</td>
                        {/each}
                      </tr>
                    {/each}
                  </tbody>
                {/each}
              </table>
            {:else}
              <ul>
                {#each CORE as s (s)}<li><span class="cell chip {s}">{SIGN[s]}</span><Msg text={ui.legend.states[s]} /></li>{/each}
              </ul>
              <p><Msg text={ui.legend.action} /></p>
              <strong><Msg text={ui.legend.special} /></strong>
              <ul>
                {#each SPECIAL as s (s)}<li><span class="cell chip {s}">{SIGN[s]}</span><Msg text={ui.legend.states[s]} /></li>{/each}
              </ul>
            {/if}
          </div>
        {/if}
      </div>
      <div class="bar-right">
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
            {#each displayLangs as lang (lang)}
              <th class="lang" class:here={lang === route.lang} class:divider={lang === dividerLang} class:dim={uiOnly && !isOfficial(lang)}>
                <button class="sort" onclick={() => sortBy(lang)} title={langTitle(lang)}>
                  <span class:abbr={!!SHORT_LANG[lang]}>{SHORT_LANG[lang] ?? lang}</span>{arrow(lang)}
                </button>
              </th>
            {/each}
          </tr>
        </thead>
        <tbody>
          {#each pageItems as item (item.qid)}
            <tr class:landed={item.qid === landed} class:foreign-mul={foreignMul(item)}>
              <th class="item" scope="row">
                <a href={wikidata(item.qid)} target="_blank" rel="noopener noreferrer" title={nameHover(item)} class:noname={!item.name}>{item.name ?? item.qid}</a>
              </th>
              {#if data.meta.numeric}<td class="num">{item.num?.toLocaleString() ?? "—"}</td>{/if}
              {#each displayLangs as lang (lang)}
                {@const state = cellState(item, lang)}
                <td class="cell {state}" title={cellHover(item, lang)} class:here={lang === route.lang} class:divider={lang === dividerLang} class:dim={uiOnly && !isOfficial(lang)}>
                  {signOf(item, lang)}
                </td>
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
    text-align: center;
    color: #fff;
    font-weight: 600;
    /* Keep the marks as plain text, never colour-font emoji, so they stay white. */
    font-variant-emoji: text;
  }
  /* One fill per state, from how much work the cell takes (green: none, through yellow and
     orange, to red), plus the special cases off that scale. The sign carries the meaning,
     so the table reads without the colours. Every sign is white, the fills dark enough for it. */
  .cell.label {
    background: var(--fill-in);
  }
  .cell.mul {
    background: var(--fill-mul);
  }
  .cell.title {
    background: var(--fill-title);
  }
  .cell.suggest {
    background: var(--fill-suggest);
  }
  .cell.none {
    background: var(--fill-out);
    font-size: smaller;
  }
  .cell.alias {
    background: var(--fill-alias);
  }
  .cell.foreign {
    background: var(--fill-foreign);
  }
  /* A label that is there (green) but carries a disambiguator (yellow, Wikipedia's mark for
     a link to a disambiguation page), split along the diagonal. */
  .cell.bracket {
    background: linear-gradient(to bottom right, var(--fill-in) 50%, var(--fill-title) 50%);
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
  }
  .legend-table tbody.special {
    border-top: 3px solid rgba(128, 128, 128, 0.6);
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
  .here {
    outline: 3px solid #e3b23c; /* the URL language's column — a thicker yellow edge */
    outline-offset: -3px;
  }
  /* The boundary between the official languages and the rest. A thicker, more opaque grey
     than the 1px grid, so it reads as a divider in both themes; the yellow `.here` marker
     is an outline painted on top, so it still wins where the two land on the same column. */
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
