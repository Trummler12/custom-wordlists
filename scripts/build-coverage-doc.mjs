#!/usr/bin/env node
// Writes docs/Coverage.md and its cell images (docs/assets/coverage/*.svg) from the coverage page's
// own sources: the cases and their sample cells (src/coverage/legend.ts), how a cell is drawn
// (src/coverage/marks.ts), the English texts (src/locale/en.ts), the fill colours
// (src/styles/themes.css, colors.css) and the counts in data/coverage/. So the document can't
// drift from the page; only the list of cases we did not define is written here by hand.
//
//   node scripts/build-coverage-doc.mjs
//
// Run it after the case system or the coverage data changes.

import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { register } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const DOC = join(ROOT, "docs", "Coverage.md");
const IMG = join(ROOT, "docs", "assets", "coverage");

register("./lib/ts-hooks.mjs", import.meta.url);
const src = (p) => import(pathToFileURL(join(ROOT, "src", p)).href);
const { CASES } = await src("coverage/legend.ts");
const { drawingOf, hasMarks, shapesOf } = await src("coverage/marks.ts");
const { caseCosmetic, countCases, nested } = await src("coverage/cases.ts");
const { signOf } = await src("coverage/states.ts");
const ui = (await src("locale/en.ts")).en.coveragePage;

// --- colours: --fill-* (themes.css, light theme) => --color-* (colors.css) => hex ------------
const themes = await readFile(join(ROOT, "src", "styles", "themes.css"), "utf8");
const colors = await readFile(join(ROOT, "src", "styles", "colors.css"), "utf8");
const hexOf = (name) => colors.match(new RegExp(`--${name}:\\s*(#[0-9a-f]+)`, "i"))?.[1];
const HEX = {};
for (const [, fill, value] of themes.matchAll(/--fill-([a-z]+):\s*([^;]+);/g)) {
  if (HEX[fill]) continue; // the first (light) theme only
  const ref = value.match(/var\(--([a-z0-9-]+)\)/)?.[1];
  HEX[fill] = ref ? hexOf(ref) : "#ffffff"; // "Canvas": the page's own background
}
const SIGN = {}; // the dark signs on the lighter fills; white elsewhere
for (const [, fill, ref] of themes.matchAll(/--sign-on-([a-z]+):\s*var\(--([a-z0-9-]+)\)/g)) SIGN[fill] ??= hexOf(ref);

// --- one cell as an image -----------------------------------------------------------------
const xml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const sample = (c) => ({ qid: c.id, ...(c.miss ? { miss: ["x"] } : c.cell ? { c: { x: c.cell } } : {}) });
function cellSvg(c) {
  const it = sample(c);
  const cell = it.c?.x;
  const d = drawingOf(cell, !!c.miss, true);
  const edge = 'stroke="#fff" stroke-width="0.6" vector-effect="non-scaling-stroke"';
  const shapes = hasMarks(cell, true) || cell?.k?.includes("scr") ? shapesOf(d) : [];
  const body = shapes
    .map((s) => {
      if (s.kind === "poly") return `<polygon points="${s.points}" fill="${HEX[s.fill]}" ${edge}/>`;
      const at = `x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}"`;
      if (s.edge === "dashed") return `<rect ${at} fill="none" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 2" vector-effect="non-scaling-stroke"/>`;
      return `<rect ${at} fill="${HEX[s.fill]}"${s.edge === "white" ? ` ${edge}` : ""}/>`;
    })
    .join("");
  const size = d.fill === "out" ? 46 : 58;
  const sign = `<text x="50" y="52" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-weight="bold" font-size="${size}" fill="${SIGN[d.fill] ?? "#fff"}">${xml(signOf(it, "x"))}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 100 100"><rect width="100" height="100" fill="${HEX[d.fill]}"/>${body}${sign}</svg>\n`;
}

// --- the counts (src/coverage/cases.ts, as the case count page counts) ----------------------
const counts = Object.fromEntries(CASES.map((c) => [c.id, 0]));
let cells = 0;
const topics = (await readdir(join(ROOT, "data", "coverage"))).filter((f) => f.endsWith(".json") && !f.endsWith(".variants.json")).sort();
for (const f of topics) {
  const { meta, items } = JSON.parse(await readFile(join(ROOT, "data", "coverage", f), "utf8"));
  const n = countCases(meta.langs, items);
  cells += n.cells;
  for (const c of CASES) counts[c.id] += n.byCase[c.id];
}

// --- the document ---------------------------------------------------------------------------
const plain = (s) => s.replace(/\{\/?[a-z]+\}/g, "");
const num = (n) => n.toLocaleString("en-US");
const cosmeticCase = caseCosmetic;
const t = ui.legend.table;
function caseTable(special) {
  const rows = [`| Cell | Case | ${t.columns.label} | ${t.columns.mul} | ${t.columns.wiki} | ${t.columns.special} | Cells |`, "| :-: | --- | :-: | :-: | :-: | --- | --: |"];
  for (const c of CASES.filter((x) => !!x.special === special)) {
    const text = xml(plain(ui.legend.cases[c.id])) + (cosmeticCase(c) ? ` ${ui.legend.cosmetic}` : "");
    // Escaped: GitHub reads "<label" as a tag and drops it.
    const cond = c.cond.slice(0, 3).map((k) => xml(t.conds[k].text).replace(/\|/g, "\\|"));
    const own = c.cond[3] ? xml(t.conds[c.cond[3]].text) : "";
    const sp = cosmeticCase(c) ? (own ? `${t.cosmeticShort}, ${own}` : t.cosmetic) : own;
    rows.push(`| <img src="assets/coverage/${c.id}.svg" width="22" height="22" alt="${xml(signOf(sample(c), "x"))}"> | ${c.parent ? "↳ " : ""}${text} | ${cond.join(" | ")} | ${sp} | ${num(counts[c.id])} |`);
  }
  return rows.join("\n");
}

// The cases we looked at and did not define, by how firmly. Counts from probes over every
// coverage dump (2026-12-17); see _untracked/PR/40-cases.md for the working notes.
const NOT_DEFINED = [
  [
    "On hold: would fit, waits for a reason",
    [
      ["Look-alikes in the label, split by kind: letters of another script / a sign in place of a letter / the other Chinese script", "3 / 1 / 0", "too few cells, and no drawing tells three kinds apart in the one corner"],
      ["\"↪\" (no label) split by the *intentional* badge", "4 in all", "the label is missing either way, so the work stays the same"],
      ["Click letters in the word lists", "1", "a label corrected to ǃ is hard to type; the builds may want to fold ǃ ǀ ǁ to ! | ‖ for the game"],
    ],
  ],
  [
    "Looked at, not worth a case",
    [
      ["`mul` confirmed by a label / only by a Wikipedia title", "729 / 0", "nothing to tell apart"],
      ["A bracket holding an alias / another language's label", "2 / 1", "too few cells"],
      ["The title differs in punctuation / only in spaces", "159 / 5", "too few to split, and the fix is the same"],
      ["A short name (P1813) not mirrored as an alias", "297", "the builds read it anyway, and Wikidata asks for no mirror"],
      ["Descriptions in another language or script", "13 of 45,509", "no case reads descriptions, so the dumps don't carry them; the few errors went to Wikidata directly"],
    ],
  ],
  [
    "Rejected: the data is right",
    [
      ["A lower-case label in a mostly capitalized column", "173", "nearly all correct: German adjectives (*limburgische Sprache*), Greek"],
      ["Quotes and apostrophes in a label", "419", "part of the names (*Ju/'hoan*)"],
      ["Other punctuation in a label", "14", "part of the names (*Washington, D.C.*)"],
      ["A label with no article in its language while 20+ other Wikipedias have one", "772", "a missing article, not a data error"],
      ["A label that is another item's alias", "246", "the mirror of \"an alias is another item's label\", counted once, from the alias side"],
    ],
  ],
  [
    "Planned",
    [
      ["The title is an old (ℓ), official, short or full name of the item", "–", "waits until the lists carry these name forms"],
    ],
  ],
];

// The cases whose subcases are (partly) cells of another state, named by sign: "the subcases
// of "¿"", "some subcases of ")("".
const ownSubs = [...new Set(CASES.filter((c) => c.parent && !nested(c)).map((c) => c.parent))]
  .map((p) => {
    const subs = CASES.filter((c) => c.parent === p);
    const sign = signOf(sample(CASES.find((c) => c.id === p)), "x");
    return `${subs.every((c) => !nested(c)) ? "the" : "some"} subcases of "${sign}"`;
  })
  .join(", ")
  .replace(/, ([^,]*)$/, " and $1");
const doc = [
  "# Language coverage",
  "",
  "<!-- Generated by scripts/build-coverage-doc.mjs: edit the sources it names, then run it again. -->",
  "",
  "Each topic built from Wikidata has a coverage page (for example [Sports](https://trummler12.github.io/custom-wordlists/coverage/sports)): one row per item, one column per language, and in each cell how well Wikidata names the item in that language. This document lists every case a cell can show, how it is drawn, and how often it occurs.",
  "",
  "## Reading a cell",
  "",
  "- **Fill and sign** give the state, graded from green (nothing to do) through yellow and orange to red. The sign says whether the cell needs work: \"✓\" and \"M\" never do, every other sign does. On a label, the sign names its most serious issue: \"¿\" > \")(\" > \"/\" > \"ℓ\" > \"e\" > \"⇄\" > \"2\" > \"1\" > \"w\" > \"✓\".",
  "- **Bands, corners and notches** mark the subcases. A mark is *cosmetic* when fixing it changes nothing a word list shows; the page hides those until its **Cosmetic** box is ticked.",
  "- **The hover** names the label, then `mul`, the aliases and the Wikipedia title where the case involves them, each followed by what is wrong with it.",
  "- **A purple frame** around a row: its `mul` label is in a non-Latin script, so no Latin-script language can take it.",
  "- **The Variant menu** beside the row count switches the cells from the label states to a name form (official, short, old, old short): each cell counts the form's values in that language, its colour how many compete, its hover lists them with their rank and dates.",
  "",
  `${plain(ui.legend.action)}`,
  "",
  `## The cases`,
  "",
  `Cells per case across ${topics.length} topics and ${num(cells)} cells, from the coverage data as last built. "✓" counts the cells that show it. A subcase (↳) counts every cell that carries its mark, whatever sign the cell shows; ${ownSubs} are cells in another state, listed with their case for what they share. One cell can carry several marks. The [case count page](https://trummler12.github.io/custom-wordlists/coverage/cases) shows the same numbers per topic, and every combination of marks.`,
  "",
  "### Core states",
  "",
  caseTable(false),
  "",
  "### Special cases",
  "",
  caseTable(true),
  "",
  "## Cases we did not define",
  "",
  "Ideas that came up while designing the cases, by how firmly they were set aside.",
  "",
  ...NOT_DEFINED.flatMap(([title, rows]) => [`### ${title}`, "", "| Case | Cells | Why not |", "| --- | --: | --- |", ...rows.map((r) => `| ${r.map((x) => x.replace(/\|/g, "\\|")).join(" | ")} |`), ""]),
].join("\n");

await rm(IMG, { recursive: true, force: true });
await mkdir(IMG, { recursive: true });
for (const c of CASES) await writeFile(join(IMG, `${c.id}.svg`), cellSvg(c), "utf8");
await writeFile(DOC, doc, "utf8");
console.log(`docs/Coverage.md: ${CASES.length} cases, ${num(cells)} cells in ${topics.length} topics`);
