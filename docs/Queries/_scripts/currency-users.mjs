// Currencies (P498 ISO 4217 code) against the ISO 4217 list itself (SIX, the maintenance agency: list-one.xml, one row per
// country or territory and currency): which country / territory items lack *currency* (P38) for a currency ISO lists for them.
// Countries and territories matched by name to items with an ISO 3166-1 code (P297); fund codes (IsFund) and rows for no
// territory (ZZ…, EU) are left out. Writes the gap batch with the SIX list as reference.
//   node currency-users.mjs <list-one.xml>
import fs from "node:fs"; import { sparql } from "./wd.mjs";
const x = fs.readFileSync(process.argv[2], "utf8"), pub = (x.match(/Pblshd="([^"]+)"/) || [])[1];
const rows = [...x.matchAll(/<CcyNtry>([\s\S]*?)<\/CcyNtry>/g)].map(m => { const g = t => (m[1].match(new RegExp(`<${t}[^>]*>([^<]*)</${t}>`)) || [])[1]?.trim() || "";
  return { ctry: g("CtryNm"), name: g("CcyNm"), code: g("Ccy"), fund: /IsFund="true"/.test(m[1]) }; }).filter(r => r.code && !r.fund);
const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/\(THE\)/g, "").replace(/[’'.,]/g, "").replace(/\s+/g, " ").trim();
// ISO's names that no label or alias of the item matches
const BY_HAND = { "BOLIVIA (PLURINATIONAL STATE OF)": "BO", "CONGO (THE DEMOCRATIC REPUBLIC OF )": "CD", "CONGO": "CG", "IRAN (ISLAMIC REPUBLIC OF)": "IR", "KOREA (THE DEMOCRATIC PEOPLES REPUBLIC OF)": "KP",
  "KOREA (THE REPUBLIC OF)": "KR", "LAO PEOPLES DEMOCRATIC REPUBLIC": "LA", "MICRONESIA (FEDERATED STATES OF)": "FM", "MOLDOVA (THE REPUBLIC OF)": "MD", "TANZANIA, UNITED REPUBLIC OF": "TZ",
  "VENEZUELA (BOLIVARIAN REPUBLIC OF)": "VE", "VIRGIN ISLANDS (BRITISH)": "VG", "VIRGIN ISLANDS (US)": "VI", "SAINT HELENA, ASCENSION AND TRISTAN DA CUNHA": "SH", "PALESTINE, STATE OF": "PS",
  "TAIWAN (PROVINCE OF CHINA)": "TW", "HOLY SEE": "VA", "TÜRKİYE": "TR", "TURKIYE": "TR", "CÔTE D'IVOIRE": "CI", "COTE DIVOIRE": "CI", "BONAIRE, SINT EUSTATIUS AND SABA": "BQ", "SINT MAARTEN (DUTCH PART)": "SX",
  "SAINT MARTIN (FRENCH PART)": "MF", "HEARD ISLAND AND McDONALD ISLANDS": "HM", "UNITED STATES MINOR OUTLYING ISLANDS": "UM", "FALKLAND ISLANDS [MALVINAS]": "FK", "RUSSIAN FEDERATION": "RU", "SYRIAN ARAB REPUBLIC": "SY",
  "UNITED KINGDOM OF GREAT BRITAIN AND NORTHERN IRELAND": "GB", "UNITED STATES OF AMERICA": "US", "VIET NAM": "VN", "BRUNEI DARUSSALAM": "BN", "CABO VERDE": "CV", "ESWATINI": "SZ", "CZECHIA": "CZ", "NETHERLANDS": "NL",
  "MACEDONIA (THE FORMER YUGOSLAV REPUBLIC OF)": "MK", "NORTH MACEDONIA": "MK", "KOSOVO": null, "CHINA": "CN", "CONGO (THE DEMOCRATIC REPUBLIC OF THE)": "CD", "CONGO (THE)": "CG", "FALKLAND ISLANDS (THE) [MALVINAS]": "FK",
  "KOREA (THE DEMOCRATIC PEOPLE’S REPUBLIC OF)": "KP", "MACAO": "MO", "PITCAIRN": "PN", "VIRGIN ISLANDS (U.S.)": "VI" };
const C = await sparql(`SELECT ?c ?a2 ?l WHERE { ?c wdt:P297 ?a2 . FILTER NOT EXISTS { ?c wdt:P576 [] } { ?c rdfs:label ?l FILTER(LANG(?l)="en") } UNION { ?c skos:altLabel ?l FILTER(LANG(?l)="en") } }`);
const byName = {}, byA2 = {}; for (const b of C) { const q = b.c.split("/").pop(); byA2[b.a2] = q; byName[norm(b.l)] ??= q; }
const cur = {}; for (const b of await sparql(`SELECT ?k ?code WHERE { ?k wdt:P498 ?code . FILTER NOT EXISTS { ?k wdt:P582 [] } }`)) (cur[b.code] ||= []).push(b.k.split("/").pop());
const has = new Set((await sparql(`SELECT ?c ?k WHERE { ?c wdt:P297 [] ; p:P38/ps:P38 ?k . }`)).map(b => b.c.split("/").pop() + "|" + b.k.split("/").pop()));
const L = [`Countries and territories: currency (P38) as the ISO 4217 list (SIX, published ${pub}) gives it, where the item lacked it`], none = new Set(), amb = new Set();
for (const r of rows) { const key = r.ctry.replace(/\s+/g, " "), a2 = key in BY_HAND ? BY_HAND[key] : null, c = a2 ? byA2[a2] : byName[norm(key)];
  if (key in BY_HAND && a2 === null) continue; if (!c) { none.add(key); continue; }
  const ks = cur[r.code] || []; if (ks.length !== 1) { amb.add(`${r.code} (${ks.length} items)`); continue; }
  if (has.has(c + "|" + ks[0])) continue;
  L.push(`${c}|P38|${ks[0]}|S248|Q46755|S854|"https://www.six-group.com/en/products-services/financial-information/data-standards.html"|S813|+${new Date().toLocaleDateString("sv-SE")}T00:00:00Z/11`); }
const out = new URL(`../_data/QuickStatements/backlog/${new Date().toLocaleDateString("sv-SE")}_currency-users-iso4217.txt`, import.meta.url);
fs.writeFileSync(out, [...new Set(L)].join("\n") + "\n");
console.log("rows", rows.length, "| missing P38", new Set(L).size - 1, "| names not matched:", [...none].join("; "), "| codes not on one item:", [...amb].join(", "));
