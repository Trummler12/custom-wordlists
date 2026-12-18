// The name forms an entry may carry, from their one list (schema/name-variants.json), so
// resolving, rendering and matching all walk the same keys. "Name form", not "variant":
// a variant here is a way a language is written (locale/variants.ts: romaji, es-419).

import list from "../../schema/name-variants.json";
import type { ResolvedForms } from "./types";

export type FormKey = keyof ResolvedForms;

/** Every form key, in the list's order. */
export const FORM_KEYS = list.forms.map((f) => f.key) as FormKey[];

/** The forms that may hold several values (old names, others). */
export const LIST_FORMS: ReadonlySet<FormKey> = new Set(list.forms.filter((f) => f.list).map((f) => f.key as FormKey));

/** Whether an object entry is a named-forms entry (rather than a language map). */
export const isNamedForms = (obj: object): boolean => FORM_KEYS.some((k) => k in obj);

/** The form the `long` names mode reads: official, else full, else the hand-curated long. */
export const longForm = (w: ResolvedForms): string | undefined => w.official ?? w.full ?? w.long;
