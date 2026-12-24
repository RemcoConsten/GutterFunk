// The snow on the Christmas card. It lands on things, piles up, rolls into balls and stacks into snowmen.
// Everything lives in page coordinates, on one canvas that is a bit taller than the screen, so it scrolls along with the page.
(() => {
const root = document.documentElement, c = document.querySelector('#snow'), back = c.getContext('2d'), find = q => document.querySelector(q);
const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let g = back;
// what you hold is drawn on a small canvas of its own, in front of everything
const lift = document.createElement('canvas'), front = lift.getContext('2d'); lift.className = 'held-up'; lift.setAttribute('aria-hidden', 'true'); lift.width = lift.height = 320; document.body.append(lift);
function up(x, y, paint) { lift.style.display = 'block'; lift.style.transform = `translate(${x - 80}px,${y - scrollY - 80}px)`; g = front; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 320, 320); g.setTransform(2, 0, 0, 2, (80 - x) * 2, (80 - y) * 2); paint(); g = back; }
const INK = '#0a1230', COL = 4, G = 1900, EDGE = 160;
const flakes = [], lumps = [], loose = [], men = [];          // falling snow, clumps, balls on the move, balls and snowmen standing still
let ledges = [], seen = [], W = 0, H = 0, T = 0, dpr = 1, hand = null, running = false, last = 0, clock = 0, storm = 0, ready = false, grabbed = false;
const small = () => innerWidth < 760, maxBall = () => small() ? 32 : 44, maxMan = () => small() ? 62 : 92;
const keep = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch { return null; } };
const pick = a => a[Math.random() * a.length | 0];

// ---- where snow can lie ----
function ledge(el, kind, cap) {
  const n = Math.max(6, Math.round(el.offsetWidth / COL)), h = new Float32Array(n), a = rnd(0, 6), b = rnd(0, 6);
  for (let i = 0; i < n; i++) h[i] = cap * (.42 + .13 * Math.sin(i * .06 + a) + .08 * Math.sin(i * .17 + b)) * (kind ? 1 : Math.min(1, i / 5, (n - 1 - i) / 5));
  return { el, kind, cap, h, n, x0: 0, y0: 0, w: 1, k: 0, cx: 0, cy: 0, at: clock };
}
function survey() {                                            // on load and after a resize
  const old = new Map(ledges.map(l => [l.el, l]));
  ledges = [['.top', 'shelf', small() ? 15 : 19], ['footer', 'ground', 20], ['.hero .btn,.end .btn', '', 13], ['main h2,main .card,.tv', '', 16]].flatMap(([q, k, cap]) => [...document.querySelectorAll(q)].filter(e => e.offsetWidth).map(e => {
    const was = old.get(e), l = ledge(e, k, cap);
    if (was) { for (let i = 0; i < l.n; i++) l.h[i] = was.h[Math.min(was.n - 1, i * was.n / l.n | 0)]; for (const m of men) if (m.l === was) m.l = l; for (const b of hand ? [...loose, hand.b] : loose) if (b.l === was) b.l = l; }
    return l;
  }));
  for (const b of loose) if (b.l && !ledges.includes(b.l)) b.l = null;
  for (let i = men.length; i--;) if (!ledges.includes(men[i].l)) men.splice(i, 1);
}
function place(l) {                                            // the top edge of a tilted element, as a line on the page
  const r = l.el.getBoundingClientRect(), y = scrollY;
  if (l.kind) { l.x0 = 0; l.w = W; l.k = 0; l.y0 = l.kind === 'shelf' ? r.bottom + y - 6 : r.top + y + 19; return r; }
  const s = getComputedStyle(l.el), m = new DOMMatrix();
  if (s.rotate !== 'none') m.rotateSelf(parseFloat(s.rotate));
  if (s.scale !== 'none') m.scaleSelf(parseFloat(s.scale));
  if (s.transform !== 'none') m.multiplySelf(new DOMMatrix(s.transform));
  const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2 + y, w = l.el.offsetWidth / 2, h = l.el.offsetHeight / 2;
  const ax = cx - m.a * w - m.c * h, ay = cy - m.b * w - m.d * h, bx = cx + m.a * w - m.c * h, by = cy + m.b * w - m.d * h;
  l.x0 = ax; l.y0 = ay; l.w = Math.max(1, bx - ax); l.k = (by - ay) / l.w;
  l.moved = Math.hypot(cx - l.cx, cy - l.cy); l.cx = cx; l.cy = cy;
  return r;
}
const line = (l, x) => l.y0 + (x - l.x0) * l.k, on = (l, x) => x >= l.x0 && x <= l.x0 + l.w;
const deep = (l, x) => { const f = clamp((x - l.x0) / l.w * l.n - .5, 0, l.n - 1.001), i = f | 0; return l.h[i] + (l.h[i + 1] - l.h[i]) * (f - i); };
const crust = (l, x) => line(l, x) - deep(l, x);
function drop(l, x, area) {
  const i = (x - l.x0) / l.w * l.n | 0, s = l.w / l.n;
  for (let d = -6; d < 7; d++) { const j = i + d; if (j >= 0 && j < l.n) l.h[j] = Math.min(l.cap * 2.4, l.h[j] + area * (7 - Math.abs(d)) / 49 / s); }
}
function settle(l, dt) {                                       // steep snow slides, deep snow sinks
  const s = l.w / l.n, max = s * .5, h = l.h, t = l.k * s;
  const pair = (i, j, t) => { const d = h[i] - h[j] + t; if (d > max) { const q = Math.min(h[i], (d - max) * .3); h[i] -= q; h[j] += q; } };
  for (let i = 0; i < l.n - 1; i++) { pair(i, i + 1, t); pair(i + 1, i, -t); }
  const q = Math.min(.24, dt * 4); let was = h[0]; for (let i = 1; i < l.n - 1; i++) { const v = h[i]; h[i] += (was + h[i + 1] - 2 * v) * q; was = v; }
  for (let i = 0; i < l.n; i++) if (h[i] > l.cap) h[i] -= (h[i] - l.cap) * Math.min(1, dt * .35);
  if (!l.kind) for (const i of [0, l.n - 1]) if (h[i] > 7) { lump(l.x0 + (i ? l.w + 2 : -2), line(l, l.x0) - 4, i ? 30 : -30, 0, 3); h[i] -= 4; }
}

// ---- snow in the air ----
const lump = (x, y, vx, vy, r) => { if (lumps.length < 320) lumps.push({ x, y, vx, vy, r }); };
function burst(b, vx = 0, vy = 0) {
  const n = clamp(b.r * .5 | 0, 5, 18), r = Math.sqrt(b.r * b.r * .8 / n);
  for (let i = 0; i < n; i++) { const a = rnd(0, 6.3), d = Math.sqrt(Math.random()) * b.r * .7; lump(b.x + Math.cos(a) * d, b.y + Math.sin(a) * d - 3, Math.cos(a) * rnd(30, 190) + vx * .25, Math.sin(a) * 90 - rnd(40, 230) + Math.min(0, vy * .2), r * rnd(.7, 1.25)); }
}
// a ball that is hit cracks from the point of impact. The pieces keep the speed of the hit, tumble, bounce, and crumble in the end.
const bits = [];
function shatter(b, vx = 0, vy = 0, hx = b.x, hy = b.y + b.r, power = 130) {
  const r = b.r; if (r < 8 || bits.length > 130) { burst(b, vx, vy); return; }
  let ox = hx - b.x, oy = hy - b.y; const q = Math.min(1, r * .5 / (Math.hypot(ox, oy) || 1)); ox *= q; oy *= q;
  const n = clamp(4 + r / 7 | 0, 5, 9), a0 = rnd(0, 6.3), cut = Array.from({ length: n }, (_, i) => [a0 + (i + rnd(-.28, .28)) * Math.PI * 2 / n, rnd(.4, .66)]);
  const rim = a => { const k = r * rnd(.95, 1.02); return [Math.cos(a) * k, Math.sin(a) * k]; }, mix = (p, f) => [ox + (p[0] - ox) * f, oy + (p[1] - oy) * f], ends = cut.map(([a]) => rim(a));
  const piece = pts => {
    let A = 0, X = 0, Y = 0; pts.forEach((p, i) => { const o = pts[(i + 1) % pts.length], k = p[0] * o[1] - o[0] * p[1]; A += k; X += (p[0] + o[0]) * k; Y += (p[1] + o[1]) * k; }); X /= 3 * A; Y /= 3 * A; A = Math.abs(A) / 2; const P = pts.reduce((s, p, i) => { const o = pts[(i + 1) % pts.length]; return s + Math.hypot(p[0] - o[0], p[1] - o[1]); }, 0);
    if (!Number.isFinite(X)) return;
    if (A < 16 || A / P / P < .034) { for (let k = 0; k < 1 + A / 24; k++) lump(b.x + X + rnd(-3, 3), b.y + Y + rnd(-3, 3), vx * rnd(.4, .8) + rnd(-70, 70), vy * .5 - rnd(20, 130), clamp(Math.sqrt(A / 5), 1.8, 3.6)); return; }
    const d = Math.hypot(X - ox, Y - oy) || 1, k = power * rnd(.5, 1.25);
    bits.push({ x: b.x + X, y: b.y + Y, pts: pts.map(p => [p[0] - X, p[1] - Y]), r: Math.sqrt(A / Math.PI), area: A, vx: vx * rnd(.4, .85) + (X - ox) / d * k, vy: vy * rnd(.4, .8) + (Y - oy) / d * k - rnd(10, 120), a: 0, w: rnd(-6, 6) + vx / 110, t: 0, wait: rnd(1.4, 3.4), s: 1, l: null, hit: 0 });
  };
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n, A = cut[i][0], B = cut[j][0] + (j ? 0 : Math.PI * 2), arc = [ends[i], rim(A + (B - A) / 3), rim(A + (B - A) * 2 / 3), ends[j]];
    if (r > 14) { const p = mix(ends[i], cut[i][1]), o = mix(ends[j], cut[j][1]); piece([[ox, oy], p, o]); piece([p, ...arc, o]); } else piece([[ox, oy], ...arc]);
  }
  for (let i = 0; i < 4 + r / 4; i++) lump(b.x + rnd(-.6, .6) * r, b.y + rnd(-.6, .6) * r, vx * rnd(.2, 1.1) + rnd(-140, 140), vy * .4 - rnd(20, 260), rnd(1.3, 3));
}
function undress(m, vx, vy) {                                  // everything that is not snow
  const B = m.balls, n = B.length, t = B[n - 1], q = B[n - 2]; if (n < 2) return;
  const add = (item, x, y, r, a, fat) => bits.push({ item, size: r, x, y, r: r * fat, a, vx: vx * rnd(.3, .9) + rnd(-70, 70), vy: vy * rnd(.5, 1) - rnd(80, 330), w: rnd(-9, 9) + vx / 130, t: 0, wait: rnd(6, 9), s: 1, l: null, hit: 0 });
  add('nose', t.x, t.y + t.r * .07, t.r, 0, .16); add('arm', q.x + q.r * .8, q.y - q.r * .2, q.r, 0, .12); add('arm', q.x - q.r * .8, q.y - q.r * .2, -q.r, 0, -.12);
  if (n > 2) { add('hat', t.x, t.y - t.r * .72, t.r, -.1, .5); add('scarf', t.x, t.y + t.r * .88, t.r, 0, .3); }
}
function tumble(p, dt) {                                       // returns false when it is gone
  p.t += dt; p.hit -= dt;
  if (p.l) {
    if (!seen.includes(p.l) || !on(p.l, p.x)) { p.l = null; return p.t < 20; }
    p.vx *= Math.exp(-7 * dt); p.x += p.vx * dt; p.y = crust(p.l, p.x) - p.r * .55; p.wait -= dt;
    if (p.item) { const flat = (p.item === 'nose' ? Math.round(p.a / Math.PI) * Math.PI : Math.round(p.a / Math.PI / 2) * Math.PI * 2) + (p.item === 'hat' ? .12 : p.item === 'nose' ? .1 : 0); p.a += (flat - p.a) * Math.min(1, dt * 9); if (p.wait < 0) p.s -= dt * 1.4; }
    else if (p.wait < 0) { p.s -= dt * .9; drop(p.l, p.x, p.area * dt * .9); }
    return p.s > 0;
  }
  const was = p.y; p.vy += G * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt;
  if (p.x < 0 || p.x > W) { p.vx *= -.4; p.x = clamp(p.x, 0, W); }
  if (p.vy > 0) for (const l of seen) if (on(l, p.x)) {
    const y = crust(l, p.x), f = p.r * .6; if (was + f > y + 8 || p.y + f < y) continue;
    if (!p.item && p.vy > 380 && p.r > 3 && Math.random() < .55) { const n = clamp(p.area / 28 | 0, 2, 7); for (let i = 0; i < n; i++) lump(p.x + rnd(-p.r, p.r), y - 3, p.vx * .4 + rnd(-110, 110), -rnd(30, 190), Math.sqrt(p.area / n / Math.PI)); return false; }
    p.y = y - f; if (p.vy < 130) { p.l = l; p.w = 0; } else { p.vy *= p.item ? -.36 : -.24; p.vx *= .62; p.w = p.w * .5 + p.vx / 60; } break;
  }
  return p.y < T + H + EDGE + 150;
}
function shed(l) { for (let i = 0; i < l.n; i += 3) if (l.h[i] > 2) { const x = l.x0 + (i + .5) / l.n * l.w; lump(x, line(l, x) - 5, rnd(-90, 90), -rnd(120, 420), clamp(l.h[i] * .4, 2, 5)); for (let j = i; j < i + 3 && j < l.n; j++) l.h[j] *= .25; } }

// ---- balls and snowmen ----
let bubble = null;
function say(text, x, y, ms = 1900) {
  bubble?.remove(); const e = bubble = document.createElement('div'); e.className = 'wish out snowsay'; e.setAttribute('aria-hidden', 'true'); e.textContent = window.tr?.(text) ?? text; document.body.append(e);
  e.style.left = clamp(x - e.offsetWidth / 2, 8, innerWidth - e.offsetWidth - 8) + 'px'; e.style.top = Math.max(8, y - scrollY - e.offsetHeight - 14) + 'px';
  e.animate([{ scale: 0 }, { scale: 1.12, offset: .08 }, { scale: 1, offset: .14 }, { scale: 1, offset: .9 }, { scale: 0 }], { duration: ms }).onfinish = () => e.remove();
}
function pose(m) {                                             // where every ball of a stack is right now
  const x = m.l.x0 + m.u * m.l.w; let y = line(m.l, x) - Math.max(Math.min(deep(m.l, x), m.balls[0].r * .5) * .5, deep(m.l, x) - m.balls[0].r * .7) + 1, up = 0, s = Math.sin(clock * 1.7 + m.u * 40) * .012 + (m.doom ? Math.sin(clock * 19) * (.05 + .16 * (1 - m.doom)) : 0) + m.sway * Math.sin(clock * 13);
  m.balls.forEach((b, i) => { up += i ? (m.balls[i - 1].r + b.r) * .82 : b.r * .95; b.x = x + Math.sin(s) * up * (i ? 1 : 0); b.y = y - up; });
}
function crash(m, vx = 0, vy = 0, text, by, slow) {               // by: the ball that did it. No ball: it falls apart by itself
  const i = men.indexOf(m); if (i < 0) return; men.splice(i, 1);
  const B = m.balls, t = B[B.length - 1], v = Math.hypot(vx, vy); if (text) say(text, t.x, t.y - t.r); undress(m, vx * .6, vy * .5 - v * .12);
  let struck = by ? B.filter(b => Math.hypot(b.x - by.x, b.y - by.y) < (b.r + by.r) * .98) : [B[0]]; if (!struck.length) struck = [B[0]];
  const low = B.indexOf(struck[0]);
  B.forEach((b, k) => {
    if (struck.includes(b) && !slow) { shatter(b, vx * .7, vy * .5, by ? by.x : b.x, by ? by.y : b.y + b.r, clamp(v * .28, 90, 330)); return; }
    if (k < low) { men.push({ l: m.l, u: m.u, balls: [b], sway: 0, doom: 0 }); return; }           // what is below the hit stays
    Object.assign(b, { vx: vx * rnd(.14, .34) + rnd(-50, 50), vy: Math.min(0, vy * .2) - rnd(20, 110) - v * .05, py: b.y, l: null, cool: 1.1, fell: true }); loose.push(b);
  });
}
const RUDE = ['RUDE.', 'I HAD PLANS.', 'TELL MY CARROT I LOVE IT.', 'KEVIN SENT YOU, RIGHT?', 'OK. SPRING IS EARLY.'], HELLO = ['HELLO. ANY CHAIRS HERE?', 'I CANNOT FEEL MY LEGS.', 'IS THIS THE BOWLING?', 'NICE HAT. WAIT, MINE?', 'DO NOT TURN ON THE HEATING.', 'I AM ALREADY BETTER THAN KEVIN.'];
let made = +keep('gf-snowmen') || 0;
function stack(m, b) {
  m.balls.push(b); m.sway = .05; pose(m); const n = m.balls.length, total = m.balls.reduce((s, q) => s + q.r, 0);
  if (n > 3 || total > maxMan() || b.r > m.balls[n - 2].r * 1.3) { m.doom = 1; m.why = n > 3 ? 'THAT IS A TOWER.' : total > maxMan() ? 'TOO MUCH CHRISTMAS DINNER.' : 'MY HEAD IS TOO BIG.'; return; }
  if (n === 2) say(pick(['NEEDS A HAT.', 'HALF A MAN. KEEP GOING.', 'ALMOST SOMEBODY.']), b.x, b.y - b.r);
  if (n === 3) { made++; keep('gf-snowmen', made); say(made === 1 ? 'YOU MADE ME. NOW WHAT?' : made === 10 ? 'TEN OF US. WE WANT CHAIRS.' : pick(HELLO), b.x, b.y - b.r - 14, 2600); for (let i = 0; i < 9; i++) lump(b.x, b.y, rnd(-160, 160), -rnd(120, 320), rnd(1.5, 3)); }
}
function rest(b, l) {
  let x = clamp(b.x, l.x0 + b.r * .6, l.x0 + l.w - b.r * .6);
  for (const m of men) if (m.l === l) { const r = (m.balls[0].r + b.r) * .92, d = x - m.balls[0].x; if (Math.abs(d) < r) x = m.balls[0].x + (d < 0 ? -r : r); }
  if (!on(l, x)) { burst(b); return; }
  men.push({ l, u: (x - l.x0) / l.w, balls: [b], sway: 0, doom: 0 }); b.l = null; b.fell = false;
}
function scoop(l, b, share = 1) {                              // share: a ball that rolls by itself slows down, and then picks up less
  const s = l.w / l.n, w = Math.max(6, b.r * .45); let a = 0;
  for (let i = Math.max(0, (b.x - w - l.x0) / s | 0), e = Math.min(l.n - 1, (b.x + w - l.x0) / s | 0); i <= e; i++) { const q = l.h[i] * .45 * share; l.h[i] -= q; a += q * s; }
  b.r = Math.sqrt(b.r * b.r + a * (small() ? .8 : 1.25) / Math.PI);
}
// the bowling ball: does not melt, does not grow, does not apologise
const iron = { iron: true, x: 0, y: 0, vx: 0, vy: 0, r: 20, a: .4, l: null, py: 0, out: 0 };
function visit() {                                             // at the bottom of the page the ball rolls in from the left, because the duck lives there
  const l = seen.find(q => q.kind === 'ground'); if (!l || l.y0 > T + H - 10) return false; iron.r = small() ? 17 : 24; iron.x = -iron.r; iron.vx = small() ? 105 : 150; iron.vy = 0; iron.l = l; iron.y = iron.py = line(l, iron.x) - iron.r; iron.out = 0; iron.lost = 0; return true;
}
function home(drop) { if (visit()) return; const l = ledges.find(q => q.kind === 'shelf'); if (!l) return; place(l); iron.r = small() ? 17 : 24; iron.x = small() ? 26 : 46; iron.vx = iron.vy = 0; iron.l = drop ? null : l; iron.y = iron.py = drop ? -40 : crust(l, iron.x) - iron.r; iron.out = 0; }
function plow(l, b) {
  const s = l.w / l.n; let a = 0; for (let i = Math.max(0, (b.x - b.r * .6 - l.x0) / s | 0), e = Math.min(l.n - 1, (b.x + b.r * .6 - l.x0) / s | 0); i <= e; i++) { const q = Math.max(0, l.h[i] - 1) * .5; l.h[i] -= q; a += q * s; }
  b.dust = (b.dust || 0) + a; while (b.dust > 26) { b.dust -= 26; const d = Math.sign(b.vx) || 1; lump(b.x + d * b.r * .7, line(l, b.x) - rnd(6, 18), b.vx * rnd(.3, .95), -rnd(90, 380), rnd(2, 4.2)); }
}
function bowl(b, dt) {
  if (b.out) { b.out -= dt; if (b.out <= 0) home(true); return; }
  if (b.l && !on(b.l, b.x) && !(b.l.kind === 'ground' && b.x < 0 && b.vx > 0)) b.l = null;
  if (b.l) { b.vx = b.vx * Math.exp(-.32 * dt) - Math.sign(b.vx) * Math.min(Math.abs(b.vx), 45 * dt) + b.l.k * 700 * dt; if (Math.abs(b.vx) < 14) b.vx = 0; b.x += b.vx * dt; b.a += b.vx * dt / b.r; if (b.vx) plow(b.l, b); b.y = crust(b.l, b.x) - b.r + 2; }
  else { b.vy += G * dt; b.py = b.y; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt / b.r;
    for (const l of seen) if (b.vy > 0 && on(l, b.x)) { const y = crust(l, b.x); if (b.y + b.r < y || b.py + b.r > y + 8) continue; for (let i = 0; i < Math.min(14, b.vy / 90); i++) lump(b.x + rnd(-b.r, b.r), y - 3, rnd(-220, 220), -rnd(60, b.vy * .4 + 70), rnd(1.5, 3.6)); b.y = y - b.r + 2; if (b.vy > 520) { b.vy *= -.28; b.y -= 1; } else { b.vy = 0; b.l = l; } break; } }
  if (Math.hypot(b.vx, b.vy) > 60) mow(b);
  if (b.x < -b.r * 2 || b.x > W + b.r * 2 || b.y > T + H + EDGE + 120) { b.out = 1.3; b.l = null; b.x = -999; if (scrollY < 200 && !iron.hits) say(pick(['GUTTER.', 'MISSED EVERYTHING. WELL DONE.', 'THE BALL WALKED HOME.']), W / 2, 150); iron.hits = 0; }
  else if (b.y < T - 40 || b.y > T + H + 40) { b.lost = (b.lost || 0) + dt; if (b.lost > .5) { b.lost = 0; if (!visit() && !(b.l && b.l.kind === 'shelf') && (T < 60 || Math.abs(b.y - T) > H + 500)) home(); } } else b.lost = 0;
}
function duck(b, more = 0) { if (window.duckBusy()) return false; const r = find('#duck').getBoundingClientRect(), y = b.y - scrollY; return r.width > 0 && b.x > r.left - b.r * .4 - more && b.x < r.right + b.r * .4 + more && y + b.r > r.top + 4 && y - b.r < r.bottom; }
function mow(b) {
  if (Math.hypot(b.vx, b.vy) > 200 && duck(b)) { if (window.duckHit('ball') === 'bounce') b.vx *= -.7; else b.vx *= .8; b.l = null; b.vy = -300; b.py = b.y; }
  const near = o => Math.hypot(o.x - b.x, o.y - b.y) < (o.r + b.r) * .92, slow = o => { const k = 1 - clamp(.09 * o.r * o.r / (b.r * b.r), .02, .2); b.vx *= k; b.vy *= k; };
  for (const m of [...men]) { const o = m.balls.find(near); if (!o) continue; iron.hits = (iron.hits || 0) + 1; crash(m, b.vx, b.vy - Math.abs(b.vx) * .22, m.balls.length > 1 ? pick([...RUDE, 'STRIKE.', 'SPARE ME.']) : '', b); slow(o); }
  for (const o of [...loose]) if (!o.iron && near(o)) { loose.splice(loose.indexOf(o), 1); shatter(o, b.vx * .8, b.vy - 60, b.x, b.y, 200); slow(o); }
  for (const p of bits) if (p.hit <= 0 && near(p)) { p.l = null; p.hit = .35; p.vx = b.vx * rnd(.7, 1.25); p.vy = -rnd(60, 200) - Math.abs(b.vx) * .15; p.w = b.vx / 60; p.wait = Math.max(p.wait, 1); }
}
function fly(b, dt) {                                          // returns false when the ball is gone
  if (b.iron) { bowl(b, dt); return true; }
  if (b.l) {
    if (!on(b.l, b.x)) b.l = null;
    else { b.vx = b.vx * Math.exp(-2.6 * dt) + b.l.k * 500 * dt; b.x += b.vx * dt; b.a += b.vx * dt / b.r; if (!b.fell) scoop(b.l, b, Math.min(1, Math.abs(b.vx) / 420)); b.y = crust(b.l, b.x) - b.r + 2; if (b.r > maxBall()) { say(pick(['TOO BIG.', 'AVALANCHE.', 'IT GOT AWAY FROM YOU.']), b.x, b.y - b.r); shatter(b, b.vx); return false; } if (Math.abs(b.vx) < 28) { rest(b, b.l); return false; } }
  }
  if (!b.l) { b.vy += G * dt; b.py = b.y; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt / b.r * .6; }
  b.cool = Math.max(0, (b.cool || 0) - dt); const v = Math.hypot(b.vx, b.vy);
  if (b.x < b.r * .5 || b.x > W - b.r * .5) { if (v > 420) { shatter(b, -b.vx * .25, b.vy * .5, b.x < W / 2 ? 0 : W, b.y, 170); return false; } b.vx *= -.4; b.x = clamp(b.x, b.r * .5, W - b.r * .5); }
  for (const m of men) for (let i = m.balls.length; i--;) {
    const o = m.balls[i], dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy), r = (b.r + o.r) * .9; if (d > r) continue;
    if (v > 430) { crash(m, b.vx, b.vy, m.balls.length > 1 ? pick(RUDE) : '', b); if (v > 620 || b.r < o.r) { shatter(b, b.vx * .35, b.vy * .3, o.x, o.y, 170); return false; } b.vx *= .45; b.vy *= .35; return true; }
    if (v > 230 && i && !b.l && !b.cool) { crash(m, b.vx, b.vy, 'HEY.', b, true); b.vx *= .4; return true; }
    if (!b.cool && i === m.balls.length - 1 && !m.doom && dy < 0 && Math.abs(dx) < o.r * .8 && b.vy >= 0) { b.l = null; stack(m, b); return false; }
    const q = dx < 0 ? -1 : 1; b.x += q * (r - d) * .6 + q * .5; if (b.l) { b.vx = 0; rest(b, b.l); return false; } b.vx = q * 90; return true;
  }
  for (const l of seen) if (!b.l && b.vy > 0 && on(l, b.x)) {
    const y = crust(l, b.x); if (b.y + b.r < y || b.py + b.r > y + 8) continue;
    const hard = Math.hypot(b.vx * .5, b.vy) / (b.fell ? rnd(360, 640) - b.r * 3 : 760 - b.r * 6);          // small drops are fine, a bit higher chips it, high breaks it
    if (hard > 1) { shatter(b, b.vx * .7, 0, b.x, y, clamp(b.vy * .3, 110, 300)); return false; }
    if (hard > .68 && b.r > 11) { const q = b.r * rnd(.4, .52), d = Math.sign(b.vx) || pick([-1, 1]); b.r = Math.sqrt(b.r * b.r - q * q); shatter({ x: b.x - d * b.r * .6, y: b.y + b.r * .3, r: q }, b.vx * .3 - d * 90, -120, b.x, y, 120); }
    b.y = y - b.r + 2; b.vy = 0; b.l = l;
  }
  for (const [q, act] of [['#chair', () => window.chair(true)]]) if (v > 380) { const e = find(q), r = e.getBoundingClientRect(), y = b.y - scrollY; if (r.width && b.x > r.left && b.x < r.right && y > r.top && y < r.bottom && e.ariaPressed !== 'true') { act(e); shatter(b, b.vx * .2, b.vy * .2, b.x + b.vx / v * b.r, b.y + b.vy / v * b.r, 190); return false; } }
  if (v > 200 && duck(b, 4)) { window.duckHit('snow'); shatter(b, b.vx * .3, b.vy * .2, b.x + b.vx / v * b.r, b.y + b.vy / v * b.r, 170); return false; }
  return b.y < T + H + EDGE + 200;
}

// ---- hands ----
const here = e => [e.clientX, e.clientY + scrollY];
function what(x, y, more, finger) {
  for (const m of men) for (let i = m.balls.length; i--;) if (Math.hypot(x - m.balls[i].x, y - m.balls[i].y) < m.balls[i].r + more) return { m, i };
  for (const b of loose) if (Math.hypot(x - b.x, y - b.y) < b.r + more + 8) return { b };
  for (const l of seen) if ((l.kind || finger !== true) && on(l, x) && deep(l, x) > 2 && y > crust(l, x) - more && y < line(l, x) + (l.kind ? more : 1)) return { l };
}
function grab(x, y, finger) {
  if (!running || hand) return false; const w = what(x, y, finger ? 14 : 5, finger); if (!w) return false;
  let b = w.b;
  if (b) loose.splice(loose.indexOf(b), 1);
  else if (w.m) { undress(w.m, 0, 0); b = w.m.balls[w.i]; w.m.balls.splice(w.i).slice(1).forEach(o => loose.push(Object.assign(o, { vx: rnd(-20, 20), vy: 0, l: null, py: o.y, cool: .5 }))); w.m.doom = 0; if (!w.i) men.splice(men.indexOf(w.m), 1); }
  else b = { x, y: crust(w.l, x) - 4, r: 6, a: 0 };
  if (!b.iron) b.l = w.l || (w.m && !w.i ? w.m.l : null); b.vx = b.vy = 0; hand = { b, x, y: y - scrollY, near: w.m, at: clock, sx: x }; grabbed = true; keep('gf-rolled', 1); bubble?.remove(); root.classList.add('grabbing'); return true;
}
function carry(dt) {
  const b = hand.b, tx = clamp(hand.x, b.r * .6, W - b.r * .6), ty = hand.y + scrollY; let dx = tx - b.x, dy = ty - b.y; const f = 1 - Math.exp(-20 * dt), cut = Math.min(1, 2800 * dt / (Math.hypot(dx, dy) * f || 1)); dx *= f * cut; dy *= f * cut;
  const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 4)), ox = b.x, oy = b.y;
  for (let i = 0; i < n; i++) {
    b.x += dx / n; const was = b.y; b.y += dy / n; let l = null;
    for (const q of seen) if (on(q, b.x)) { const y = crust(q, b.x) - b.r + 2; if (ty > y - 1 && b.y >= y - 1 && ty < line(q, b.x) + 70 && (b.l === q || was <= y + 6)) { l = q; break; } }
    b.l = l; if (l) { b.iron ? plow(l, b) : scoop(l, b); b.y = crust(l, b.x) - b.r + 2; b.a += dx / n / b.r; }
  }
  const e = Math.min(1, dt * 14); b.vx += ((b.x - ox) / dt - b.vx) * e; b.vy += ((b.y - oy) / dt - b.vy) * e;
  if (b.iron) { if (Math.hypot(b.vx, b.vy) > 160) mow(b); return; }
  if (b.r > maxBall()) { say(pick(['TOO BIG.', 'GREEDY.', 'SNOW HAS LIMITS.']), b.x, b.y - b.r); shatter(b, b.vx * .3, 0, b.x, b.y + b.r, 90); free(); return; }
  if (Math.hypot(b.vx, b.vy) > 1300) for (const m of [...men]) if (m !== hand.near && m.balls.some(o => Math.hypot(o.x - b.x, o.y - b.y) < (o.r + b.r) * .7)) crash(m, b.vx * .6, b.vy * .6, m.balls.length > 1 ? pick(RUDE) : '', b);
}
const free = () => { hand = null; root.classList.remove('grabbing'); };
function let_go() {
  if (!hand) return; const b = hand.b, v = Math.hypot(b.vx, b.vy), tap = clock - hand.at < .25 && Math.abs(hand.x - hand.sx) < 6; free();
  if (b.iron) { const s = Math.min(1.5, 2100 / (v || 1)); b.vx *= s; b.vy *= s; if (tap) { b.vx = b.x < W * .6 ? Math.max(700, W * .75) : -Math.max(700, W * .75); b.vy = 0; } else if (b.vy < -120) b.l = null; b.py = b.y; loose.push(b); return; }
  if (b.r < 7.5) { burst(b); return; }
  if (v < 300) for (const m of men) { const t = m.balls[m.balls.length - 1]; if (!m.doom && Math.abs(b.x - t.x) < t.r && b.y < t.y && Math.hypot(b.x - t.x, b.y - t.y) < (b.r + t.r) * 1.5) { b.l = null; stack(m, b); return; } }
  const s = Math.min(1, 1700 / (v || 1)); b.vx *= s; b.vy *= s; if (b.l && b.vy < -120) b.l = null; b.py = b.y; loose.push(b);
}
// nobody reads instructions: a hand rolls two balls and builds the first snowman. The first touch of a real hand ends the show
let auto = false; const wait_ = ms => new Promise(r => setTimeout(r, ms));
async function show() {
  const base = men.find(m => m.balls.length === 1); if (!base || hand || !running || scrollY > 60) return; auto = true;
  const e = document.createElement('div'); e.className = 'showhand x'; e.innerHTML = '<svg viewBox="0 0 24 24"><path fill="#fff" stroke="#0a1230" stroke-width="1.6" stroke-linejoin="round" d="M8 11V4.5a1.6 1.6 0 0 1 3.200 0V10l6.3 1.3c1.5.3 2.300 1.5 2 3L18.5 19c-.4 1.800-1.600 3-3.5 3h-3c-1.5 0-2.600-.7-3.400-1.900L4.5 14.5c-1-1.5 1-3 2.200-1.900z"/></svg>'; document.body.append(e);
  let x = innerWidth * .5, y = 260; const at = () => { e.style.transform = `translate(${x - 14}px,${y - 4}px)`; }, to = async (tx, ty, ms, stop) => { const sx = x, sy = y, t0 = performance.now(); for (;;) { await new Promise(requestAnimationFrame); if (!auto) return; const k = Math.min(1, (performance.now() - t0) / ms), q = k * k * (3 - 2 * k); x = sx + (tx - sx) * q; y = sy + (ty - sy) * q; if (hand) { hand.x = x; hand.y = y; } at(); if (k === 1 || stop?.()) return; } };
  for (const f of [.8, .62]) {
    if (!auto || !men.includes(base)) break; const l = base.l, b = base.balls[0], r = b.r * f, from = b.x + Math.min(250, W * .5); await to(from, crust(l, from) - scrollY - 3, 700); if (!auto) break; await wait_(180);
    if (!auto || !grab(x, crust(l, x) - 3, false)) break; grabbed = false; root.classList.remove('grabbing'); await to(b.x + b.r + r + 8, line(l, b.x) - scrollY - 9, 1700, () => !hand || hand.b.r >= r); if (!auto || !hand) break;
    const t = base.balls[base.balls.length - 1]; await to(t.x, t.y - t.r - hand.b.r - 5 - scrollY, 750); await wait_(260); if (!auto || !hand) break; const was = made; let_go(); if (made > was) { made = was; keep('gf-snowmen', made); } await wait_(700);
  }
  e.remove(); if (auto) { auto = false; if (hand) let_go(); const t = base.balls[base.balls.length - 1]; await wait_(900); if (men.includes(base) && !grabbed) say('YOUR TURN. DRAG THE SNOW', t.x + 60, line(base.l, t.x) + 86, 4600); }
}
const mine = () => { if (auto) { auto = false; if (hand) let_go(); } };
let ate = false, finger = null, maybe = null;                    // maybe: a finger on card snow. Sideways rolls it, up or down scrolls the page
addEventListener('mousedown', e => { mine(); ate = false; if (e.button === 0 && !e.target.closest('#mode,#mini,#duck') && grab(...here(e), false)) { ate = true; e.preventDefault(); } }, true);
addEventListener('mousemove', e => { if (auto) return; if (hand && finger === null) { hand.x = e.clientX; hand.y = e.clientY; if (!e.buttons) let_go(); } else if (running) root.classList.toggle('grab', !!what(...here(e), 5, false) && !e.target.closest?.('#mode,#mini,#duck')); });
addEventListener('mouseup', () => { if (finger === null && !auto) let_go(); });
addEventListener('click', e => { if (ate && e.detail) { ate = false; e.preventDefault(); e.stopPropagation(); } }, true);
addEventListener('touchstart', e => { mine(); const t = e.changedTouches[0]; maybe = null; if (e.touches.length !== 1 || !running || e.target.closest('#mode,#mini,#duck')) return; if (grab(...here(t), true)) { finger = t.identifier; e.preventDefault(); } else if (what(...here(t), 16, 'maybe')) maybe = [t.identifier, t.clientX, t.clientY]; }, { passive: false, capture: true });
addEventListener('touchmove', e => {
  if (maybe && e.touches.length === 1) { const t = e.touches[0], dx = Math.abs(t.clientX - maybe[1]), dy = Math.abs(t.clientY - maybe[2]); if (dx + dy > 2) { if (dx > dy * 1.2 && e.cancelable && grab(maybe[1], maybe[2] + scrollY, 'maybe')) finger = t.identifier; maybe = null; } else { e.preventDefault(); } }
  if (finger === null) return; e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === finger && hand) { hand.x = t.clientX; hand.y = t.clientY; } }, { passive: false });
for (const n of ['touchend', 'touchcancel']) addEventListener(n, e => { for (const t of e.changedTouches) if (t.identifier === finger) { finger = null; let_go(); } });
addEventListener('blur', () => { mine(); let_go(); });

// ---- drawing ----
// soft shade with a thin line: a thick one looks like paper, none at all looks lost.
const thin = r => { g.strokeStyle = INK; g.lineWidth = clamp(r * .075, 1.3, 2.1); g.lineJoin = 'round'; };
const GRAIN = Array.from({ length: 512 }, () => Math.random());
function ball(b, shake = 0) {
  const r = b.r, n = 40, p = new Path2D(); for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2 + b.a, q = r * (.985 + .045 * GRAIN[i % n * 7]); p[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); }
  g.save(); g.translate(b.x + shake, b.y); const f = g.createRadialGradient(-r * .3, -r * .38, r * .2, -r * .16, -r * .2, r * 1.28); f.addColorStop(0, '#fff'); f.addColorStop(.52, '#f6faff'); f.addColorStop(.8, '#cfe0fb'); f.addColorStop(1, '#93b3e6'); g.fillStyle = f; g.fill(p); thin(r); g.stroke(p);
  g.rotate(b.a); g.fillStyle = '#a9c4ee'; g.globalAlpha = .5; for (let i = 0; i < 9; i++) { const a = GRAIN[i] * 6.28, d = Math.sqrt(GRAIN[i + 20]) * r * .8; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, r * (.03 + .05 * GRAIN[i + 40]), 0, 7); g.fill(); }
  g.restore();
}
const shade = (r, a, b, c) => { const f = g.createRadialGradient(-r * .34, -r * .42, r * .05, -r * .16, -r * .2, r * 1.25); f.addColorStop(0, a); f.addColorStop(.5, b); f.addColorStop(1, c); return f; };
function bowler(b) {
  const r = b.r; g.save(); g.translate(b.x, b.y); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip(); g.fillStyle = '#17924a'; g.fillRect(-r, -r, r * 2, r * 2);
  g.save(); g.rotate(b.a); g.fillStyle = '#ffc93a'; g.fillRect(-r, -r * .13, r * 2, r * .26); g.fillStyle = '#06281a'; for (const [x, y] of [[.2, -.52], [.52, -.42], [.42, -.74]]) { g.beginPath(); g.arc(x * r, y * r, r * .115, 0, 7); g.fill(); } g.restore();
  g.fillStyle = shade(r, '#ffffff66', '#ffffff00', '#03261ad9'); g.fillRect(-r, -r, r * 2, r * 2); g.fillStyle = '#ffffffd9'; g.beginPath(); g.ellipse(-r * .4, -r * .48, r * .2, r * .11, -.7, 0, 7); g.fill(); g.restore();
  thin(r); g.beginPath(); g.arc(b.x, b.y, r - .5, 0, 7); g.stroke();
}
const WEAR = {
  hat(r) { g.fillStyle = INK; g.fillRect(-r * .95, -r * .16, r * 1.9, r * .24); g.fillRect(-r * .58, -r * 1.05, r * 1.16, r); g.fillStyle = '#e3122f'; g.fillRect(-r * .58, -r * .42, r * 1.16, r * .26); },
  nose(r) { const f = (a, b, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(0, r * a); g.lineTo(r * .95, r * .03); g.lineTo(0, r * b); g.closePath(); g.fill(); }; f(-.15, .15, '#ff8a2a'); f(.02, .15, '#d95b10'); thin(r * 1.6); g.beginPath(); g.moveTo(0, r * .15); g.quadraticCurveTo(-r * .14, 0, 0, -r * .15); g.lineTo(r * .95, r * .03); g.closePath(); g.stroke(); },
  scarf(r) {
    g.save(); g.translate(-r * .44, r * .02); g.rotate(.1); g.fillStyle = '#1fa54e'; g.beginPath(); g.rect(-r * .2, 0, r * .4, r * .86); g.fill(); g.fillStyle = '#157a3c'; g.fillRect(-r * .2, r * .3, r * .4, r * .11); g.fillRect(-r * .2, r * .54, r * .4, r * .11); thin(r * 1.6); g.strokeRect(-r * .2, 0, r * .4, r * .86); g.restore();
    g.fillStyle = '#157a3c'; g.beginPath(); g.ellipse(0, r * .04, r * .84, r * .23, 0, 0, 7); g.fill(); g.fillStyle = '#25b85a'; g.beginPath(); g.ellipse(0, -r * .04, r * .84, r * .2, 0, 0, 7); g.fill(); thin(r * 1.6); g.beginPath(); g.ellipse(0, 0, r * .85, r * .26, 0, 0, 7); g.stroke();
  },
  arm(s, w = 0) { const d = Math.sign(s), r = Math.abs(s); g.strokeStyle = '#5b3216'; g.lineWidth = Math.max(2.5, r * .13); g.lineCap = 'round'; g.beginPath(); g.moveTo(0, 0); g.lineTo(d * r * .85, -r * .55 + w * d); g.moveTo(d * r * .52, -r * .33 + w * d * .6); g.lineTo(d * r * .6, -r * .69 + w * d * .6); g.stroke(); },
};
const wear = (what, x, y, a, r, w) => { g.save(); g.translate(x, y); g.rotate(a); WEAR[what](r, w); g.restore(); };
function man(m) {
  const B = m.balls, n = B.length, t = B[n - 1], r = t.r, q = B[n - 2];
  if (q) { const w = Math.sin(clock * 3 + m.u * 9) * q.r * .14; for (const d of [-1, 1]) wear('arm', q.x + d * q.r * .8, q.y - q.r * .2, 0, d * q.r, w); }
  B.forEach(b => ball(b)); if (!q) return;
  g.fillStyle = INK; for (const d of [-1, 1]) { g.beginPath(); g.ellipse(t.x + d * r * .32, t.y - r * .22, r * .1, r * (Math.sin(clock * .9 + m.u * 30) > .985 ? .02 : .15), 0, 0, 7); g.fill(); }
  for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(q.x, q.y + q.r * (i * .42 - .05), q.r * .085, 0, 7); g.fill(); }
  wear('nose', t.x, t.y + r * .07, 0, r); if (n > 2) { wear('scarf', t.x, t.y + r * .88, 0, r); wear('hat', t.x, t.y - r * .72, -.1, r); }
}
function rubble(p) {
  if (p.item) { g.globalAlpha = clamp(p.s, 0, 1); wear(p.item, p.x, p.y, p.a, p.size); g.globalAlpha = 1; return; }
  g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(p.s, p.s); const P = p.pts, m = P.length, path = k => { g.beginPath(); for (let i = 0; i <= m; i++) { const a = P[i % m], o = P[(i + 1) % m], x = (a[0] + o[0]) / 2 * k, y = (a[1] + o[1]) / 2 * k; i ? g.quadraticCurveTo(a[0] * k * 1.04, a[1] * k * 1.04, x, y) : g.moveTo(x, y); } g.closePath(); };
  path(1); g.fillStyle = '#bfd5f8'; g.fill(); thin(17); g.stroke(); g.rotate(-p.a); g.translate(-p.r * .12, -p.r * .16); g.rotate(p.a); path(.78); g.fillStyle = '#fff'; g.fill(); g.restore();
}
function drift(l) {
  const n = l.n, s = l.w / n, X = i => l.x0 + (i + .5) * s, base = i => l.y0 + (i + .5) * s * l.k, Y = i => base(i) - l.h[i] - (l.h[i] > 2 ? GRAIN[i & 511] * 1.5 : 0);
  const shape = (down, lift) => { g.beginPath(); g.moveTo(X(0) - s / 2, base(0) + 1); for (let i = 0; i < n; i++) g.lineTo(X(i), Math.min(base(i) + 1, Y(i) + l.h[i] * down)); g.lineTo(X(n - 1) + s / 2, base(n - 1) + 1); for (let i = n - 1; i >= 0; i--) g.lineTo(X(i), base(i) + 1 - lift * l.h[i]); g.fill(); };
  g.fillStyle = '#fff'; shape(0, 0); g.fillStyle = '#dce9ff'; shape(.5, 0); g.fillStyle = '#b9d1f8'; shape(.8, 0);
  thin(26); g.beginPath(); let pen = false; for (let i = 0; i < n; i++) if (l.h[i] > 1.2) { g[pen ? 'lineTo' : 'moveTo'](X(i), Y(i)); pen = true; } else pen = false; g.stroke();
}

// ---- the loop ----
function fit() {
  W = root.clientWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, W * H > 1.6e6 ? 1 : 1.5); c.width = Math.round(W * dpr); c.height = Math.round((H + EDGE * 2) * dpr); c.style.width = W + 'px'; c.style.height = H + EDGE * 2 + 'px';
  const n = Math.round(clamp(W / 11, 40, 150)); while (flakes.length < n) flakes.push({ x: rnd(0, W), y: scrollY + rnd(0, H), r: rnd(1.5, 4.5), v: rnd(45, 105), p: rnd(0, 6) }); flakes.length = n; survey();
}
let late = 0; addEventListener('resize', () => { if (!running) return; clearTimeout(late); if (Math.abs(root.clientWidth - W) > 1 || innerHeight > H + EDGE) fit(); else late = setTimeout(fit, 250); });
function tick(dt) {
  clock += dt; storm = Math.max(0, storm - dt); T = scrollY;
  seen = ledges.filter(l => { const r = place(l), v = r.width && r.bottom > -260 && r.top < H + 260; if (v) { if (clock - l.at > 1) { const q = Math.min(l.cap * .5, (clock - l.at) * .12); for (let i = 0; i < l.n; i++) l.h[i] += Math.max(0, Math.min(q, l.cap * .8 - l.h[i])); } l.at = clock; } return v; });
  const rolling = find('#roll'), rr = rolling.style.display === 'block' && rolling.getBoundingClientRect();
  for (const l of seen) { if (l.moved / dt > 420 && l.moved < 200 && l.el.getAnimations().length) { shed(l); for (const m of [...men]) if (m.l === l) crash(m, 0, -300); } settle(l, dt); }
  const feet = find('#duck').getBoundingClientRect(), yard = seen.find(l => l.kind === 'ground'); if (yard && feet.bottom + T > yard.y0 - 25) for (let i = Math.max(0, (feet.left + 12) / l_step(yard) | 0), e = Math.min(yard.n - 1, (feet.right - 12) / l_step(yard) | 0); i <= e; i++) yard.h[i] *= .8;
  const wind = storm ? 240 : 0, speed = storm ? 4 : 1;
  for (const f of flakes) {
    const x = f.x + Math.sin(clock * .7 + f.p) * 18, was = f.y; f.y += f.v * speed * dt; f.x += wind * dt; if (f.x > W + 20) f.x -= W + 40; let down = false;
    for (const l of seen) if (on(l, x)) { const y = crust(l, x); if (was < y && f.y >= y && Math.random() < .5) { drop(l, x, f.r * f.r * 11); down = true; break; } }
    if (down) { f.y = T - rnd(5, 40); f.x = rnd(0, W); } else if (f.y > T + H + 20) { f.y -= H + 40; if (f.y > T + H + 20) f.y = T + rnd(0, H); f.x = rnd(0, W); } else if (f.y < T - 45) { f.y += H + 40; if (f.y < T - 45) f.y = T + rnd(0, H); }
  }
  for (let i = lumps.length; i--;) { const p = lumps[i], was = p.y; p.vy += G * .7 * dt; p.x += p.vx * dt; p.y += p.vy * dt; let gone = p.y > T + H + EDGE || p.x < -20 || p.x > W + 20; if (!gone && p.vy > 0) for (const l of seen) if (on(l, p.x)) { const y = crust(l, p.x); if (was <= y + 4 && p.y >= y) { drop(l, p.x, p.r * p.r * 3); gone = true; break; } } if (gone) lumps.splice(i, 1); }
  for (const m of [...men]) { m.sway *= Math.exp(-3 * dt); if (m.doom) { m.doom -= dt; if (m.doom <= 0) { crash(m, 0, 0, m.why); continue; } } pose(m); if (rr) { const b = m.balls[0]; if (b.x + b.r > rr.left && b.x - b.r < rr.right && b.y + b.r > rr.top + T && m.balls[m.balls.length - 1].y < rr.bottom + T) crash(m, 700, -300, 'STRIKE.', { x: b.x - b.r, y: b.y - 10, r: 90 }); } }
  if (hand) carry(dt);
  for (let i = bits.length; i--;) if (!tumble(bits[i], dt)) bits.splice(i, 1);
  for (let i = loose.length; i--;) { const b = loose[i]; let ok = true; for (let k = 0; k < 3 && ok; k++) ok = fly(b, dt / 3); if (!ok) loose.splice(loose.indexOf(b), 1); }
}
const l_step = l => l.w / l.n;
function draw() {
  const top = clamp(T - EDGE, 0, Math.max(0, document.body.offsetHeight - H - EDGE * 2)); c.style.transform = `translateY(${top}px)`;
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(dpr, 0, 0, dpr, 0, -top * dpr);
  men.forEach(m => seen.includes(m.l) && man(m)); seen.forEach(drift); bits.forEach(rubble);
  g.fillStyle = '#fff'; g.globalAlpha = .75; g.beginPath(); for (const f of flakes) { const x = f.x + Math.sin(clock * .7 + f.p) * 18; g.moveTo(x + f.r, f.y); g.arc(x, f.y, f.r, 0, 7); } g.fill(); g.globalAlpha = 1;
  g.beginPath(); for (const p of lumps) { g.moveTo(p.x + p.r, p.y); g.arc(p.x, p.y, p.r, 0, 7); } thin(17); g.stroke(); g.fill();
  loose.forEach(b => b.iron ? bowler(b) : ball(b)); if (hand) up(hand.b.x, hand.b.y, () => hand.b.iron ? bowler(hand.b) : ball(hand.b, hand.b.r > maxBall() * .84 ? Math.sin(clock * 70) * 1.8 : 0)); else lift.style.display = 'none';
}
function welcome() {                                           // one ball to start with, and an example if there is room
  const l = ledges.find(q => q.kind === 'shelf'); if (!l) return; place(l); const put = (u, rs) => { const m = { l, u, balls: rs.map(r => ({ x: 0, y: 0, r, a: 0, vx: 0, vy: 0 })), sway: 0, doom: 0 }; pose(m); men.push(m); };
  home(); loose.push(iron); put(small() ? .24 : .13, [small() ? 13 : 19]); if (!small()) put(.9, [19, 14, 10]);
  setTimeout(() => { if (!grabbed) show(); }, 1800);
}
function frame(t) {
  if (!root.classList.contains('xmas')) { running = false; lift.style.display = 'none'; if (hand) let_go(); root.classList.remove('grab'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); c.style.transform = ''; return; }
  const dt = clamp((t - last) / 1000, .001, .033); last = t; tick(dt); draw(); requestAnimationFrame(frame);
}
window.letItSnow = () => { if (running) return; running = true; fit(); if (!ready) { ready = true; welcome(); document.fonts?.ready.then(() => running && fit()); addEventListener('load', () => running && fit()); } last = performance.now(); requestAnimationFrame(frame); };
window.snowPuff = (x, y, n) => { for (let i = 0; i < n; i++) lump(x + rnd(-24, 24), y - rnd(0, 26), rnd(-210, 210), -rnd(80, 420), rnd(1.6, 4.2)); };
const jolt = () => { if (running) for (const l of seen) { shed(l); for (const m of [...men]) if (m.l === l) crash(m, 0, -200); } };          // a giant duck lands
window.snowJolt = jolt;
window.blizzard = () => { storm = 7; };
window.snowState = () => ({ iron, bits, men, loose, ledges, hand, lumps, flakes });
})();
