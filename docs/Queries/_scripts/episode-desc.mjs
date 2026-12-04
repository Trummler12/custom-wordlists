// Japanese descriptions for anime episodes: a ja label without a ja description collides with any item of the same title and
// none either, and the whole CREATE fails (2026-12-04, about 760 episodes). The number makes each one unique within its series.
import { sparql } from "./wd.mjs";
/** ja label of each series (the en label where there is none), disambiguation in brackets dropped. */
export async function seriesJa(qids) {
  const r = await sparql(`SELECT ?s ?ja ?en WHERE { VALUES ?s { ${[...new Set(qids)].map(q => "wd:" + q).join(" ")} } OPTIONAL { ?s rdfs:label ?ja FILTER(LANG(?ja) = "ja") } OPTIONAL { ?s rdfs:label ?en FILTER(LANG(?en) = "en") } }`, { fresh: true });
  return Object.fromEntries(r.map(b => [b.s, (b.ja || b.en).replace(/\s*[(（][^)）]*[)）]\s*$/, "")]));
}
export const jaEpisode = (series, n) => n ? `テレビアニメ『${series}』の第${n}話` : `テレビアニメ『${series}』のエピソード`;
export const jaOva = (series, n) => n ? `『${series}』のOVA第${n}話` : `『${series}』のOVA`;
