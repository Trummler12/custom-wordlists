// @ts-nocheck — untyped-by-design script mirror; its behaviour is pinned to the typed
// source by omissions-parity.test.ts. The skip stops that test's import from pulling
// this plain-JS file (the scripts are outside the typed surface) into svelte-check.
//
// Matching entries against a list's omission rules, for the scripts.
//
// This mirrors src/lib/omitted.ts, which is the tested copy — a .mjs script can't
// import TypeScript, the same reason LANG_RE is duplicated against the schema.
// Keeping ONE copy on this side at least means the validator, the manifest
// builder and the report can't drift apart from each other.

import { readFileSync } from "node:fs";

/** The key naming the languages an entry has no name in — see UNKNOWN in
 *  src/lib/words.ts. Not a language, and not a name. */
export const UNKNOWN = "?";

/** The name form keys, from their one list (as src/lib/nameForms.ts reads it). */
export const FORM_KEYS = JSON.parse(
  readFileSync(new URL("../../schema/name-variants.json", import.meta.url), "utf8"),
).forms.map((f) => f.key);

/** Whether an object entry is a named-forms entry rather than a language map. */
export const isNamedForms = (word) => FORM_KEYS.some((k) => k in word);

/** A form's values as a list, rank marks (`{ "+": v }`, `{ "-": v }`) unwrapped. */
export const formValues = (v) =>
  (v === undefined ? [] : Array.isArray(v) ? v : [v]).map((x) => (x && typeof x === "object" && ("+" in x || "-" in x) ? (x["+"] ?? x["-"]) : x));

/** Every string an entry carries, across its forms and languages. A named-forms
 *  entry localizes per field (every form, lists flattened); anything else
 *  is a language map whose values are themselves entries. `?` is skipped: it holds
 *  language codes, and a glob is here to match names, not tags. Mirrors
 *  src/lib/omitted.ts (kept in parity by omissions-parity.test.ts). */
export function entryForms(word) {
  if (typeof word === "string") return [word];
  const parts = isNamedForms(word)
    ? FORM_KEYS.flatMap((k) => formValues(word[k]))
    : Object.entries(word).filter(([k]) => k !== UNKNOWN).map(([, v]) => v);
  return parts.filter((p) => p !== undefined).flatMap(entryForms);
}

/** The languages an entry declares it has no name in. */
export function unknownLangs(word) {
  const v = typeof word === "string" ? undefined : word[UNKNOWN];
  return Array.isArray(v) ? v : [];
}

/** A whole-name glob as a RegExp: `*` any run, `?` one character, `[0-9]` a class. */
export function globToRegExp(glob) {
  let out = "";
  for (let i = 0; i < glob.length; i++) {
    const c = glob[i];
    if (c === "*") out += ".*";
    else if (c === "?") out += ".";
    else if (c === "[") {
      const end = glob.indexOf("]", i + 1);
      if (end === -1) out += "\\[";
      else {
        out += glob.slice(i, end + 1);
        i = end;
      }
    } else out += c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  return new RegExp(`^${out}$`, "u");
}

/** A predicate for one rule: matches an entry when any of its language forms
 *  matches any of the rule's globs, unless the name is listed in `except`. */
export function ruleMatcher(rule) {
  const patterns = [rule.match].flat().map(globToRegExp);
  const except = rule.except ?? [];
  return (entry) => {
    const forms = entryForms(entry);
    return !except.some((x) => forms.includes(x)) && forms.some((f) => patterns.some((p) => p.test(f)));
  };
}

/** Every rule a group declares, with which array it came from. */
export function rulesOf(group) {
  return [
    ...(group.omitted ?? []).map((rule) => ({ rule, kind: "omitted" })),
    ...(group.omittable ?? []).map((rule) => ({ rule, kind: "omittable" })),
  ];
}

/** All of a group's entries, tiers flattened. */
export function groupEntries(group) {
  return [...(group.words ?? []), ...(group.tiers ?? []).flat()];
}
