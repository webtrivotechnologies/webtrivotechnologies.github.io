import { chromium } from 'playwright';
import fs from 'node:fs';
const base = process.env.BASE || 'http://127.0.0.1:4173/';
const widths = [320,360,375,390,414,430,480,600,768,820,1024,1280,1440,1920,2560];
const heights = { 320:640,360:740,375:812,390:844,414:896,430:932,480:854,600:960,768:1024,820:1180,1024:768,1280:800,1440:900,1920:1080,2560:1440 };
const outDir = process.env.OUT || 'qa/after';
fs.mkdirSync(outDir, { recursive: true });
const b = await chromium.launch();
const report = [];
for (const w of widths) {
  const ctx = await b.newContext({ viewport: { width: w, height: heights[w] }, hasTouch: w < 1024, isMobile: w < 800, deviceScaleFactor: 1 });
  const p = await ctx.newPage();
  const errs = [], failed = [];
  p.on('console', m => ['error','warning'].includes(m.type()) && errs.push(m.type()+': '+m.text()));
  p.on('pageerror', e => errs.push('pageerror: '+e.message));
  p.on('requestfailed', r => failed.push(r.url()));
  p.on('response', r => r.status() >= 400 && failed.push(r.status()+' '+r.url()));
  await p.goto(base, { waitUntil: 'networkidle' });
  await p.waitForTimeout(600);
  // scroll through to trigger reveals + lazy images
  await p.evaluate(async () => { for (let y=0; y<document.body.scrollHeight; y+=500) { scrollTo({top:y,behavior:'instant'}); await new Promise(r=>setTimeout(r,60)); } scrollTo({top:0,behavior:'instant'}); });
  await p.waitForTimeout(800);
  const m = await p.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const offenders = [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width>0 && (r.right > vw + 1 || r.left < -1) && getComputedStyle(e).position !== 'fixed' && !e.closest('.hero__bg, .cta, .hp, .drawer, .blob, [aria-hidden="true"]'); }).slice(0,5).map(e => e.className?.toString().slice(0,40) + '|' + e.tagName);
    const small = [...document.querySelectorAll('a,button,input,select,textarea')].filter(e => { const r=e.getBoundingClientRect(); return r.width>0 && r.height>0 && (r.height<40 || r.width<40) && !e.closest('.hp') && getComputedStyle(e).visibility!=='hidden' && !e.closest('.drawer:not(.is-open)') && !(e.tagName==='A' && getComputedStyle(e).display==='inline' ) ; }).slice(0,6).map(e => (e.className||e.tagName)+':'+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height));
    return { scrollW: document.documentElement.scrollWidth, vw, offenders, small, h: document.documentElement.scrollHeight };
  });
  await p.screenshot({ path: `${outDir}/${w}-top.png` });
  if ([375, 768, 1440].includes(w)) await p.screenshot({ path: `${outDir}/${w}-full.png`, fullPage: true });
  report.push({ w, overflowX: m.scrollW > m.vw, ...m, errs: errs.slice(0,4), failed: failed.slice(0,4) });
  await ctx.close();
}
await b.close();
for (const r of report) console.log(r.w, 'overflowX:', r.overflowX, `(${r.scrollW}/${r.vw})`, 'offenders:', JSON.stringify(r.offenders), 'small:', JSON.stringify(r.small), 'errs:', JSON.stringify(r.errs), 'failed:', JSON.stringify(r.failed));
