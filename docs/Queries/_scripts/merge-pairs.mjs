// QuickStatements lines that merge duplicate items so that the source really ends up as a redirect. QS's MERGE skips conflicting
// descriptions, which leaves them on the source, and a non-empty source gets no redirect. So: a conflicting label is set on the
// source to the target's value first (the old value kept as an alias on the target), then MERGE; then the source, now without
// labels, gets the target's descriptions where they differed, and a second MERGE empties it.
//   node merge-pairs.mjs <source>:<target> […]   (prints the lines; refuses pairs whose sitelinks clash)
import "./ua.mjs";
const pairs = process.argv.slice(2).map(p => p.split(":"));
const ids = [...new Set(pairs.flat())];
const E = {};
for (let k = 0; k < ids.length; k += 50) Object.assign(E, (await (await fetch(`https://www.wikidata.org/w/api.php?action=wbgetentities&ids=${ids.slice(k, k + 50).join("|")}&props=labels|descriptions|aliases|sitelinks&format=json`)).json()).entities);
// a source label not worth keeping as an alias: a bracketed or franchise-qualified form of the name
const JUNK = /\(|valorant|overwatch/i;
const out = [];
for (const [s, t] of pairs) {
  const S = E[s], T = E[t], clash = Object.keys(S.sitelinks || {}).filter(w => T.sitelinks?.[w]);
  if (clash.length) { console.error(`${s} -> ${t}: sitelinks clash on ${clash.join(", ")}, left out`); continue; }
  const has = (l, v) => [T.labels?.[l]?.value, ...(T.aliases?.[l] || []).map(a => a.value)].some(x => x?.toLowerCase() === v.toLowerCase());
  for (const [l, { value }] of Object.entries(S.labels || {})) { const tv = T.labels?.[l]?.value; if (!tv || tv === value) continue;
    if (!JUNK.test(value) && !has(l, value)) out.push(`${t}|A${l}|${JSON.stringify(value)}`);
    out.push(`${s}|L${l}|${JSON.stringify(tv)}`); }
  out.push(`MERGE|${s}|${t}`);
  const d = Object.entries(S.descriptions || {}).filter(([l, { value }]) => T.descriptions?.[l] && T.descriptions[l].value !== value);
  for (const [l] of d) out.push(`${s}|D${l}|${JSON.stringify(T.descriptions[l].value)}`);
  if (d.length) out.push(`MERGE|${s}|${t}`); }
console.log(out.join("\n"));
