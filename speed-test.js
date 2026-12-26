/* Gutter Funk: the speed test.
   Plays the same throw with every setting and measures each part of it. Nothing in it counts, and the match, the player's settings and the save are put back afterwards.
   The game loads this file only when somebody opens the test, and hands over testDoor (at the end of play.html) */
let G = null, device = 'device';
const PARTS = [['AIM', 'waiting to throw'], ['GO', 'letting go'], ['ROLL', 'the ball rolls'], ['PINS', 'the pins fall'], ['WIN', 'celebration'], ['SET', 'the pinsetter'], ['BACK', 'back at the start']];
let speed = null;
const kept = (k, v) => G.kept(k, v);
function begin(door) {                                               // once, when the file is loaded
  if (G) return; G = door; device = G.touchy ? 'phone' : 'computer';
  { const gl = G.renderer.getContext(), f = gl.getProgramInfoLog; gl.getProgramInfoLog = function (...a) { firsts++; return f.apply(this, a); }; }      // three.js asks this once for every new shader
  gpuX = G.renderer.getContext().getExtension('EXT_disjoint_timer_query_webgl2');
  { const P = Storage.prototype; for (const k of ['setItem', 'removeItem']) { const f = P[k]; P[k] = function (key, ...a) { if (!speed || key.startsWith('gf-speed')) return f.call(this, key, ...a); }; } }      // nothing in a speed test is saved
  document.head.insertAdjacentHTML('beforeend', `<style>#sbar,#srep{position:fixed;z-index:30;font:14px/18px sans-serif;letter-spacing:0;color:#fff}#sbar{inset:0;touch-action:none}#sbar div{position:absolute;top:max(6px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;gap:10px;align-items:center;background:#120818;padding:4px 4px 4px 12px;white-space:nowrap;max-width:96vw}#sbar span{overflow:hidden;text-overflow:ellipsis}#sbar button,#srep button{font:bold 15px/20px sans-serif;min-height:44px;padding:8px 16px;border:2px solid #fff;background:#ffe600;color:#120818}#srep{inset:0;overflow:auto;background:#120818;padding:max(6px,env(safe-area-inset-top)) 6px 20px;user-select:text;-webkit-user-select:text}#srep .in{max-width:560px;margin:0 auto}#srep p{margin:0 0 5px;font-size:11px;line-height:14px}#srep .big{font-size:16px;line-height:23px;margin:14px 0}#srep .w{flex-basis:100%;display:flex;gap:10px;align-items:center}#srep .w button{flex:none;min-width:150px}#srep .w span{font-size:14px;line-height:18px}#srep h3{font:bold 15px/19px sans-serif;margin:0 0 3px}#srep .bt{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}#srep table{width:100%;border-collapse:collapse;font-size:10px;line-height:12px;table-layout:fixed;font-variant-numeric:tabular-nums}#srep td,#srep th{padding:0 1px;text-align:right;white-space:nowrap;overflow:hidden;font-weight:400}#srep th{color:#ffe600;font-size:8px}#srep td:first-child,#srep th:first-child{text-align:left;width:25%}#srep .hd td{color:#ffe600;font-size:9px;padding-top:3px}#srep .GOOD{color:#7dff9a}#srep .HEAVY{color:#ff9a8a}body.speeding #toasts{visibility:hidden}</style>`);
}
/* one frame: how long the game itself worked (JS), and the graphics chip if the browser tells */
let gpuX = null; const gpuQ = []; let gpuOn = null, jsFrom = 0;
const watch = { start() { jsFrom = performance.now(); }, open: speedOpen, shut: speedShut, end: speedTick };
function speedOpen() { drawFrom = performance.now(); const gl = G.renderer.getContext(); if (speed?.part && gpuX && !(G.now().beat & 3) && gpuQ.length < 8) { gpuOn = gl.createQuery(); gl.beginQuery(gpuX.TIME_ELAPSED_EXT, gpuOn); gpuQ.push([gpuOn, speed.part]); } }
let drawFrom = 0, drew = 0, firsts = 0, heap = 0;                      // firsts: shaders used for the first time in this frame
function speedShut() { drew = performance.now() - drawFrom; const gl = G.renderer.getContext(); if (gpuOn) { gl.endQuery(gpuX.TIME_ELAPSED_EXT); gpuOn = null; } }
function speedTick() {
  const S = speed, now = performance.now(), gl = G.renderer.getContext(); if (!S) return;
  while (gpuQ.length && gl.getQueryParameter(gpuQ[0][0], gl.QUERY_RESULT_AVAILABLE)) { const [q, p] = gpuQ.shift(); if (!gl.getParameter(gpuX.GPU_DISJOINT_EXT)) p.gpu.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6); gl.deleteQuery(q); }
  const dt = now - S.last; S.last = now;
  if (dt < 1500) { S.used += dt; if (S.part && !S.skip) { S.part.dt.push(dt); S.part.js.push(now - jsFrom); if (dt > 45) S.part.gaps.push([dt, sum(S.part.dt) / 1000, now - jsFrom, drew, firsts, ((performance.memory?.usedJSHeapSize || 0) - heap) / 1048576]); } } else if (S.part) S.dirty = true;       // put away for a while: this throw is played again
  S.skip = false; firsts = 0; heap = performance.memory?.usedJSHeapSize || 0;
  if (S.guard && dt < 1500) { S.near.push(dt); S.nearT += dt; while (S.nearT - S.near[0] > 2000) S.nearT -= S.near.shift(); if (S.nearT > 2000 && S.near.length * 1000 / S.nearT < 15) return S.fail('heavy'); }
  if (S.used > S.limit) return S.fail('time');
  if (S.cond && S.cond(dt)) { const f = S.go; S.cond = null; f(); }
}
const till = (cond, max = 14) => new Promise((go, no) => { let t = 0; if (speed.dead) return no(speed.dead); speed.no = no; speed.cond = dt => cond() || (t += Math.min(dt, 200)) > max * 1000; speed.go = go; }), hold_ = s => till(() => false, s);
const rest = ms => new Promise((go, no) => { const t = performance.now(), i = setInterval(() => { if (speed.dead) { clearInterval(i); no(speed.dead); } else if (!document.hidden && performance.now() - t > ms) { clearInterval(i); go(); } }, 60); });
const sum = a => a.reduce((x, y) => x + y, 0), mean = a => a.length ? sum(a) / a.length : 0;
const lowOf = l => { let t = 0, i = 0, low = 1e9; l.forEach((d, j) => { t += d; while (t - l[i] >= 500) t -= l[i++]; if (t >= 500) low = Math.min(low, (j - i + 1) * 1000 / t); }); return low > 1e8 ? 0 : low; };      // the slowest half second
const grade = (S, r) => r.avg >= Math.min(55, S.cap * 0.92) && r.low >= Math.min(45, S.cap * 0.75) ? 'GOOD' : r.avg >= 25 ? 'SO-SO' : 'HEAVY';
async function measure(o) {
  const S = speed, run = { ...o, parts: PARTS.map(() => ({ dt: [], js: [], gpu: [], gaps: [] })) }; S.rows.push(run); S.now(o); const began = performance.now();
  try {
    if (S.bad.some(([l, p]) => o.lv >= l && SAME_[o.pic] >= p)) { run.state = 'SKIPPED'; return run; }
    G.still(true); await rest(S.last_ === 'heavy' ? 5000 : o.lv > 1 ? 1500 : 800); G.still(false); S.last_ = '';
    kept('gf-speed-try', JSON.stringify([o.lv, SAME_[o.pic], o.text]));
    if (G.now().lv !== o.lv) { const fine = await Promise.race([G.setRays(o.lv), new Promise((_, no) => { const i = setInterval(() => { if (S.dead) no(S.dead); if (S.dead || speed !== S || S.part) clearInterval(i); }, 200); })]); if (S.dead) throw S.dead; if (!fine) { run.state = 'NOT HERE'; S.bad.push([Math.max(1, o.lv), 0]); return run; } }
    G.setPic(o.pic);
    for (let i = 0; i < 3; i++) { S.dirty = false; run.parts.forEach(p => { p.dt = []; p.js = []; p.gpu = []; p.gaps = []; }); run.down = await G.throw(o, { till, for: hold_ }, n => { if (n < 0) { S.last = performance.now(); S.near = []; S.nearT = 0; S.guard = false; S.part = null; } else { S.part = run.parts[n]; S.guard = true; } }); S.part = null; S.guard = false; if (!S.dirty) break; }
    const all = run.parts.flatMap(p => p.dt); run.res = G.now().size; run.avg = all.length * 1000 / sum(all); run.low = lowOf(all); run.hitch = Math.max(...all); run.at = run.parts.findIndex(p => p.dt.includes(run.hitch));
    run.state = grade(S, run);
  } catch (e) { S.part = null; S.guard = false; if (e !== 'heavy') { run.state = e === 'stop' ? 'STOPPED' : e === 'time' ? 'NO TIME' : e === 'lost' ? 'PICTURE LOST' : 'ERROR'; if (typeof e !== 'string') S.oops = String(e && e.message || e).slice(0, 120); throw e; } const all = run.parts.flatMap(p => p.dt); run.avg = all.length * 1000 / sum(all); run.low = lowOf(all); run.hitch = Math.max(...all); run.state = 'HEAVY'; }
  finally { kept('gf-speed-try', ''); if (run.avg) S.took.push(performance.now() - began); }
  S.keep();
  if (run.state === 'HEAVY') { if (!o.busy) S.bad.push([o.lv, SAME_[o.pic]]); S.last_ = 'heavy'; }
  return run;
}
const SAME_ = { LOW: 1, MEDIUM: 2, AUTO: 3, HIGH: 3 };
const okay = r => r.state === 'GOOD' || r.state === 'SO-SO', least = l => l.filter(r => r.avg && r.state !== 'SKIPPED').sort((a, b) => a.avg - b.avg)[0];
const HARD = 'ROOF';                                                 // usually the heaviest lane
// how many throws and how long, before it starts
const PLAN = { SHORT: 6, 'ONE LANE': 5, FULL: 25 }, throws = k => PLAN[k] + (G.RAYS.length > 4 ? k === 'FULL' ? 3 : 1 : 0), EACH = 15.5, minutes = s => s < 75 ? 'about a minute' : `about ${String(Math.round(s / 30) / 2).replace('.5', ' and a half').replace(/^0 and/, '')} minutes`;
// the advice: first the highest QUALITY that stays smooth, then the most RAYS that stay smooth with it. Smooth means: every throw with those two was. Nothing smooth? Then the one with the best slow moments
const PICS = ['LOW', 'MEDIUM', 'AUTO', 'HIGH'];
// ULTRA is only advised with room to spare, in every throw with it: the graphics chip is done in 10 ms, or, if the browser does not tell, 90 pictures per second
const roomy = r => r.low >= 55 && (g => g.length ? Math.max(...g) <= 10 : r.avg >= 90)(r.parts.filter(p => p.gpu.length > 2).map(p => mean(p.gpu)).filter(t => t > 0.2));      // some drivers always say 0
const tight = (rows, r) => r.lv > 3 && rows.some(q => q.lv > 3 && q.pic === r.pic && !q.busy && q.avg && !roomy(q));
function advise(all) {
  const rows = all.filter(r => !tight(all, r));
  const sets = new Map(); for (const r of rows) if (!r.busy && (r.state === 'HEAVY' || okay(r))) { const k = r.pic + r.lv; sets.has(k) ? sets.get(k).push(r) : sets.set(k, [r]); }
  const L = [...sets.values()].map(l => l.reduce((a, b) => (a.state === 'GOOD') === (b.state === 'GOOD') ? (b.low < a.low ? b : a) : a.state === 'GOOD' ? b : a)), good = L.filter(r => r.state === 'GOOD');
  return good.sort((x, y) => PICS.indexOf(y.pic) - PICS.indexOf(x.pic) || y.lv - x.lv)[0] || L.filter(okay).sort((x, y) => y.low - x.low)[0];
}
const label = r => `Q ${short(r.pic)}, R ${short(G.RAYS[r.lv])}`, again = async (S, L) => {                 // the winner once more, now the device is warm. That throw counts too
  const b = S.best = advise(L); if (b) S.best = advise([...L, await measure({ head: 'THE ADVICE ONCE MORE, NOW IT IS WARM', text: label(b), lane: b.lane, pic: b.pic, lv: b.lv })]);
};
/* on the heaviest lane: up in QUALITY as long as it stays smooth, then up in RAYS */
async function shortRun(S) {
  const L = [], go = async (lv, pic) => { const r = await measure({ head: `${HARD}, FROM LIGHT TO HEAVY`, text: label({ lv, pic }), lane: HARD, pic, lv }); L.push(r); return r.state === 'GOOD'; };
  let pic = 'MEDIUM'; if (await go(0, 'MEDIUM')) { if (await go(0, 'HIGH')) pic = 'HIGH'; } else { pic = 'LOW'; if (!await go(0, 'LOW')) pic = ''; }
  for (let lv = 1; pic && lv < G.RAYS.length; lv++) if (!await go(lv, pic)) break;
  await again(S, L);
}
async function laneRun(S) {
  const L = [], p = G.now().pic; for (let l = 0; l < G.RAYS.length; l++) L.push(await measure({ head: `${LANE_NAME(S.lane)}, ALL RAYS, QUALITY ${p}`, text: 'RAYS ' + G.RAYS[l], lane: S.lane, pic: p, lv: l }));
  await again(S, L);
}
async function fullRun(S) {
  const p = G.now().pic, lanes = G.lanes, A = [], B = [], grid = [];
  for (const lane of lanes) A.push(await measure({ head: `EVERY LANE, RAYS OFF, QUALITY ${p}`, text: LANE_NAME(lane), lane, pic: p, lv: 0 }));
  let lv = 2; const h = () => `EVERY LANE, RAYS ${G.RAYS[lv]}, QUALITY ${p}`;
  for (const lane of lanes) { let r = await measure({ head: h(), text: LANE_NAME(lane), lane, pic: p, lv }); if (lv === 2 && !B.length && !okay(r)) { lv = 1; r = await measure({ head: h(), text: LANE_NAME(lane), lane, pic: p, lv }); } B.push(r); }
  const a = least(A)?.lane || lanes[0], b = least(B)?.lane || a;
  for (let l = 0; l < G.RAYS.length; l++) for (const q of ['LOW', 'MEDIUM', 'HIGH']) grid.push(await measure({ head: l ? `RAYS ON: SLOWEST LANE IS ${LANE_NAME(b)}` : `RAYS OFF: SLOWEST LANE IS ${LANE_NAME(a)}`, text: label({ lv: l, pic: q }), lane: l ? b : a, pic: q, lv: l }));
  const best = S.best = advise(grid); if (!best) return;
  for (const x of [{ lane: a, lv: 0, pic: best.pic }, ...best.lv ? [best] : []]) await measure({ head: 'BUSY: 18 THINGS ON THE LANE, FOG, FIREWORKS', text: label(x), lane: x.lane, pic: x.pic, lv: x.lv, busy: true });
  await again(S, grid);
}
const short = t => t === 'MEDIUM' ? 'MED' : t, LANE_NAME = l => l === 'MARKET' ? 'AISLE 7' : l;
/* ---- the screens ---- */
export function open(door) {                                         // the screen behind the SPEED TEST button
  begin(door); if (G.now().loading || speed) return;
  const no = { dare: 'Leave the dare first, then start the speed test.', throw: 'Finish this throw first, then start the speed test.' }[G.now().busy], e = document.createElement('div'); e.id = 'srep'; document.body.append(e);
  e.innerHTML = `<div class="in"><h3>SPEED TEST</h3><p class="big">${no || 'The game plays the same throw with different settings and measures how fast it goes. At the end you get advice. You can stop at any time.'}</p>${no ? '' : `<p class="big">Your ${device} may get warm during this test. That's normal. Just give it a little break before you run it again.</p><p class="big">Nothing counts, and your match and settings come back afterwards. Leave the game open and don't touch it.</p>`}<div class="bt"></div></div>`;
  const b = (t, f, stay, say) => { const q = document.createElement('button'), box = document.createElement('div'); q.textContent = t; q.onclick = () => { if (!stay) e.remove(); f(q); }; box.append(q); if (say) { const p = document.createElement('span'); p.textContent = say; box.className = 'w'; box.append(p); } e.querySelector('.bt').append(box); return box; };
  const time = k => minutes(throws(k) * EACH), go = (k, lane) => speedRun(k, lane).catch(x => { console.error(x); speedShow(`<h3>SPEED TEST</h3><p class="big">The test could not start: ${plain(x?.message || x)}</p>`, `GUTTER FUNK SPEED TEST\nCould not start: ${x?.stack || x}`); });
  if (!no) {
    b('SHORT', () => go('SHORT'), false, `${time('SHORT')}. The heaviest lane, up to where it gets too much`);
    b('ONE LANE', () => { const p = e.querySelector('.bt'); p.textContent = ''; for (const l of G.lanes) b(LANE_NAME(l), () => go('ONE LANE', l)); b('BACK', () => {}); }, true, `${time('ONE LANE')}. You pick the lane`);
    b('FULL', () => go('FULL'), false, `${time('FULL')}. Every lane and every setting`);
  }
  let last = null; try { last = JSON.parse(localStorage.getItem('gf-speed-last')); } catch { /* storage blocked */ } if (last) b('LAST REPORT', () => speedShow(last[0], last[1]));
  b('BACK', () => {});
}
async function speedRun(kind, lane) {
  const broke = (() => { try { return JSON.parse(localStorage.getItem('gf-speed-try')); } catch { return null; } })(), old = G.now().lv, S = { kind, lane, took: [], rows: [], bad: [], near: [], nearT: 0, used: 0, limit: throws(kind) * EACH * 2000, last: performance.now(), n: 0, cap: 60, pic: G.now().pic, hint: G.now().hint };
  if (broke) { S.bad.push([broke[0], broke[1]]); S.broke = broke[2]; }
  S.fail = why => { S.dead = why === 'heavy' ? null : why; S.cond = null; S.part = null; S.no?.(why); S.no = null; };
  const total = throws(kind), bar = document.createElement('div'); bar.id = 'sbar'; bar.innerHTML = '<div><span></span><button>STOP</button></div>'; bar.querySelector('button').onclick = () => { S.fail('stop'); bar.querySelector('span').textContent = 'STOPPING'; };
  let doing = '', since = 0; const show = () => { if (S.dead || !doing) return; const each = S.took.length ? mean(S.took) : EACH * 1000, left = Math.max(0, each - (performance.now() - since)) + Math.max(0, total - S.n) * each, t = Math.ceil(left / 5000) * 5; bar.querySelector('span').textContent = `${doing}, ${t < 60 ? t + ' s' : Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0')} left`; }, clock = setInterval(() => { show(); if (!document.hidden && !S.dead && ++seen * 1000 > S.limit * 2) S.fail('time'); }, 1000); let seen = 0;
  // after every throw the report so far is kept, in case the page disappears
  S.keep = () => { const e = S.end, b = S.best; S.end = 'gone'; S.best ||= advise(S.rows); try { kept('gf-speed-last', JSON.stringify([speedHtml(S), speedText(S)])); } catch { /* the test itself goes on */ } S.end = e; S.best = b; };
  S.now = o => { S.n++; since = performance.now(); doing = `${o.text}${o.busy ? ', BUSY' : ''}, ${S.n} of ${total}`; show(); };
  const keys_ = e => { e.stopImmediatePropagation(); if (e.code === 'Escape') bar.querySelector('button').click(); }, lost = () => S.fail('lost'), KEYS = ['keydown', 'keyup'];
  KEYS.forEach(k => window.addEventListener(k, keys_, true)); G.canvas.addEventListener('webglcontextlost', lost);
  const lock = await navigator.wakeLock?.request('screen').catch(() => null);
  G.still(true); { const t = []; await new Promise(f => { const g = n => { t.push(n); t.length > 45 ? f() : requestAnimationFrame(g); }; requestAnimationFrame(g); }); const d = t.slice(1).map((x, i) => x - t[i]).sort((a, b) => a - b)[22]; let k = 1; while (G.LITE && k * d < 10.2) k++; S.hz = Math.round(1000 / d); S.cap = 1000 / d / k; S.half = k > 1; } G.still(false);
  const done = () => { gpuQ.length = 0; speed = null; G.watch = null; document.body.classList.remove('speeding'); bar.remove(); clearInterval(clock); KEYS.forEach(k => window.removeEventListener(k, keys_, true)); G.canvas.removeEventListener('webglcontextlost', lost); lock?.release?.(); };
  let back; try { back = G.putAside(); } catch (e) { done(); throw e; } speed = S; kept('gf-speed-open', '1'); G.watch = watch; document.body.append(bar); document.body.classList.add('speeding'); G.resume();
  let end = ''; try { await { SHORT: shortRun, 'ONE LANE': laneRun, FULL: fullRun }[kind](S); } catch (e) { end = typeof e === 'string' ? e : 'error'; if (typeof e !== 'string') { S.oops ||= String(e.message); console.error(e); } }
  S.end = end; S.part = null; S.guard = false; S.cond = null; G.still(false);
  if (end === 'lost') for (let i = 0; i < 80 && (G.renderer.getContext().isContextLost() || G.now().loading); i++) await new Promise(f => setTimeout(f, 100));
  for (let i = 0; i < 200 && G.now().loading; i++) await new Promise(f => setTimeout(f, 100));
  gpuQ.length = 0; S.best ||= advise(S.rows);
  try { await back(end === 'lost' ? 0 : old); } catch (e) { S.undone = String(e?.message || e); console.error(e); } finally { done(); }
  let html, text; try { html = speedHtml(S); text = speedText(S); } catch (e) { console.error(e); html = `<h3>SPEED REPORT</h3><p class="big">The table could not be made: ${plain(e.message)}</p>`; text = `GUTTER FUNK SPEED REPORT\nThe table could not be made: ${e.stack}`; }      // whatever happened: always a report
  kept('gf-speed-try', ''); kept('gf-speed-open', ''); kept('gf-speed-last', JSON.stringify([html, text])); try { G.pause(); G.words(); } catch (e) { console.error(e); } speedShow(html, text, S.best && S.end !== 'lost' ? S.best : null);
}
const plain = t => String(t).replace(/[<&]/g, ''), f0 = n => n ? Math.round(n) : '-', fpsOf = p => p.dt.length > 2 ? p.dt.length * 1000 / sum(p.dt) : 0;
let who = '?'; navigator.userAgentData?.getHighEntropyValues?.(['model', 'platformVersion', 'fullVersionList']).then(u => { who = [u.model, u.platform + ' ' + u.platformVersion, (u.fullVersionList || []).filter(b => !/not/i.test(b.brand)).map(b => b.brand + ' ' + b.version.split('.')[0]).pop()].filter(Boolean).join(', '); }).catch(() => {});
function speedFacts(S) {
  const gl = G.renderer.getContext(), x = gl.getExtension('WEBGL_debug_renderer_info');
  return [`${S.kind} | ${new Date().toLocaleString('en-GB').slice(0, 17)} | ${Math.round(S.used / 1000)} s | ${who !== '?' ? who : navigator.userAgent.slice(0, 120)}`, `Chip: ${x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : '?'} | screen ${innerWidth}x${innerHeight} x${+devicePixelRatio.toFixed(2)}`, `The browser draws ${S.hz} times a second with the 3D standing still${G.LITE ? '. The game itself also keeps phones and tablets at about 60, to save heat' : ''}`, `Christmas ${G.now().xmas ? 'ON' : 'OFF'} | hint ${S.hint ? 'ON' : 'OFF'} | your QUALITY ${S.pic}${S.pic === 'AUTO' ? ' (kept still during the test)' : ''} | uniforms ${G.renderer.capabilities.maxFragmentUniforms}, textures ${G.renderer.capabilities.maxTextures}`,
    ...S.broke ? [`An earlier speed test broke off at: ${S.broke}. That and heavier was skipped`] : [], ...S.end ? [`Ended early: ${{ stop: 'STOP was pressed', time: 'time was up', lost: 'the 3D picture was lost', error: 'error: ' + S.oops, gone: 'the page was closed or loaded again' }[S.end]}`] : [], ...S.undone ? [`Your match could not be put back completely: ${S.undone}`] : []];
}
const verdict = S => S.best ? `${S.best.state === 'GOOD' ? 'Our advice' : 'Nothing stayed smooth all the time. Our advice is the smoothest'}: QUALITY ${S.best.pic}, RAYS ${G.RAYS[S.best.lv]}${S.rows.some(r => r.lv > 3 && r.state === 'GOOD' && tight(S.rows, r)) ? '. ULTRA ran well too, but we did not see enough room to spare to advise it' : ''}` : 'No setting was measured to the end';
const stuck = S => !S.half && S.hz > 66 && S.rows.some(r => r.avg > 58.5 && r.avg < 61.5) && !S.rows.some(r => r.avg >= 61.5);      // exactly 60 on a faster screen
const starred = (S, n) => n >= S.cap * 0.97 || stuck(S) && n > 58.5, cap_ = (S, n) => n ? Math.round(n) + (starred(S, n) ? '*' : '') : '-';
const gapsOf = r => r.parts.flatMap((p, i) => p.gaps.map(g => [r, i, ...g])).sort((a, b) => b[2] - a[2]), gapText = ([, i, dt, at, js, draw, first, mem]) => `${PARTS[i][0]} +${at.toFixed(1)}s ${Math.round(dt)} ms (js ${Math.round(js)}, draw ${Math.round(draw)}${first ? `, new shaders ${first}` : ''}${Math.abs(mem) > 3 ? `, memory ${mem > 0 ? '+' : ''}${Math.round(mem)} MB` : ''})`;
function speedHtml(S) {
  let head = ''; const esc = t => String(t).replace(/[<&]/g, ''), rows = S.rows.map(r => {
    const h = r.head !== head ? `<tr class="hd"><td colspan="13">${esc(head = r.head)}</td></tr>` : ''; const js = mean(r.parts.flatMap(p => p.js)), gpu = mean(r.parts.flatMap(p => p.gpu));
    return h + (r.avg ? `<tr class="${r.state}"><td>${esc(r.text)}${r.state === 'HEAVY' ? ' HEAVY' : ''}</td><td>${cap_(S, r.avg)}</td><td>${f0(r.low)}</td><td>${f0(r.hitch)}</td>${r.parts.map(p => `<td>${f0(fpsOf(p))}</td>`).join('')}<td>${js.toFixed(1)}</td><td>${gpu ? gpu.toFixed(1) : '-'}</td></tr>` : `<tr><td>${esc(r.text)}</td><td colspan="12" style="text-align:left">${r.state || '-'}</td></tr>`); }).join('');
  return `<h3>SPEED REPORT</h3>${speedFacts(S).map(t => `<p>${esc(t)}</p>`).join('')}<table><tr><th></th>${['AVG', 'LOW', 'GAP', ...PARTS.map(p => p[0]), 'JS', 'GPU'].map(t => `<th>${t}</th>`).join('')}</tr>${rows}</table><p style="margin-top:5px">AVG = frames per second${S.rows.some(r => starred(S, r.avg)) ? ` (* = ${stuck(S) ? '60, maybe limited by the device' : G.LITE ? "the most here: the game's own limit is about 60" : 'as fast as the browser draws'})` : ''}. LOW = slowest half second. GAP = longest wait for one picture, in ms. Then the fps of each part: ${PARTS.map(p => p[0] + ' ' + p[1]).join(', ')}. JS and GPU = ms of work per frame.</p>${(g => g.length ? `<p>Longest waits: ${g.map(x => esc(x[0].text + ' ' + gapText(x))).join('; ')}</p>` : '')(S.rows.flatMap(gapsOf).sort((a, b) => b[2] - a[2]).slice(0, 6))}<p class="big"><b>${verdict(S)}.</b> Does your ${device} get really warm while you play? Try a lower RAYS or QUALITY setting.</p>`;
}
function speedText(S) {
  return ['GUTTER FUNK SPEED REPORT', ...speedFacts(S), verdict(S), '', 'setting | lane | rays | quality | size | result | avg | low | longest ms (part) | pins down', 'per part: fps / js ms / gpu ms: ' + PARTS.map(p => p[0]).join(', '),
    ...S.rows.map(r => `${r.head}: ${r.text} | ${r.lane} | ${G.RAYS[r.lv]} | ${r.pic} | ${r.res || '-'} | ${r.state} | ${f0(r.avg)}${starred(S, r.avg) ? (stuck(S) ? ', maybe limited by the device' : G.LITE ? ' (max, the game keeps to about 60)' : ' (max)') : ''} | ${f0(r.low)} | ${f0(r.hitch)} (${PARTS[r.at]?.[0] || '-'}) | ${r.down ?? '-'}\n   ${r.parts.map(p => `${f0(fpsOf(p))}/${mean(p.js).toFixed(1)}/${p.gpu.length ? mean(p.gpu).toFixed(1) : '-'}`).join(', ')}${(g => g.length ? '\n   waits: ' + g.map(gapText).join('; ') : '')(gapsOf(r).slice(0, 4))}`)].join('\n');
}
function speedShow(html, text, best) {
  const e = document.createElement('div'), now = G.now(), same = best && best.lv === now.lv && best.pic === now.pic; e.id = 'srep';
  e.innerHTML = `<div class="in">${html}<div class="bt">${best && !same ? '<button class="use">USE THESE SETTINGS</button><button class="no">KEEP MINE</button>' : ''}<button>COPY REPORT</button>${best && !same ? '' : '<button>CLOSE</button>'}</div></div>`; document.body.append(e);
  const [a, b] = best && !same ? [e.querySelector('.bt button:last-child'), e.querySelector('.no')] : e.querySelectorAll('.bt button');
  if (best && !same) e.querySelector('.use').onclick = () => { e.remove(); G.choose(best.pic, best.lv); };
  a.onclick = async () => { let ok = false; try { await navigator.clipboard.writeText(text); ok = true; } catch { const t = document.createElement('textarea'); t.value = text; t.style.cssText = 'width:100%;height:120px;margin-top:8px'; e.querySelector('.in').append(t); t.select(); try { ok = document.execCommand('copy'); } catch { /* the text is there to copy by hand */ } if (ok) t.remove(); } a.textContent = ok ? 'COPIED' : 'COPY IT BELOW'; };
  b.onclick = () => e.remove();
}
addEventListener('pagehide', () => { if (speed) { try { localStorage.removeItem('gf-speed-try'); } catch { /* storage blocked */ } } });
