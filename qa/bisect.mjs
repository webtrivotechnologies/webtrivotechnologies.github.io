import { chromium } from 'playwright';
const b = await chromium.launch();
const tests = {
  baseline: '',
  noBlobs: '.blob{animation:none !important}',
  noFloat: '.float-chip,.phone{animation:none !important}',
  noPing: '.pulse::after{animation:none !important}',
  noSkeleton: '.skeleton::after{animation:none !important}',
  noRotator: '.rotator>span{transition:none !important}',
  noChart: '.chart i{animation:none !important}',
};
for (const [name, css] of Object.entries(tests)) {
  const p = await b.newPage({ viewport: { width: 412, height: 823 } });
  const c = await p.context().newCDPSession(p);
  await c.send('Performance.enable');
  await p.goto('http://127.0.0.1:4173/', { waitUntil: 'networkidle' });
  if (css) await p.addStyleTag({ content: css });
  await p.waitForTimeout(500);
  const m0 = Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
  await p.waitForTimeout(4000);
  const m1 = Object.fromEntries((await c.send('Performance.getMetrics')).metrics.map(x => [x.name, x.value]));
  const d = k => +(m1[k]-m0[k]).toFixed(2);
  console.log(name.padEnd(20), 'Task', d('TaskDuration'), 'Layout', d('LayoutDuration'), 'x', d('LayoutCount'), 'Style', d('RecalcStyleDuration'));
  await p.close();
}
await b.close();
