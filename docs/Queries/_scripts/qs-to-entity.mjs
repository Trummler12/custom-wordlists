// A QuickStatements CREATE batch as one wbeditentity edit per new item (Trummler, 2026-12-08: QuickStatements 2 runs at 0.2
// edits/min, and every line is an edit of its own; one edit per item carries the same data at a tenth of the edits or less).
// Converts every CREATE block (labels, descriptions, aliases, sitelinks, statements with qualifiers and one reference per line);
// lines on existing items (Q…|…) and blocks with an unresolved placeholder (ID:…, GCD:…) are left for QuickStatements and
// written to <batch>.rest.txt. The first line of the batch is the edit summary.
//   node qs-to-entity.mjs <batch> [--dry]      --dry: <batch>.entities.jsonl and counts only, nothing is sent
//   --terms: also the label, description and alias lines on existing items (Q…|Les-419|"…"), one edit per item; QuickStatements
//            skips language codes with a digit (es-419, 2026-12-14), this way they go in
//   node qs-to-entity.mjs <batch> --run        logs in with a bot password from Queries/.env or the environment (WD_BOT_USER = "Name@botname",
//                                              WD_BOT_PASS) and creates the items; maxlag=5 on every edit, waits while lagged;
//                                              each created item goes to <batch>.created.tsv (block, QID, P6262 / en label), so a
//                                              rerun skips what is made
// Bot policy: without a bot flag only a test run of a few dozen edits (Wikidata:Bots); the rest after the request is approved.
import fs from "node:fs";
const [, , file] = process.argv, RUN = process.argv.includes("--run"), TERMS = process.argv.includes("--terms"), API = "https://www.wikidata.org/w/api.php";
const UA = { "User-Agent": "wordlists-analysis/1.0 (User:Trummler12)" }, sleep = ms => new Promise(r => setTimeout(r, ms));
const lines = fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "").split(/\r?\n/).filter(l => l.trim());
const summary = lines[0];
// a line in fields; a quoted string may hold "|"
const split = l => { const out = []; let cur = "", q = false;
  for (const ch of l) { if (ch === '"') q = !q; if (ch === "|" && !q) { out.push(cur); cur = ""; } else cur += ch; } out.push(cur); return out; };
// blocks
const blocks = [], rest = [summary], onItem = new Map(); let b = null;
for (const l of lines.slice(1)) {
  if (l === "CREATE") { b = { lines: [] }; blocks.push(b); continue; }
  if (l.startsWith("LAST|") && b) { b.lines.push(split(l)); continue; }
  b = null; const t = TERMS && l.match(/^(Q\d+)\|[LDA][a-z0-9-]+\|/); if (t) { (onItem.get(t[1]) || onItem.set(t[1], { lines: [] }).get(t[1])).lines.push(split(l)); continue; } rest.push(l); }
// property datatypes, once
const props = new Set(); for (const x of blocks) for (const f of x.lines) for (let i = 1; i < f.length; i += 2) if (/^[PS]\d+$/.test(f[i])) props.add("P" + f[i].slice(1));
const TYPE = {}; const pl = [...props];
for (let k = 0; k < pl.length; k += 50) { const j = await (await fetch(`${API}?action=wbgetentities&props=datatype&format=json&ids=${pl.slice(k, k + 50).join("|")}`, { headers: UA })).json();
  for (const [id, e] of Object.entries(j.entities)) TYPE[id] = e.datatype; }
const unq = v => v.replace(/^"|"$/g, "");
const PH = /^(ID:|GCD:|LAST$)/;
// a QuickStatements value as a datavalue of the property's type
const value = (p, v) => { const t = TYPE[p];
  if (PH.test(v)) throw new Error("placeholder " + v);
  if (t === "wikibase-item") return { type: "wikibase-entityid", value: { "entity-type": "item", "numeric-id": +v.slice(1), id: v } };
  if (t === "wikibase-property") return { type: "wikibase-entityid", value: { "entity-type": "property", "numeric-id": +v.slice(1), id: v } };
  if (t === "monolingualtext") { const m = v.match(/^([a-z-]+):"(.*)"$/); return { type: "monolingualtext", value: { language: m[1], text: m[2] } }; }
  if (t === "time") { const m = v.match(/^([+-]\d+-\d\d-\d\dT\d\d:\d\d:\d\dZ)\/(\d+)$/); if (!m) throw new Error("time " + v);
    return { type: "time", value: { time: m[1], timezone: 0, before: 0, after: 0, precision: +m[2], calendarmodel: "http://www.wikidata.org/entity/Q1985727" } }; }
  if (t === "quantity") { const m = v.match(/^([-+]?[\d.]+)(?:U(\d+))?$/); if (!m) throw new Error("quantity " + v);
    const a = (m[1].startsWith("-") || m[1].startsWith("+")) ? m[1] : "+" + m[1];
    return { type: "quantity", value: { amount: a, unit: m[2] ? `http://www.wikidata.org/entity/Q${m[2]}` : "1" } }; }
  if (t === "globe-coordinate") { const m = v.match(/^@([-\d.]+)\/([-\d.]+)$/);
    return { type: "globecoordinate", value: { latitude: +m[1], longitude: +m[2], precision: 0.0001, globe: "http://www.wikidata.org/entity/Q2" } }; }
  return { type: "string", value: unq(v) }; };
const snak = (p, v) => (v === "somevalue" || v === "novalue") ? { snaktype: v, property: p } : { snaktype: "value", property: p, datavalue: value(p, v) };
const entity = blk => { const e = { labels: {}, descriptions: {}, aliases: {}, sitelinks: {}, claims: {} };
  for (const f of blk.lines) { const c = f[1];
    if (/^L[a-z0-9-]+$/.test(c)) e.labels[c.slice(1)] = { language: c.slice(1), value: unq(f[2]) };
    else if (/^D[a-z0-9-]+$/.test(c)) e.descriptions[c.slice(1)] = { language: c.slice(1), value: unq(f[2]) };
    else if (/^A[a-z0-9-]+$/.test(c)) (e.aliases[c.slice(1)] ||= []).push({ language: c.slice(1), value: unq(f[2]), add: "" });
    else if (/^S[a-z_]+$/.test(c)) e.sitelinks[c.slice(1)] = { site: c.slice(1), title: unq(f[2]) };
    else if (/^P\d+$/.test(c)) { const st = { mainsnak: snak(c, f[2]), type: "statement", rank: "normal" }, q = {}, r = {};
      for (let i = 3; i + 1 < f.length; i += 2) { const k = f[i], v = f[i + 1];
        if (k.startsWith("P")) (q[k] ||= []).push(snak(k, v)); else if (k.startsWith("S")) (r["P" + k.slice(1)] ||= []).push(snak("P" + k.slice(1), v)); }
      if (Object.keys(q).length) st.qualifiers = q;
      if (Object.keys(r).length) st.references = [{ snaks: r }];
      (e.claims[c] ||= []).push(st); }
    else throw new Error("command " + c); }
  for (const k of Object.keys(e)) if (!Object.keys(e[k]).length) delete e[k];
  return e; };
const key = blk => { const id = blk.lines.find(f => f[1] === "P6262"), en = blk.lines.find(f => f[1] === "Len"); return unq((id || en || ["", "", "?"])[2]); };
const out = []; let held = 0;
for (const [i, blk] of blocks.entries()) {
  if (blk.lines.some(f => f.slice(2).some(v => PH.test(v)))) { held++; rest.push("CREATE", ...blk.lines.map(f => f.join("|"))); continue; }
  out.push({ i, key: key(blk), data: entity(blk) }); }
for (const [id, blk] of onItem) out.push({ i: "t" + id, id, key: id, data: entity(blk) });
const edits = lines.length - 1 - (rest.length - 1);
console.log(`${file.split(/[\\/]/).pop()}: ${blocks.length} CREATE | ${onItem.size} existing items with terms | ${out.length} as one edit each (QuickStatements: ${edits} edits) | ${held} held for a placeholder | ${rest.length - 1 - held * 0} lines left for QuickStatements`);
if (rest.length > 1) fs.writeFileSync(file.replace(/\.txt$/, ".rest.txt"), rest.join("\n") + "\n");
if (!RUN) fs.writeFileSync(file.replace(/\.txt$/, ".entities.jsonl"), out.map(o => JSON.stringify(o)).join("\n") + "\n");
else await run();

async function run() {
// the bot password lives in _untracked/docs/Queries/.env (inside _untracked/, so git never sees it; the repo root's .env is
// not ignored): WD_BOT_USER=TrummlerBot@qs-to-entity / WD_BOT_PASS=…
const ENV = new URL("../.env", import.meta.url);
if (fs.existsSync(ENV)) for (const l of fs.readFileSync(ENV, "utf8").split(/\r?\n/)) { const m = l.match(/^\s*(WD_BOT_\w+)\s*=\s*(.*?)\s*$/); if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, ""); }
const USER = process.env.WD_BOT_USER, PASS = process.env.WD_BOT_PASS;
if (!USER || !PASS) throw new Error("WD_BOT_USER / WD_BOT_PASS (a bot password, Special:BotPasswords) not set");
const jar = {};
const call = async (params, post) => { const body = new URLSearchParams({ format: "json", ...params });
  const r = await fetch(post ? API : `${API}?${body}`, { method: post ? "POST" : "GET", body: post ? body : undefined,
    headers: { ...UA, Cookie: Object.entries(jar).map(([k, v]) => `${k}=${v}`).join("; ") } });
  for (const c of r.headers.getSetCookie?.() || []) { const [kv] = c.split(";"); const [k, ...v] = kv.split("="); jar[k.trim()] = v.join("="); }
  return { json: await r.json(), retry: +(r.headers.get("retry-after") || 0) }; };
const lt = (await call({ action: "query", meta: "tokens", type: "login" })).json.query.tokens.logintoken;
const li = (await call({ action: "login", lgname: USER, lgpassword: PASS, lgtoken: lt }, true)).json;
if (li.login?.result !== "Success") throw new Error("login: " + JSON.stringify(li));
const csrf = (await call({ action: "query", meta: "tokens" })).json.query.tokens.csrftoken;
const bot = ((await call({ action: "query", meta: "userinfo", uiprop: "rights" })).json.query.userinfo.rights || []).includes("bot");
const log = file.replace(/\.txt$/, ".created.tsv"), done = new Set(fs.existsSync(log) ? fs.readFileSync(log, "utf8").split("\n").filter(Boolean).map(l => l.split("\t")[0]) : []);
let made = 0;
for (const o of out) { if (done.has(String(o.i))) continue;
  for (let tries = 0; ; tries++) {
    const { json: j, retry } = await call({ action: "wbeditentity", ...(o.id ? { id: o.id } : { new: "item" }), data: JSON.stringify(o.data), summary, token: csrf, maxlag: "5", assert: "user", ...(bot ? { bot: "1" } : {}) }, true);
    if (j.entity) { fs.appendFileSync(log, `${o.i}\t${j.entity.id}\t${o.key}\n`); made++; break; }
    const code = j.error?.code;
    if (code === "maxlag") { await sleep(Math.max(retry, 5) * 1000); continue; }
    if (code === "ratelimited" || code === "actionthrottledtext") { await sleep(60000); continue; }
    if (tries < 2 && !code) { await sleep(10000); continue; }
    throw new Error(`block ${o.i} (${o.key}): ${JSON.stringify(j.error || j)}`); }
  if (!bot) await sleep(4000); }
console.log(`created ${made}; log ${log.split(/[\\/]/).pop()}`); }
