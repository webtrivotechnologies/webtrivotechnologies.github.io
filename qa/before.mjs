import { chromium } from 'playwright';
const b = await chromium.launch();
for (const w of [375, 768, 1440]) {
  const p = await b.newPage({ viewport: { width: w, height: 900 } });
  const errs = [];
  p.on('console', m => m.type()==='error' && errs.push(m.text()));
  await p.goto('https://webtrivotechnologies.github.io/', { waitUntil: 'networkidle' });
  await p.waitForTimeout(1500);
  const sw = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  console.log(w, 'scrollWidth/innerWidth', sw, errs.slice(0,3));
  await p.screenshot({ path: `qa/before/${w}.png`, fullPage: false });
}
await b.close();
