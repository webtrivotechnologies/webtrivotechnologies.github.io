import { chromium } from 'playwright';
const base = 'http://127.0.0.1:4175/';
const b = await chromium.launch();
const results = [];
const ok = (n, c, x='') => results.push([c ? 'PASS':'FAIL', n, x]);
for (const mode of ['success', 'failure', 'network']) {
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true });
  const p = await ctx.newPage();
  let hits = 0, body = null;
  await p.route('https://form.test/**', async route => {
    hits++; body = JSON.parse(route.request().postData());
    await new Promise(r => setTimeout(r, 700));
    if (mode === 'success') return route.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' });
    if (mode === 'failure') return route.fulfill({ status: 422, contentType: 'application/json', body: '{"errors":[{"message":"Form is disabled"}]}' });
    return route.abort();
  });
  await p.goto(base + '#contact', { waitUntil: 'networkidle' });
  await p.fill('#f-name', 'Jane Doe'); await p.fill('#f-email', 'jane@example.com'); await p.fill('#f-company', 'Acme'); await p.fill('#f-country', 'Canada');
  await p.selectOption('#f-service', { index: 2 }); await p.selectOption('#f-budget', { index: 3 }); await p.selectOption('#f-timeline', { index: 2 });
  await p.fill('#f-details', 'We need a SaaS MVP with subscription billing and admin.');
  await p.click('button[type=submit]'); await p.click('button[type=submit]', { force: true, timeout: 500 }).catch(() => {});
  await p.waitForTimeout(250);
  ok(`[${mode}] submit button disabled + loading state`, await p.locator('button[type=submit][disabled]').count() === 1 && /Sending/.test(await p.locator('button[type=submit]').innerText()));
  await p.waitForTimeout(1200);
  ok(`[${mode}] exactly one network request (duplicate prevention)`, hits === 1, String(hits));
  const txt = await p.locator('.contact__card').innerText(); console.log(mode, 'hits', hits, JSON.stringify(txt.slice(0,120)));
  if (mode === 'success') { ok('success panel shown', /your enquiry has been sent/i.test(txt)); ok('payload has all fields', body.company === 'Acme' && body.country === 'Canada' && body.budget && body.timeline && body.message); }
  else { ok(`[${mode}] error alert shown, no fake success`, /could not send/i.test(txt) && !/has been sent/i.test(txt)); ok(`[${mode}] form values preserved for retry`, await p.locator('#f-name').inputValue() === 'Jane Doe'); }
  await ctx.close();
}
await b.close();
results.forEach(r => console.log(r.join(' | ')));
