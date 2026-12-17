import { chromium } from 'playwright';
import fs from 'node:fs';
const base = process.env.BASE || 'http://127.0.0.1:4173/';
const out = process.env.OUT || 'qa/shots'; fs.mkdirSync(out, { recursive: true });
const sizes = (process.env.SIZES || '375x812,1440x900').split(',').map(s => s.split('x').map(Number));
const theme = process.env.THEME;
const b = await chromium.launch();
for (const [w,h] of sizes) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 800, hasTouch: w < 800, colorScheme: theme === 'dark' ? 'dark' : 'light' });
  const p = await ctx.newPage();
  await p.goto(base, { waitUntil: 'networkidle' });
  await p.evaluate(async () => { for (let y=0; y<document.body.scrollHeight; y+=400) { scrollTo({top:y,behavior:'instant'}); await new Promise(r=>setTimeout(r,50)); } scrollTo({top:0,behavior:'instant'}); });
  await p.waitForTimeout(1200);
  const total = await p.evaluate(() => document.documentElement.scrollHeight);
  const step = h * (w < 800 ? 3 : 2);
  let i = 0;
  for (let y = 0; y < total; y += step) {
    await p.evaluate(yy => scrollTo({top:yy,behavior:'instant'}), y);
    await p.waitForTimeout(500);
    await p.screenshot({ path: `${out}/${w}-${theme||'light'}-${String(i++).padStart(2,'0')}.png`, clip: undefined });
  }
  await ctx.close();
}
await b.close();
