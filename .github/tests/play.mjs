// Opens the offline game without internet, throws one ball and waits for a score.
import * as pw from 'playwright';
import { pathToFileURL } from 'node:url';
const name = process.argv[2] || 'chromium', file = pathToFileURL('standalone/gutter-funk.html').href;
const headless = !process.env.HEADED, angle = process.platform === 'win32' ? 'd3d11-warp' : headless ? 'swiftshader' : 'gl';
const opts = {
  chromium: { headless, args: ['--use-gl=angle', '--use-angle=' + angle, '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-gpu-watchdog'], executablePath: process.env.CHROME || undefined },
  firefox: { headless, firefoxUserPrefs: { 'webgl.force-enabled': true, 'webgl.disable-fail-if-major-performance-caveat': true, 'webgl.angle.force-warp': process.platform === 'win32' } },
  webkit: {}
}[name];
const b = await pw[name].launch(opts), p = await b.newPage({ viewport: { width: 640, height: 400 } });
const errors = [], outside = [], said = [];
p.on('console', m => { if (said.length < 12) said.push(m.type() + ': ' + m.text().slice(0, 300)); });
p.on('pageerror', e => errors.push(e.message));
p.on('request', r => { if (/^https?:/.test(r.url())) outside.push(r.url()); });
await p.route(/^https?:/, r => r.abort());
await p.addInitScript(() => { try { localStorage.setItem('gf-pic', 'LOW'); localStorage.setItem('gf-tour', '1'); } catch { /* fine */ } });
await p.goto(file + '?lane=ICE&go=turf');
const step = async (what, fn, ms) => { const t = Date.now(); await p.waitForFunction(fn, null, { timeout: ms, polling: 500 }); console.log(what, Math.round((Date.now() - t) / 1000) + 's'); };
const see = s => p.evaluate(s);
try {
  await step('loaded', () => !document.querySelector('#bs').hidden, 300000);
  await p.mouse.click(320, 200);
  await step('match started', () => /off/.test(document.querySelector('#title').className), 180000);
  const text = () => see(() => document.querySelector('#board').innerText), before = await text(); let after = before;
  const pace = await see(() => new Promise(r => { let n = 0; const t = performance.now(), f = () => { n++; performance.now() - t > 15000 ? r(n / 15) : requestAnimationFrame(f); }; f(); }));
  console.log('pictures per second:', pace.toFixed(1));
  const hint = () => see(() => document.querySelector('#info').innerText.replace(/\s+/g, ' '));
  const crawling = pace < 1.5;   // some test machines have no 3D hardware at all: there a clean start has to do
  for (let i = 0; i < 8 && after === before && !crawling; i++) {
    for (let k = 0; k < 60 && !/READY/.test(await hint()); k++) await p.waitForTimeout(1000);
    await p.mouse.move(320, 210); await p.mouse.move(320, 215); await p.mouse.down(); await p.waitForTimeout(3000); await p.mouse.up(); await p.waitForTimeout(1500);
    console.log('throw', i + 1, await hint());
    for (let k = 0; k < 45 && after === before; k++) { await p.waitForTimeout(2000); after = await text(); if (k > 6 && /READY/.test(await hint())) break; }
  }
  if (crawling) console.log('too slow for a throw, the start is fine');
  else if (after === before) throw Error('no score after eight tries');
  else console.log('score on the board:', after.replace(/\s+/g, ' ').slice(0, 90));
} catch (e) {
  console.log('FAILED:', e.message.split('\n')[0]);
  console.log(await see(() => ({ loading: document.querySelector('#bt')?.textContent, webgl2: !!document.createElement('canvas').getContext('webgl2'), title: document.querySelector('#title').className })).catch(x => x.message));
  console.log({ errors, said }); process.exitCode = 1;
}
const shot = await p.screenshot({ path: `result-${name}.jpg`, type: 'jpeg', quality: 45, timeout: 120000 }).catch(e => console.log('no picture', e.message.split('\n')[0]));
if (process.exitCode && shot) console.log('PICTURE ' + shot.toString('base64'));
await b.close();
if (errors.length || outside.length) { console.log({ errors, outside }); process.exit(1); }
if (!process.exitCode) console.log(name, 'plays offline, no errors');
