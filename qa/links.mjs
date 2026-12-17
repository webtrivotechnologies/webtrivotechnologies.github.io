import fs from 'node:fs';
const s = fs.readFileSync('src/data/portfolioProjects.ts', 'utf8');
const urls = [...new Set([...s.matchAll(/"url": "(https?:[^"]+)"/g)].map(m => m[1]))];
const out = [];
async function check(u) {
  for (const method of ['HEAD', 'GET']) {
    try {
      const r = await fetch(u, { method, redirect: 'follow', signal: AbortSignal.timeout(15000), headers: { 'user-agent': 'Mozilla/5.0 (link-check)' } });
      if (r.status < 400 || method === 'GET') return `${r.status}`;
    } catch (e) { if (method === 'GET') return 'ERR ' + (e.cause?.code || e.message); }
  }
}
const queue = [...urls];
await Promise.all(Array.from({ length: 8 }, async () => { while (queue.length) { const u = queue.shift(); out.push([await check(u), u]); } }));
out.sort((a, b) => a[0].localeCompare(b[0]));
out.forEach(([s, u]) => console.log(s, u));
console.log('total', out.length, 'ok(2xx/3xx)', out.filter(([s]) => /^[23]/.test(s)).length);
