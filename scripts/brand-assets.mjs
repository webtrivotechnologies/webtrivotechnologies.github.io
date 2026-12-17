// Generates PNG brand assets (favicon, app icons, social share image) from inline HTML using Playwright.
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const out = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../public');
const mark = (size, radius) => `<div style="width:${size}px;height:${size}px;border-radius:${radius}px;background:linear-gradient(135deg,#3b82f6,#1d4ed8);display:grid;place-items:center">
<svg viewBox="0 0 64 64" width="${size * 0.7}" height="${size * 0.7}"><path d="M13 20l8.5 26 10.5-17 10.5 17L51 20" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg></div>`;

const browser = await chromium.launch();
async function shot(html, w, h, file, transparent = false) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.setContent(`<body style="margin:0;background:${transparent ? 'transparent' : '#050816'}">${html}</body>`);
  await page.screenshot({ path: path.join(out, file), omitBackground: transparent });
  await page.close();
}
await shot(mark(32, 8), 32, 32, 'favicon-32.png', true);
await shot(mark(180, 0), 180, 180, 'apple-touch-icon.png');
await shot(mark(192, 44), 192, 192, 'icon-192.png', true);
await shot(mark(512, 118), 512, 512, 'icon-512.png', true);
await shot(`
<div style="width:1200px;height:630px;position:relative;overflow:hidden;font-family:Inter,Segoe UI,Arial,sans-serif;color:#fff;background:radial-gradient(90% 120% at 15% 0%,#12307f 0%,#050816 60%)">
  <div style="position:absolute;right:-120px;top:-120px;width:520px;height:520px;border-radius:50%;background:#22d3ee;opacity:.22;filter:blur(90px)"></div>
  <div style="position:absolute;inset:0;background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:56px 56px"></div>
  <div style="position:absolute;left:80px;top:78px;display:flex;align-items:center;gap:20px">${mark(72, 20)}<div style="font-size:34px;font-weight:700;letter-spacing:-.02em">Webtrivo <span style="opacity:.65;font-weight:500">Technologies</span></div></div>
  <div style="position:absolute;left:80px;top:250px;width:900px;font-size:80px;line-height:1.04;font-weight:800;letter-spacing:-.035em">Custom software, <span style="background:linear-gradient(100deg,#60a5fa,#22d3ee);-webkit-background-clip:text;color:transparent">built to grow</span> your business.</div>
  <div style="position:absolute;left:80px;bottom:70px;font-size:28px;color:#b4bed3">Web · Mobile · SaaS · E-commerce · CRM/ERP · AI automation</div>
</div>`, 1200, 630, 'og-image.png');
await browser.close();
console.log('brand assets written to', out);
