// The fictional characters of a work's franchise by their Japanese names (ja label and aliases, spaces and ・ dropped):
// the work, its media franchise, the franchise's other works and the works based on it. The class check (subclass of
// fictional character) runs in chunks afterwards: in one query with the franchise it times out for Dragon Ball or One Piece.
import { sparql } from "./wd.mjs";
export const norm = s => (s || "").normalize("NFKC").replace(/[\s・･=＝゠]/g, "");
export async function charactersByJa(R) {
  const rows = await sparql(`SELECT DISTINCT ?c ?ja WHERE { { BIND(wd:${R} AS ?f) } UNION { wd:${R} wdt:P8345|wdt:P144 ?f } UNION { wd:${R} wdt:P8345|wdt:P144/wdt:P8345 ?g . ?f wdt:P8345 ?g } UNION { ?f wdt:P144|wdt:P8345 wd:${R} }
    ?c wdt:P1441|wdt:P8345 ?f . ?c rdfs:label|skos:altLabel ?ja FILTER(LANG(?ja) = "ja") }`, { fresh: true });
  const all = [...new Set(rows.map(b => b.c.split("/").pop()))], ok = new Set();
  for (let k = 0; k < all.length; k += 150) for (const b of await sparql(`SELECT ?c WHERE { VALUES ?c { ${all.slice(k, k + 150).map(q => "wd:" + q).join(" ")} } ?c wdt:P31/wdt:P279* wd:Q95074 }`)) ok.add(b.c.split("/").pop());
  const by = {}; for (const b of rows) { const q = b.c.split("/").pop(); if (ok.has(q)) (by[norm(b.ja)] ||= new Set()).add(q); }
  return by;
}
