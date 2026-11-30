<script lang="ts">
  import Msg from "../../locale/html/Msg.svelte";
  import { plain } from "../../locale/html/plain";
  import { setIndeterminate } from "../../lib/dom";
  import { sharedSecondaryTopics } from "../../lib/languages/secondary";
  import { controlledTopics } from "../../lib/rulers";
  import { cancelFit, scheduleFit } from "../../lib/rowfit";
  import { CONTRIBUTING_URL } from "../../lib/links";
  import { catDepth, type CatNode } from "../../lib/tree";
  import TipMarker from "../shared/TipMarker.svelte";
  import TipNote from "../shared/TipNote.svelte";
  import { lang } from "../../state/lang.svelte";
  import { selection } from "../../state/selection.svelte";
  import { settings } from "../../state/settings.svelte";
  import { topics } from "../../state/topics.svelte";
  import { sovRules } from "../../lib/matrix";
  import CategoryNode from "./CategoryNode.svelte";
  import CoveragePanel from "./CoveragePanel.svelte";
  import SecondaryMark from "./SecondaryMark.svelte";
  import SovereigntyMatrix from "./SovereigntyMatrix.svelte";
  import InclusionPanel from "./InclusionPanel.svelte";
  import TopicRow from "./TopicRow.svelte";

  let { node }: { node: CatNode } = $props();

  // Every topic below this node, precomputed with the tree — the checkbox and the
  // counter speak for the whole subtree, not just this level's own topics.
  const all = $derived(node.all);
  // The count waits on the whole subtree: until every topic below has loaded, the
  // total is an unfiltered `wordCount` sum that would tick down as files arrive, so
  // the row shows "loading" and then the final number in one step (see subtreeReady).
  const ready = $derived(topics.subtreeReady(all));
  const open = $derived(selection.catOpen(node));
  const name = $derived(topics.categoryName(node));
  const id = $derived("cat-" + (node.path.replace(/\//g, "-") || "root"));

  // Topics whose ruler this category governs (this node is their control root).
  // Non-empty only when the category declares hideRulersByDefault; then its row
  // carries a tri-state toggle rolling up over exactly these.
  const governed = $derived(controlledTopics(node.path, all, topics.categories));

  // The lists this category's shared language toggle governs — empty unless it
  // declares sharedEnglishToggle and something below it would actually change.
  const secondaryGoverned = $derived(
    settings.showSecondaryToggle
      ? sharedSecondaryTopics(node.path, all, topics.categories, lang.current, lang.secondary)
      : [],
  );
  const allForced = $derived(lang.allForced(secondaryGoverned));
  const someForced = $derived(lang.someForced(secondaryGoverned));
  const forcedLabel = $derived(plain(lang.ui.language.useSecondaryAll(allForced, lang.nameInUi(lang.secondary))));

  // The icon controls lifted to this category (topics.liftedControls), each commanding
  // every carrier below at once. Shown only while one of them is on screen, but it
  // commands the hidden ones too. From the manifest, no file load.
  const liftedFor = (icon: string) =>
    (topics.liftedControls[node.path] ?? []).includes(icon) &&
    all.some((t) => !topics.isSynth(t.id) && !t.plannedTopic && t.controls?.[icon])
      ? topics.carriersUnder(node.path, icon)
      : [];
  const coverageTargets = $derived(
    liftedFor("geoguessr").map((t) => ({ tid: t.id, rules: t.controls!["geoguessr"].map((r) => r.id) })),
  );
  // The sovereignty matrix, same shape: each rule with its cell.
  const sovTargets = $derived(
    liftedFor("sovereignty").map((t) => ({ tid: t.id, rules: sovRules(t.controls!["sovereignty"]) })),
  );
  // The tier-order boxes: one box here ticks it in every carrier below. Each topic keeps its
  // own too, and its own ruler: the cultures' tiers match only in tendency.
  const tierOrderTargets = $derived(liftedFor("tier-order").map((t) => ({ tid: t.id, options: t.controls!["tier-order"] })));

  // The 🚧 / 📅 a category wears for the flagged topics in it, on the deepest row still
  // on screen: collapsed, it speaks for everything below; open, only for its own topics,
  // since the rows below carry their own. A top-level category with nothing shown takes
  // them from its hidden topics, the only way it can say why it is empty.
  const flagged = $derived.by(() => {
    if (all.length === 0 && catDepth(node) === 0) {
      return topics.all.filter((t) => t.category === node.path || t.category.startsWith(`${node.path}/`));
    }
    return open ? node.topics : all;
  });
  const statusNotes = $derived(
    [
      flagged.some((t) => t.incompleteTopic)
        ? { kind: "incomplete", icon: "🚧", text: lang.ui.tree.incompleteCategory(CONTRIBUTING_URL) }
        : null,
      flagged.some((t) => t.plannedTopic)
        ? { kind: "planned", icon: "📅", text: lang.ui.tree.plannedCategory(CONTRIBUTING_URL) }
        : null,
    ].filter((n) => n !== null),
  );
  // Nothing to select where every topic below is planned.
  const allPlanned = $derived(all.length > 0 && all.every((t) => t.plannedTopic));
  const plannedTitle = $derived(allPlanned ? plain(lang.ui.tree.plannedUnselectable) : undefined);

  // Overflow relief for a too-narrow row (rowfit.ts), the same as a topic row: re-fit on
  // mount, on the count / name / language changing, and (ResizeObserver) on a column resize.
  let rowEl = $state<HTMLDivElement>();
  $effect(() => {
    void selection.catSel(all);
    void selection.catTotal(all);
    void name.short;
    void lang.uiLang;
    if (rowEl) scheduleFit(rowEl, ".category-title");
  });
  $effect(() => {
    if (!rowEl) return;
    const el = rowEl;
    const ro = new ResizeObserver(() => scheduleFit(el, ".category-title"));
    ro.observe(el);
    return () => {
      ro.disconnect();
      cancelFit(el);
    };
  });
</script>

<div class="category" bind:this={rowEl}>
  <button
    type="button"
    class="expander"
    aria-expanded={open}
    aria-controls={`${id}-children`}
    aria-label={plain(lang.ui.tree.toggle(open, name.long))}
    onclick={() => selection.toggleCat(node)}
  >
    {open ? "▾" : "▸"}
  </button>
  <input
    type="checkbox"
    {id}
    checked={selection.catFull(all)}
    disabled={allPlanned}
    title={plannedTitle}
    use:setIndeterminate={selection.catPartial(all)}
    onchange={() => selection.toggleCategory(all)}
  />
  <h3 class="category-title">
    <label for={id}>
      {#if topics.categoryIcon(node)}<span class="icon" aria-hidden="true"
          title={name.short !== name.long ? name.long : undefined}
          >{topics.categoryIcon(node)}</span
        > {/if}<span title={name.short !== name.long ? name.long : undefined}>{name.short}</span>
    </label>
  </h3>
  {#each statusNotes as n (n.kind)}
    <TipMarker tipId={`${id}-${n.kind}`} icon={n.icon} text={n.text} />
  {/each}
  {#if secondaryGoverned.length > 0}
    <button
      type="button"
      class="secondary-toggle"
      class:on={allForced}
      class:mixed={someForced}
      aria-pressed={allForced ? "true" : someForced ? "mixed" : "false"}
      aria-label={forcedLabel}
      title={forcedLabel}
      onclick={() => {
        // Same reasoning as the ruler toggle below: a collapsed category shows
        // none of the rows this changes, so open it to show what happened.
        lang.toggleCatForced(secondaryGoverned);
        if (!open) selection.toggleCat(node);
      }}
    ><SecondaryMark /></button>
  {/if}
  {#if governed.length > 0}
    <button
      type="button"
      class="ruler-toggle"
      class:shown={selection.allRulersShown(governed)}
      class:mixed={selection.someRulersHidden(governed)}
      aria-pressed={selection.allRulersShown(governed)
        ? "true"
        : selection.someRulersHidden(governed)
          ? "mixed"
          : "false"}
      aria-label={plain(lang.ui.fame.toggleAll(selection.allRulersShown(governed)))}
      title={plain(lang.ui.fame.toggleAll(selection.allRulersShown(governed)))}
      onclick={() => {
        // A collapsed category renders none of its topic rows, so a toggle either
        // way leaves nothing visibly changed — open it to show the result (rulers
        // appearing, or gone).
        selection.toggleCatRulers(governed);
        if (!open) selection.toggleCat(node);
      }}
    >📏</button>
  {/if}
  {#if coverageTargets.length > 0}
    <CoveragePanel id={`coverage-${id}`} targets={coverageTargets} />
  {/if}
  {#if sovTargets.length > 0}
    <SovereigntyMatrix id={`sovereignty-${id}`} targets={sovTargets} />
  {/if}
  {#if tierOrderTargets.length > 0}
    <InclusionPanel tid={id} icon="tier-order" lifted={tierOrderTargets} />
  {/if}
  <!-- The ratio alone, since it reads the same in every language; the sentence it
       stands for is a hover away. The row needs the width for its controls. -->
  <span
    class="meta"
    class:disabled={allPlanned}
    title={plain(
      allPlanned ? lang.ui.tree.plannedUnselectable : lang.ui.tree.wordsOf(selection.catSel(all), selection.catTotal(all)),
    )}
  >
    {#if !ready}<Msg text={lang.ui.tree.loadingShort} />{:else}{selection.catSel(all)}/<span class="total"
        >{selection.catTotal(all)}</span
      >{/if}
  </span>
  {#each statusNotes as n (n.kind)}
    <TipNote id={`${id}-${n.kind}`} text={n.text} />
  {/each}
</div>
{#if open}
  <!-- One nesting level per category, so gaming/pokemon/pokemon sits inside
       gaming/pokemon rather than repeating the whole path. -->
  <div class="cat-children" id={`${id}-children`}>
    {#each node.topics as t (t.id)}
      <TopicRow topic={t} />
    {/each}
    {#each node.children as child (child.path)}
      <CategoryNode node={child} />
    {/each}
  </div>
{/if}

<style>
  .category {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    margin: var(--gap-before-cat) 0 var(--gap-after-cat);
    position: relative; /* anchor for the coverage popup, like .topic-row */
  }
  /* Every control keeps its size; the title is where a narrow row takes its slack. */
  .category > :not(.category-title) {
    flex-shrink: 0;
  }
  .category-title {
    margin: 0;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--muted-2);
  }
  .category-title label {
    cursor: pointer;
  }
  /* The category counter reads at the same size as the ones below it — this row is
     quieter by colour, weight and letterspacing, and shrinking its digits too made it
     look like a different kind of number. Its own line-height, though: at the shared
     size the default 1.5 would make this the tallest box on the row and stretch it. */
  .category .meta {
    line-height: 1;
  }
  /* Nested tree level: indent a category's topics + subcategories, with a guide.
     --tree-step (globals.css) is the total indent per level, split around the line. */
  .cat-children {
    margin-left: calc(var(--tree-step) / 2);
    padding-left: calc(var(--tree-step) / 2);
    border-left: 1px solid var(--border);
  }
</style>
