// The target game's custom-wordlist rules (PLANNING §4/§6.2). The only preset so
// far; a second game would live beside it and become a selectable option.

export const SKRIBBL = {
  separator: ",",
  minWords: 10,
  maxWordLen: 32,
  maxTotal: 20000,
} as const;

/** Letters the data keeps in their correct form but the game can't be expected to take or a
 *  player to type: the click letters and the modifier apostrophes of Khoisan and Polynesian
 *  names, swapped for the ASCII stand-ins their own literature uses (*!Kung*, *N||ng*). ǂ has
 *  no settled stand-in and stays until a test in the game says otherwise (Trummler,
 *  2026-12-22: tried as proposed, other ways if it fails). */
const TYPABLE: Readonly<Record<string, string>> = { "ǃ": "!", "ǀ": "|", "ǁ": "||", "ʼ": "'", "ʻ": "'" };
const UNTYPABLE = new RegExp(`[${Object.keys(TYPABLE).join("")}]`, "gu");

/** A name as the output hands it to the game. */
export const typable = (form: string): string => form.replace(UNTYPABLE, (c) => TYPABLE[c]);
