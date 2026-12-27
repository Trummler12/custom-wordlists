// The coverage pages as a category tree, for the page's navigation: the main app's tree
// (lib/tree's buildTree) over one stand-in topic per page. Pure, so it is tested in node.

import { buildTree, type CatNode, titleCase } from "../lib/tree";
import type { CategoryMeta, TopicSummary } from "../lib/types";
import { displayName } from "../lib/words";
import { coverageTopicOf } from "./route";

/** The deepest category every one of `paths` sits in ("" when they share none). */
function commonCategory(paths: string[]): string {
  const split = paths.map((p) => p.split("/").filter(Boolean));
  const out: string[] = [];
  for (let i = 0; split.every((s) => i < s.length && s[i] === split[0][i]); i++) out.push(split[0][i]);
  return out.join("/");
}

/** One stand-in topic per coverage page, in the manifest's (tree) order: the first topic
 *  that feeds the page lends its title and icon, and it hangs where all its topics meet
 *  (the per-continent countries under Geography › Human, the Games' sports under Sports ›
 *  Games). Its id is the page, so `coverageTopicOf` maps it back. */
export function pageTopics(topics: readonly TopicSummary[], pages: readonly string[]): TopicSummary[] {
  const byPage = new Map<string, TopicSummary[]>();
  for (const t of topics) {
    const page = coverageTopicOf(t);
    if (page && pages.includes(page)) {
      const list = byPage.get(page);
      if (list) list.push(t);
      else byPage.set(page, [t]);
    }
  }
  return [...byPage].map(([page, ts]) => ({
    ...ts[0],
    id: page,
    path: "",
    category: commonCategory(ts.map((t) => t.category)),
  }));
}

/** The tree of coverage pages: only the categories that hold one. */
export function coverageTree(topics: readonly TopicSummary[], pages: readonly string[]): CatNode {
  return buildTree(pageTopics(topics, pages));
}

/** A node's pages in the order its tree shows them: its own, then each child's in turn. */
export function pagesOf(node: CatNode): string[] {
  return [...node.topics.map((t) => t.id), ...node.children.flatMap(pagesOf)];
}

/** The category paths from the top down to a page's own category, for its breadcrumb and
 *  for opening the tree along it. */
export function pathTo(root: CatNode, page: string): CatNode[] {
  const walk = (node: CatNode, trail: CatNode[]): CatNode[] | null => {
    if (node.topics.some((t) => t.id === page)) return trail;
    for (const c of node.children) {
      const hit = walk(c, [...trail, c]);
      if (hit) return hit;
    }
    return null;
  };
  return walk(root, []) ?? [];
}

/** A category's name in `lang`: its `_category.json` title (long form), else its folder
 *  title-cased. */
export function categoryName(node: CatNode, categories: Record<string, CategoryMeta> | undefined, lang: string): string {
  const title = categories?.[node.path]?.title;
  return title ? displayName(title, lang).long : titleCase(node.name);
}

/** A page's name in `lang`: the long title where its topic has one. */
export const pageName = (topic: TopicSummary, lang: string): string => displayName(topic.title, lang).long;
