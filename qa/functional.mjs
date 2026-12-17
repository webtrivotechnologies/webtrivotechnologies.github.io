import { chromium, firefox, webkit } from 'playwright';
const engine = { chromium, firefox, webkit }[process.env.BROWSER || 'chromium'];
const base = process.env.BASE || 'http://127.0.0.1:4173/';
const results = [];
const ok = (name, cond, extra='') => { results.push([cond ? 'PASS' : 'FAIL', name, extra]); };
const b = await engine.launch();

async function fresh(opts = {}) {
  const mobileOk = process.env.BROWSER !== 'firefox';
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: mobileOk, hasTouch: true, ...opts });
  const p = await ctx.newPage();
  const errs = [];
  p.on('console', m => m.type()==='error' && errs.push(m.text()));
  p.on('pageerror', e => errs.push(e.message));
  p.on('response', r => r.status() >= 400 && errs.push(r.status()+' '+r.url()));
  return { ctx, p, errs };
}

// ---- Mobile drawer ----
{
  const { ctx, p, errs } = await fresh();
  await p.goto(base, { waitUntil: 'networkidle' });
  await p.click('.menu-btn');
  await p.waitForTimeout(500);
  ok('drawer opens', await p.locator('.drawer.is-open').count() === 1);
  ok('scroll locked while open', await p.evaluate(() => document.documentElement.classList.contains('is-locked')));
  ok('focus moved into drawer', await p.evaluate(() => !!document.activeElement.closest('.drawer__panel')));
  await p.keyboard.press('Escape'); await p.waitForTimeout(450);
  ok('Escape closes drawer', await p.locator('.drawer.is-open').count() === 0);
  ok('scroll unlocked', await p.evaluate(() => !document.documentElement.classList.contains('is-locked')));
  await p.click('.menu-btn'); await p.waitForTimeout(500);
  await p.mouse.click(30, 400); await p.waitForTimeout(450);
  ok('outside click closes drawer', await p.locator('.drawer.is-open').count() === 0);
  await p.click('.menu-btn'); await p.waitForTimeout(500);
  await p.click('.drawer__link >> text=Services'); await p.waitForTimeout(1500);
  ok('nav click closes drawer + scrolls to #services', await p.locator('.drawer.is-open').count() === 0 && await p.evaluate(() => Math.abs(document.getElementById('services').getBoundingClientRect().top) < 120));
  ok('URL hash updated', (await p.url()).endsWith('#services'));
  await p.goBack(); await p.waitForTimeout(800);
  ok('browser Back works after nav', !(await p.url()).endsWith('#services'));
  ok('no console/network errors (mobile nav)', errs.length === 0, errs.join(' | '));
  await ctx.close();
}

// ---- Desktop: nav, active indicator, filters, modal, FAQ, theme, back-to-top ----
{
  const { ctx, p, errs } = await fresh({ viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false });
  await p.goto(base, { waitUntil: 'networkidle' });
  await p.click('.nav__link >> text=Work'); await p.waitForTimeout(1500);
  ok('desktop nav scrolls to projects', await p.evaluate(() => Math.abs(document.getElementById('projects').getBoundingClientRect().top) < 120));
  ok('active link highlighted', await p.locator('.nav__link[aria-current="true"]').innerText() === 'Work');
  // filters
  const total = await p.locator('.pf-card').count();
  ok('portfolio shows first page of cards', total === 9, String(total));
  await p.click('.pf-filters button >> text=Mobile App'); await p.waitForTimeout(600);
  ok('filter Mobile App -> 3 cards', await p.locator('.pf-card').count() === 3);
  await p.click('.pf-filters button >> text=Open Source'); await p.waitForTimeout(400);
  const more = p.locator('.pf-more button');
  ok('Load more present for Open Source', await more.count() === 1);
  await more.click(); await p.waitForTimeout(300);
  ok('Load more adds cards', await p.locator('.pf-card').count() === 18);
  await p.click('.pf-filters button >> text=All');
  // modal
  await p.locator('.pf-card__btn').first().click(); await p.waitForTimeout(500);
  ok('modal opens with dialog role', await p.locator('[role="dialog"].pf-modal').count() === 1);
  ok('hash set to #work/…', (await p.url()).includes('#work/'));
  ok('focus inside modal', await p.evaluate(() => !!document.activeElement.closest('.pf-modal')));
  await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab'); await p.keyboard.press('Tab');
  ok('focus trapped in modal', await p.evaluate(() => !!document.activeElement.closest('.pf-modal')));
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  ok('Escape closes modal', await p.locator('.pf-modal').count() === 0);
  ok('hash restored after close', !(await p.url()).includes('#work/'));
  await p.locator('.pf-card__btn').first().click(); await p.waitForTimeout(300);
  await p.goBack(); await p.waitForTimeout(300);
  ok('browser Back closes modal', await p.locator('.pf-modal').count() === 0);
  await p.goForward(); await p.waitForTimeout(300);
  ok('browser Forward reopens modal', await p.locator('.pf-modal').count() === 1);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  // external links
  const badLinks = await p.evaluate(() => [...document.querySelectorAll('a[target="_blank"]')].filter(a => !/noopener/.test(a.rel)).length);
  ok('all target=_blank links have rel=noopener', badLinks === 0, String(badLinks));
  // FAQ
  await p.evaluate(() => document.getElementById('faq').scrollIntoView({ behavior: 'instant' })); await p.waitForTimeout(600);
  const q2 = p.locator('.faq__item button').nth(1);
  await q2.click(); await p.waitForTimeout(600);
  ok('FAQ accordion opens + aria-expanded', await q2.getAttribute('aria-expanded') === 'true' && await p.locator('.faq__item button').first().getAttribute('aria-expanded') === 'false');
  // theme
  await p.click('.site-header .icon-btn:not(.menu-btn)'); await p.waitForTimeout(100);
  await p.click('.site-header .icon-btn:not(.menu-btn)');
  ok('theme toggle cycles to dark', await p.evaluate(() => document.documentElement.dataset.theme === 'dark'));
  await p.reload({ waitUntil: 'networkidle' });
  ok('theme persists after refresh', await p.evaluate(() => document.documentElement.dataset.theme === 'dark'));
  // back to top
  await p.evaluate(() => scrollTo({ top: 4000, behavior: 'instant' })); await p.waitForTimeout(500);
  ok('back-to-top visible after scroll', await p.locator('.fab--top.is-visible').count() === 1);
  await p.click('.fab--top'); await p.waitForTimeout(1800);
  ok('back-to-top returns to top', await p.evaluate(() => scrollY) < 5);
  // direct URL navigation
  await p.goto(base + '#faq', { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
  ok('direct URL #faq renders page', await p.locator('#faq').count() === 1);
  await p.goto(base + '#work/talma', { waitUntil: 'networkidle' }); await p.waitForTimeout(500);
  ok('direct URL #work/talma opens modal', await p.locator('.pf-modal #pf-modal-title').innerText() === 'Talma');
  // skip link
  ok('hero CTA targets', await p.evaluate(() => [...document.querySelectorAll('.hero__cta a')].map(a => a.getAttribute('href')).join()) === '#contact,#projects');
  ok('no console/network errors (desktop flows)', errs.length === 0, errs.join(' | '));
  await ctx.close();
}

// ---- Contact form (no endpoint configured -> honest fallback) ----
{
  const { ctx, p, errs } = await fresh();
  await p.goto(base + '#contact', { waitUntil: 'networkidle' });
  await p.evaluate(() => document.getElementById('contact').scrollIntoView({ behavior: 'instant' })); await p.waitForTimeout(700);
  await p.click('button[type=submit]'); await p.waitForTimeout(300);
  const errCount = await p.locator('.field__error').count();
  ok('empty submit shows inline errors (4)', errCount === 4, String(errCount));
  ok('first invalid field focused', await p.evaluate(() => document.activeElement.id) === 'f-name');
  ok('errors linked via aria-describedby', await p.evaluate(() => document.getElementById('f-name').getAttribute('aria-describedby') === 'e-name'));
  await p.fill('#f-name', 'Jane Doe'); await p.fill('#f-email', 'bad@'); await p.locator('#f-email').blur();
  ok('invalid email error shown', await p.locator('#e-email').count() === 1);
  await p.fill('#f-email', 'jane@example.com');
  await p.selectOption('#f-service', { index: 1 });
  await p.fill('#f-details', 'We need a booking platform with payments and an admin panel.');
  await p.click('button[type=submit]'); await p.waitForTimeout(400);
  const txt = await p.locator('.contact__card').innerText();
  ok('unconfigured endpoint -> honest "nothing has been sent" state (no fake success)', /nothing has been sent/i.test(txt) && !/has been sent\b.*thank/i.test(txt));
  const mailto = await p.locator('a:has-text("Send by email")').getAttribute('href');
  ok('mailto link prefilled', mailto.startsWith('mailto:riteshkumar7463867570@gmail.com?subject=') && mailto.includes('Jane%20Doe'));
  const wa = await p.locator('a:has-text("Send via WhatsApp")').getAttribute('href');
  ok('whatsapp link prefilled', wa.startsWith('https://wa.me/917463867570?text=') && wa.includes('Jane%20Doe'));
  // service card preselect
  await p.goto(base, { waitUntil: 'networkidle' });
  await p.evaluate(() => document.getElementById('services').scrollIntoView({ behavior: 'instant' })); await p.waitForTimeout(500);
  await p.locator('.svc-card__cta').nth(2).click(); await p.waitForTimeout(1500);
  ok('service CTA preselects service in form', await p.locator('#f-service').inputValue() === 'Mobile App Development');
  ok('no console/network errors (form)', errs.length === 0, errs.join(' | '));
  await ctx.close();
}

// ---- Honeypot ----
{
  const { ctx, p } = await fresh();
  await p.goto(base, { waitUntil: 'networkidle' });
  await p.evaluate(() => { document.getElementById('f-website').value = 'x'; });
  await p.fill('#f-name', 'Bot'); await p.fill('#f-email', 'bot@example.com'); await p.selectOption('#f-service', { index: 1 }); await p.fill('#f-details', 'spam spam spam spam spam spam spam');
  await p.evaluate(() => { const el = document.getElementById('f-website'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set; set.call(el,'bot'); el.dispatchEvent(new Event('input',{bubbles:true})); });
  await p.evaluate(() => document.querySelector('button[type=submit]').click()); await p.waitForTimeout(300);
  ok('honeypot-filled submission is silently dropped (no result panel)', await p.locator('.result').count() === 0);
  await ctx.close();
}

// ---- Admin route still loads ----
{
  const { ctx, p } = await fresh({ viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false });
  await p.goto(base + '#admin', { waitUntil: 'networkidle' }); await p.waitForTimeout(1500);
  ok('#admin route renders admin chunk', await p.locator('.admin-login-page, .admin-shell').count() > 0);
  await ctx.close();
}

// ---- Reduced motion ----
{
  const { ctx, p } = await fresh({ reducedMotion: 'reduce', viewport: { width: 1280, height: 800 }, isMobile: false, hasTouch: false });
  await p.goto(base, { waitUntil: 'networkidle' });
  const opacity = await p.evaluate(() => getComputedStyle(document.querySelector('.svc-card')).opacity);
  ok('reduced-motion: reveal content visible immediately', opacity === '1', opacity);
  await ctx.close();
}
await b.close();
for (const r of results) console.log(r.join(' | '));
console.log(`\n${results.filter(r => r[0]==='PASS').length}/${results.length} passed`);
