// Collects template view/download counts from the counter service into one JSON file,
// so the templates page can rank and sort without asking the counter for every card.
// Usage: node automation/template-stats.mjs <old.json> <out.json>
import fs from 'node:fs';
const [oldPath, outPath] = process.argv.slice(2);
const API = 'https://abacus.jasoncameron.dev', NS = 'tf-alzbymndhr7-templates';
global.window = {}; eval(fs.readFileSync(new URL('../templates/data.js', import.meta.url), 'utf8'));
const ids = window.TF_TEMPLATES.map(t => t.id).concat(['paper-528']);
let old = {}; try { old = JSON.parse(fs.readFileSync(oldPath, 'utf8')).s || {}; } catch {}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(key) {
  for (let i = 0; i < 4; i++) {
    try {
      const r = await fetch(`${API}/get/${NS}/${key}`);
      if (r.status === 404) return 0;
      if (r.ok) return +(await r.json()).value || 0;
      if (r.status === 429) await sleep(5000 * (i + 1));
    } catch { await sleep(2000); }
  }
  return null;
}
const s = {}; let ok = 0, fail = 0, q = ids.slice();
async function worker() {
  while (q.length) {
    const id = q.shift(), prev = old[id] || [0, 0];
    const v = await get('v-' + id); await sleep(250);
    const d = await get('d-' + id); await sleep(250);
    if (v == null || d == null) fail++; else ok++;
    s[id] = [v == null ? prev[0] : Math.max(v, prev[0]), d == null ? prev[1] : Math.max(d, prev[1])];
  }
}
await Promise.all([worker(), worker(), worker()]);
console.log(`ids ${ids.length} ok ${ok} failed ${fail}`);
if (ok === 0) { console.log('counter unreachable, keeping old file'); process.exit(0); }
fs.writeFileSync(outPath, JSON.stringify({ updated: new Date().toISOString(), s }));
