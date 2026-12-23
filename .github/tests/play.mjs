// Opens the offline game without internet, throws one ball and waits for a score.
import * as pw from 'playwright';
import { pathToFileURL } from 'node:url';
const name = process.argv[2] || 'chromium', file = pathToFileURL('standalone/gutter-funk-offline.html').href;
const opts = {
  chromium: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'], executablePath: process.env.CHROME || undefined },
  firefox: { firefoxUserPrefs: { 'webgl.force-enabled': true, 'webgl.disable-fail-if-major-performance-caveat': true } },
  webkit: {}
}[name];
const b = await pw[name].launch(opts), p = await b.newPage({ viewport: { width: 640, height: 400 } });
const errors = [], outside = [];
p.on('pageerror', e => errors.push(e.message));
p.on('request', r => { if (/^https?:/.test(r.url())) outside.push(r.url()); });
await p.route(/^https?:/, r => r.abort());
await p.goto(file + '?lane=ICE&go=turf');
const step = async (what, fn, ms) => { const t = Date.now(); await p.waitForFunction(fn, null, { timeout: ms, polling: 500 }); console.log(what, Math.round((Date.now() - t) / 1000) + 's'); };
try {
  await step('loaded', () => !document.querySelector('#bs').hidden, 300000);
  await p.mouse.click(320, 200);
  await step('match started', () => /off/.test(document.querySelector('#title').className), 180000);
  const score = () => p.evaluate(() => [...document.querySelectorAll('#board .fr')].map(f => f.innerText.trim()).filter(s => /[\dX\/-]/.test(s.split('\n').slice(1).join(''))).length);
  const text = () => p.evaluate(() => document.querySelector('#board').innerText);
  const before = await text(); let after = before;
  for (let i = 0; i < 12 && after === before; i++) {
    await p.mouse.move(320, 220); await p.mouse.down(); await p.waitForTimeout(4000); await p.mouse.up();
    for (let k = 0; k < 15 && after === before; k++) { await p.waitForTimeout(2000); after = await text(); }
  }
  if (after === before) throw Error('no score after twelve tries');
  console.log('score on the board:', after.replace(/\s+/g, ' ').slice(0, 90));
} finally { await p.screenshot({ path: `result-${name}.png`, timeout: 120000 }).catch(e => console.log('no picture', e.message.split('\n')[0])); }
await b.close();
if (errors.length || outside.length) { console.log({ errors, outside }); process.exit(1); }
console.log(name, 'plays offline, no errors');
