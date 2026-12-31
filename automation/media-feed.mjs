// Reads the latest videos of the اتحداك YouTube channel from its public RSS feed
// and marks which ones are Shorts. Output feeds the site's «شاهد» page.
// Usage: node automation/media-feed.mjs <old.json> <out.json>
import fs from 'node:fs';
const [oldPath, outPath] = process.argv.slice(2);
const CH = 'UCbEzD6uiIk9rx7E1jNwaqpA';
let old = { videos: [] }; try { old = JSON.parse(fs.readFileSync(oldPath, 'utf8')); } catch {}
const known = Object.fromEntries((old.videos || []).map(v => [v.id, v]));
const r = await fetch('https://www.youtube.com/feeds/videos.xml?channel_id=' + CH, { headers: { 'user-agent': 'Mozilla/5.0 technofact-bot' } });
if (!r.ok) { console.log('feed failed', r.status); process.exit(0); }
const xml = await r.text();
const dec = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const pick = (s, re) => { const m = s.match(re); return m ? dec(m[1]) : ''; };
const fresh = [];
for (const e of xml.split('<entry>').slice(1)) {
  const id = pick(e, /<yt:videoId>([^<]+)</);
  if (!id) continue;
  let short = known[id]?.short;
  if (short === undefined) {
    try { const h = await fetch('https://www.youtube.com/shorts/' + id, { method: 'HEAD', redirect: 'manual', headers: { 'user-agent': 'Mozilla/5.0' } }); short = h.status === 200; } catch { short = false; }
  }
  fresh.push({ id, title: pick(e, /<title>([^<]*)</), published: pick(e, /<published>([^<]+)</), views: +pick(e, /<media:statistics views="(\d+)"/) || 0, short });
}
if (!fresh.length) { console.log('no entries'); process.exit(0); }
// keep older videos too, so the page has more than the feed's last 15
const all = [...fresh, ...(old.videos || []).filter(v => !fresh.some(f => f.id === v.id))].slice(0, 120);
fs.writeFileSync(outPath, JSON.stringify({ updated: new Date().toISOString(), channel: CH, videos: all }));
console.log('videos', all.length, 'shorts', all.filter(v => v.short).length);
