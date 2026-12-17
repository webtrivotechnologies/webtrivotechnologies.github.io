import fs from 'node:fs';
for (const f of process.argv.slice(2)) {
  const r = JSON.parse(fs.readFileSync(f, 'utf8'));
  const c = r.categories, a = r.audits;
  console.log(f.split('/').pop(), Object.entries(c).map(([k,v]) => `${k}:${Math.round(v.score*100)}`).join(' '),
    `| LCP ${a['largest-contentful-paint'].displayValue} CLS ${a['cumulative-layout-shift'].displayValue} TBT ${a['total-blocking-time'].displayValue} FCP ${a['first-contentful-paint'].displayValue} SI ${a['speed-index'].displayValue}`);
  for (const [id, au] of Object.entries(a)) if (au.score !== null && au.score < 0.9 && au.scoreDisplayMode !== 'informative' && au.scoreDisplayMode !== 'notApplicable' && au.scoreDisplayMode !== 'manual') console.log('   -', id, au.score, (au.displayValue||''));
}
