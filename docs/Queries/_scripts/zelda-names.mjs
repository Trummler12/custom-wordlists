// Names from the Zelda Wiki's {{Nomenclature}} table (expanded by the API): each name sits in a <span lang="…"> (es-ES and fr-FR
// are the European forms, es-419 and fr-CA the American ones); quotes that attest a name sit in <ref> and go first, or their
// text reads as part of the name (Aba: "Aba No deberías perderte …"). Japanese ruby readings (鳥人間(とりにんげん)) and the
// romanization in brackets are dropped (also nested: ハイラル騎士（青） (Hairaru Kishi (Ao))); a name with "?" is a guess and left out. Shared by zelda-create.mjs and the repair of its 2026-12-11 batch.
const UA = { headers: { "User-Agent": "wordlists-analysis/1.0 (research script)" } }, sleep = ms => new Promise(r => setTimeout(r, ms));
export const api = async q => { for (let a = 0; ; a++) { try { return await fetch(`https://zeldawiki.wiki/w/api.php?format=json&${q}`, { ...UA, signal: AbortSignal.timeout(60000) }).then(r => r.json()); } catch (e) { if (a >= 5) throw e; await sleep(5000 * (a + 1)); } } };
const LANG = { ja: "ja", de: "de", "fr-FR": "fr", "es-ES": "es", it: "it", ko: "ko", "zh-Hans": "zh-hans", "zh-Hant": "zh-hant" };
const text = s => s.replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/<[^>]+>/g, "").replace(/\s*\(''[^)]*''\)/g, "").replace(/\s*\((?=[^()]*[A-Za-zāēīōūǎěǐǒǔ])[^()]*(?:\([^()]*\)[^()]*)?\)$/, "").replace(/\(\)/g, "").replace(/''+/g, "")
  .replace(/([一-龯々])\([ぁ-ゖー]+\)/g, "$1").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
export const names = async t => { const j = await api(`action=expandtemplates&prop=wikitext&title=${encodeURIComponent(t)}&text=${encodeURIComponent("{{Nomenclature}}")}`);
  const w = (j.expandtemplates?.wikitext || "").replace(/<ref[\s\S]*?<\/ref>|<ref[^>]*\/>/g, ""), o = {};
  for (const m of w.matchAll(/<span lang="([^"]+)">([\s\S]*?)<\/span>/g)) { const lg = LANG[m[1]], v = text(m[2]); if (lg && !o[lg] && v && !/[|=\[\]{}"?]/.test(v)) o[lg] = v; }
  return o; };
