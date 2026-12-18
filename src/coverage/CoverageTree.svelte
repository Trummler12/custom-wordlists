<script lang="ts">
  import type { CatNode } from "../lib/tree";
  import type { CategoryMeta } from "../lib/types";
  import { COVERAGE_TREE_ICONS } from "../lib/_tunables";
  import { categoryName, pageName } from "./tree";
  import Self from "./CoverageTree.svelte";

  // One level of the coverage pages' tree: its pages first, then its subcategories, as the
  // main app's tree orders them, and coloured like it (categories muted, pages in the text
  // colour). A category is a native <details>, so it folds without any state of ours;
  // `open` says which start unfolded.

  // Unfolding a category by hand unfolds everything under it too. On the summary's click,
  // not on `toggle`, which also fires for the categories that start open.
  function unfoldAll(e: MouseEvent) {
    const details = (e.currentTarget as HTMLElement).parentElement as HTMLDetailsElement;
    if (!details.open) for (const d of details.querySelectorAll("details")) d.open = true;
  }
  let {
    node,
    categories,
    lang,
    current,
    open,
    href,
  }: {
    node: CatNode;
    categories: Record<string, CategoryMeta> | undefined;
    lang: string;
    current: string | null;
    open: (path: string) => boolean;
    href: (page: string) => string;
  } = $props();
</script>

<ul class="cov-tree">
  {#each node.topics as t (t.id)}
    <li>
      <a href={href(t.id)} class:current={t.id === current} aria-current={t.id === current ? "page" : undefined}>{pageName(t, lang)}</a>
    </li>
  {/each}
  {#each node.children as c (c.path)}
    <li>
      <details open={open(c.path)}>
        <summary onclick={unfoldAll}
          >{#if COVERAGE_TREE_ICONS && categories?.[c.path]?.icon}<span class="icon">{categories[c.path].icon}</span>{/if}{categoryName(c, categories, lang)}</summary
        >
        <Self node={c} {categories} {lang} {current} {open} {href} />
      </details>
    </li>
  {/each}
</ul>

<style>
  .cov-tree {
    list-style: none;
    margin: 0;
    padding-left: 1rem;
  }
  :global(.cov-tree-root) > .cov-tree {
    padding-left: 0;
  }
  li {
    margin: 0.15rem 0;
  }
  /* As the main app's category titles: small, upper case, spaced, muted. */
  summary {
    cursor: pointer;
    font-size: 0.75rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--muted-2);
  }
  /* As the main app's topic titles: in the text colour, semibold. */
  a {
    color: inherit;
    font-weight: 600;
    text-decoration: none;
  }
  a:hover,
  a:focus-visible {
    text-decoration: underline;
  }
  .icon {
    margin-right: 0.3rem;
  }
  a.current {
    font-weight: 800;
    text-decoration: underline;
  }
</style>
