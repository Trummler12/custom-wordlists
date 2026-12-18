// Two QS batches of one account against a per-account limit of 90 per 60 s.
// Bot logic as in qs_bot.rs: on a throttle error delay = clamp(delay*2, 5, 60) s, sleep, retry (max 10);
// on success sleep(delay) then delay = max(delay/2, floor). c = seconds one API call takes.
function sim({ c, floor = 0, mode, retry = true, reset = false, T = 3600 }) {
  const lim = 90, W = 60; let hits = []; // timestamps of counted calls
  const allowed = t => { if (mode === "fixed") { const w = Math.floor(t / W); return hits.filter(h => Math.floor(h / W) === w).length < lim; }
    return hits.filter(h => h > t - W).length < lim; }; // sliding
  const bots = [0, 1].map(() => ({ t: 0, d: floor, done: 0, fail: 0, tries: 0 }));
  for (;;) { const b = bots.reduce((a, x) => x.t < a.t ? x : a); if (b.t > T) break;
    const t = b.t + c;
    if (allowed(t)) { hits.push(t); b.done++; b.tries = 0; b.t = t + (reset ? floor : b.d); b.d = reset ? floor : Math.max(b.d / 2, floor); }
    else if (!retry) { b.fail++; b.t = t; }
    else { b.d = Math.min(Math.max(b.d * 2, 5), 60); b.tries++; if (b.tries > 10) { b.fail++; b.tries = 0; } b.t = t + b.d; }
    if (hits.length > 400) hits = hits.slice(-200);
  }
  const per = x => (x / (T / 60)).toFixed(1);
  return `${per(bots[0].done + bots[1].done)} / min done, ${per(bots[0].fail + bots[1].fail)} / min failed`;
}
for (const c of [0.5, 1]) console.log(`call ${c} s | success resets the delay: fixed ${sim({ c, mode: "fixed", reset: true })} | sliding ${sim({ c, mode: "sliding", reset: true })}`);
for (const c of [0.5, 1, 1.5, 2]) {
  const free = Math.min(120 / c, 1e9).toFixed(0);
  console.log(`call ${c} s | no limit ${free}/min | cap ${Math.min(90, 120 / c)} | fix fixed-window: ${sim({ c, mode: "fixed" })} | fix sliding: ${sim({ c, mode: "sliding" })} | today (no retry, sliding): ${sim({ c, mode: "sliding", retry: false })}`);
}
