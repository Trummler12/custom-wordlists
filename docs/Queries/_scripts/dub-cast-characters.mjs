// Characters named in a licensor's cast list (character, English actor, Japanese actor) without an item: their Japanese names from
// the work's ja.wikipedia article, whose character entries give the spelling, the reading and the Japanese voice actor. An entry is
// taken when the voice actor AND the reading agree with the cast list (names in kanji / hiragana), or for foreign names in katakana
// when the actor voices one character in both places and the consonants agree.
//   node dub-cast-characters.mjs <rows n|series|lang|season|url|QID> <dir with n.json {pairs:[[char, en actor, ja actor]]}> <report.json>
import "./ua.mjs"; import fs from "node:fs"; import { sparql } from "./wd.mjs";
const [rowsF, dir, out] = process.argv.slice(2), U = a => [...new Set(a)], ch = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, k) => a.slice(k * n, k * n + n));
const rows = fs.readFileSync(rowsF, "utf8").trim().split(/\r?\n/).map(l => l.split("|")), W = {};
for (const [n, , , , url, q] of rows) for (const [c, en, ja] of JSON.parse(fs.readFileSync(`${dir}/${n}.json`, "utf8")).pairs) if (ja) ((W[q] ||= {})[c.replace(/\s*["“][^"”]*["”]\s*/, " ").trim()] ||= { en, ja, url });
const vas = U(Object.values(W).flatMap(x => Object.values(x).map(v => v.ja))), VA = {};
const strip = s => s.normalize("NFD").replace(/\p{M}/gu, "");
// the occupation walk (P279*) in one query with the names times out: class check by the occupation's label instead
for (const p of ch(vas, 25)) for (const b of await sparql(`SELECT DISTINCT ?n ?x ?j WHERE { VALUES ?l { ${p.map(n => `${JSON.stringify(n)}@en ${JSON.stringify(n)}@mul`).join(" ")} } ?x rdfs:label|skos:altLabel ?l ; wdt:P31 wd:Q5 ; wdt:P106 ?o ; rdfs:label ?j . ?o rdfs:label ?ol FILTER(LANG(?ol)="en" && CONTAINS(LCASE(?ol), "voice act")) FILTER(LANG(?j)="ja") BIND(STR(?l) AS ?n) }`)) (VA[b.n] ||= new Set()).add(b.j.replace(/\s/g, ""));
const wp = async p => (await (await fetch("https://ja.wikipedia.org/w/api.php?format=json&formatversion=2&" + p)).json());
const K = { きゃ: "kya", きゅ: "kyu", きょ: "kyo", しゃ: "sha", しゅ: "shu", しょ: "sho", ちゃ: "cha", ちゅ: "chu", ちょ: "cho", にゃ: "nya", にゅ: "nyu", にょ: "nyo", ひゃ: "hya", ひゅ: "hyu", ひょ: "hyo", みゃ: "mya", みゅ: "myu", みょ: "myo", りゃ: "rya", りゅ: "ryu", りょ: "ryo", ぎゃ: "gya", ぎゅ: "gyu", ぎょ: "gyo", じゃ: "ja", じゅ: "ju", じょ: "jo", びゃ: "bya", びゅ: "byu", びょ: "byo", ぴゃ: "pya", ぴゅ: "pyu", ぴょ: "pyo", しぇ: "she", じぇ: "je", ちぇ: "che", てぃ: "ti", でぃ: "di", ふぁ: "fa", ふぃ: "fi", ふぇ: "fe", ふぉ: "fo", うぃ: "wi", うぇ: "we", うぉ: "wo", ゔぁ: "va", ゔぃ: "vi", ゔぇ: "ve", ゔぉ: "vo", ゔ: "vu" };
"あa いi うu えe おo かka きki くku けke こko さsa しshi すsu せse そso たta ちchi つtsu てte とto なna にni ぬnu ねne のno はha ひhi ふfu へhe ほho まma みmi むmu めme もmo やya ゆyu よyo らra りri るru れre ろro わwa をo んn がga ぎgi ぐgu げge ごgo ざza じji ずzu ぜze ぞzo だda ぢji づzu でde どdo ばba びbi ぶbu べbe ぼbo ぱpa ぴpi ぷpu ぺpe ぽpo ぁa ぃi ぅu ぇe ぉo".split(" ").forEach(x => { K[x[0]] = x.slice(1); });
const roma = s => { s = s.replace(/[ァ-ヴ]/g, c => String.fromCharCode(c.charCodeAt(0) - 96)).replace(/ー/g, ""); let o = ""; for (let i = 0; i < s.length;) { if (s[i] === "っ") { const n = K[s.slice(i + 1, i + 3)] || K[s[i + 1]] || ""; o += n[0] || ""; i++; continue; } const t = K[s.slice(i, i + 2)]; if (t) { o += t; i += 2; } else { o += K[s[i]] ?? s[i]; i++; } } return o; };
const flat = s => strip(s).toLowerCase().replace(/[^a-z]/g, "").replace(/ou|oo|oh(?![aiueo])/g, "o").replace(/uu/g, "u").replace(/ei/g, "e").replace(/aa/g, "a").replace(/ii/g, "i").replace(/mb/g, "nb").replace(/mp/g, "np");
const cons = s => flat(s).replace(/ph/g, "f").replace(/th/g, "s").replace(/ck|c(?!h)|q/g, "k").replace(/x/g, "ks").replace(/l/g, "r").replace(/v/g, "b").replace(/[aeiouyhw]/g, "").replace(/(.)\1+/g, "$1");
const sim = (a, b) => { const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 0; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); return 1 - d[a.length][b.length] / Math.max(a.length, b.length, 1); };
const plain = s => s.replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>|<!--[\s\S]*?-->/g, "").replace(/\{\{(?:Anchors?|Vanc|Visible anchor)\|([^{}|]*)[^{}]*\}\}/gi, "$1").replace(/\{\{(?:読み仮名(?:_ruby不使用)?|ruby|ルビ)\|([^{}|]*)\|([^{}|]*)[^{}]*\}\}/gi, "$1（$2）").replace(/\[\[(?:[^\[\]|]*\|)?([^\[\]|]*)\]\]/g, "$1").replace(/\{\{[^{}]*\}\}/g, "").replace(/'''?|<\/?(?:small|span|b|div)[^>]*>/g, "");
const rep = {};
for (const [q, cast] of Object.entries(W)) {
  const T = U((await sparql(`SELECT DISTINCT ?t WHERE { VALUES ?w { wd:${q} } { BIND(?w AS ?x) } UNION { ?w wdt:P144 ?x } UNION { ?w wdt:P179 ?x } UNION { ?w wdt:P8345 ?x } UNION { ?w wdt:P144/wdt:P8345 ?g . ?x wdt:P8345 ?g ; wdt:P31 ?c . FILTER(?c IN (wd:Q21198342, wd:Q8274, wd:Q104213567)) } ?t schema:about ?x ; schema:isPartOf <https://ja.wikipedia.org/> }`)).map(b => decodeURIComponent(b.t.split("/wiki/")[1])));
  const more = []; for (const t of T) { const j = await wp(`action=query&prop=links&pllimit=500&redirects=1&titles=${encodeURIComponent(t)}`); more.push(...(j.query?.pages?.[0]?.links || []).map(l => l.title).filter(l => /登場人物|キャラクター一覧/.test(l) && l.startsWith(t.replace(/ \(.*/, "").slice(0, 3)))); }
  const E = []; for (const t of U([...T, ...more]).slice(0, 8)) { const j = await wp(`action=parse&prop=wikitext&redirects=1&page=${encodeURIComponent(t)}`), w = plain(j.parse?.wikitext || "").replace(/<br\s*\/?>/g, "\n"); let cur = null;
    for (const l of w.split("\n")) { const h = l.match(/^[;；]\s*(.+)/) || l.match(/^={3,5}\s*(.+?)\s*=+$/); if (h) { cur = { t, name: h[1], va: "", text: "" }; E.push(cur); } if (cur && /(声|演|CV)\s*[-－–—:：／\/]|声優/.test(l) && cur.va.length < 300) cur.va += l.replace(/\s/g, "") + "|"; } await new Promise(r => setTimeout(r, 300)); }
  for (const e of E) { const m = e.name.replace(/\s*(声|CV)\s*[-－:：].*$/, "").match(/^([^（(]+?)\s*[（(]\s*([ぁ-ゖァ-ヺー・＝=\s　、]+?)\s*(?:[,、，\/].*)?[）)]/); e.ja = (m ? m[1] : e.name.replace(/\s*[（(].*$/, "").replace(/\s*(声|CV)\s*[-－:：].*$/, "")).trim(); e.yomi = m ? m[2].replace(/[、].*$/, "").trim() : /^[ぁ-ゖァ-ヺー・＝=\s　]+$/.test(e.ja) ? e.ja : ""; }
  const R = rep[q] = { title: T, entries: E.length, ok: {}, open: {} };
  const jaCount = {}; for (const v of Object.values(cast)) jaCount[v.ja] = (jaCount[v.ja] || 0) + 1;
  for (const [c, v] of Object.entries(cast)) { const J = VA[v.ja] || new Set(), hit = E.filter(e => [...J].some(j => e.va.includes(j)) && e.ja && e.ja.length < 40);
    const names = c.split(/\s*\/\s*/), score = e => Math.max(...names.map(n => { const tk = n.replace(/\(.*?\)/g, "").split(/\s+/).map(flat).filter(Boolean).sort().join(""), yt = e.yomi.split(/[\s　・＝=]+/).map(x => flat(roma(x))).filter(Boolean).sort().join(""); return Math.max(sim(tk, yt), sim(cons(n), cons(roma(e.yomi.replace(/[\s　・]/g, ""))))); }));
    const kat = e => /^[ァ-ヺー・＝=\s　A-Za-z.]+$/.test(e.ja), best = hit.map(e => [score(e), e]).sort((a, b) => b[0] - a[0]);
    const uniq = U(best.filter(x => x[0] >= .999 || x[0] === best[0][0]).map(x => x[1].ja.replace(/\s/g, "")));
    if (best.length && uniq.length === 1 && (best[0][0] >= .85 || (kat(best[0][1]) && best[0][0] >= .6 && jaCount[v.ja] === 1))) R.ok[c] = { ja: best[0][1].ja, yomi: best[0][1].yomi, s: +best[0][0].toFixed(2), page: best[0][1].t, ...v, va: [...J][0] };
    else R.open[c] = `${v.ja} (${J.size ? [...J][0] : "no ja name"}): ${best.slice(0, 3).map(x => x[1].ja + "/" + x[1].yomi + " " + x[0].toFixed(2)).join("; ") || "no entry with this voice"}`; }
  console.log(`${q} ${T.join(", ")} entries ${E.length} | ok ${Object.keys(R.ok).length} | open ${Object.keys(R.open).length}`);
}
fs.writeFileSync(out, JSON.stringify(rep, null, 1));
