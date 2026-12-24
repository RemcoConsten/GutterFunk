// The normal website has no snow. It has junk: cans, melons, cones and a chair, with real physics. And a lane at the top.
// Same idea as snow.js: page coordinates, one canvas that scrolls along. The physics are cannon-es, the same as in the game.
(() => {
const root = document.documentElement, c = document.querySelector('#junk'), back = c.getContext('2d'); let g = back;
// what you hold is drawn on a small canvas of its own, in front of everything
const lift = document.createElement('canvas'), front = lift.getContext('2d'); lift.className = 'held-up'; lift.setAttribute('aria-hidden', 'true'); lift.width = lift.height = 320; document.body.append(lift);
function up(x, y, paint) { lift.style.display = 'block'; lift.style.transform = `translate(${x - 80}px,${y - scrollY - 80}px)`; g = front; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 320, 320); g.setTransform(2, 0, 0, 2, (80 - x) * 2, (80 - y) * 2); paint(); g = back; }

const rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), pick = a => a[Math.random() * a.length | 0];
const S = 40, EDGE = 160, INK = '#120818', small = () => innerWidth < 760, k = () => small() ? .8 : 1;     // S: pixels per physics metre
let C, world, ledges = [], things = [], bits = [], hand = null, running = false, W = 0, H = 0, T = 0, dpr = 1, last = 0, clock = 0, next = 6, over = 0;
let ball = null, throws = 0, state = 'ready', wait = 0, strikes = 0, quiet = 0;
const keep = (n, v) => { try { if (v === undefined) return localStorage.getItem(n); localStorage.setItem(n, v); } catch { return null; } };

// ---- what there is. Boxes: half width, half height, x, y. Pixels, y goes down ----
const KIND = {
  can: { m: .5, box: [[8, 12, 0, 0]], h: 12 }, pin: { m: 1.1, box: [[7, 12, 0, 9], [4.5, 10, 0, -12]], h: 21 }, cone: { m: 1, box: [[14, 3, 0, 12], [6, 11, 0, -2]], h: 15 },
  duck: { m: .5, box: [[11, 8, 0, 2]], h: 10 }, radio: { m: 2.5, box: [[20, 12, 0, 0]], h: 12 }, chair: { m: 1.8, box: [[12, 2.5, 0, 2], [2.5, 12, -10, -12], [2.2, 9, -10, 13], [2.2, 9, 10, 13]], h: 22 },
  melon: { m: 2, r: 16, h: 16 }, ball: { m: 16, r: 23, h: 23 },
};
const COLOR = ['#ff1f8f', '#12d8f5', '#b6ff1a', '#ff9a1f', '#7a2bff'];
function add(kind, x, y, a = 0) {
  const K = KIND[kind], z = k(), b = new C.Body({ mass: K.m, linearDamping: .02, angularDamping: kind === 'melon' ? .75 : kind === 'ball' ? .12 : .1, allowSleep: true, sleepSpeedLimit: .35, sleepTimeLimit: .45 });
  b.linearFactor.set(1, 1, 0); b.angularFactor.set(0, 0, 1);
  if (K.r) b.addShape(new C.Sphere(K.r * z / S)); else for (const [w, h, ox, oy] of K.box) b.addShape(new C.Box(new C.Vec3(w * z / S, h * z / S, .5)), new C.Vec3(ox * z / S, -oy * z / S, 0));
  b.position.set(x / S, -y / S, 0); b.quaternion.setFromEuler(0, 0, -a); const t = { kind, b, z, col: pick(COLOR), age: 0, hurt: 0 };
  b.addEventListener('collide', e => { const v = Math.abs(e.contact.getImpactVelocityAlongNormal()); if (t.age > .4) t.hurt = Math.max(t.hurt, v * (e.body === ball?.b ? 1.7 : 1)); });
  b.collisionFilterGroup = kind === 'ball' ? 4 : kind === 'pin' ? 2 : 1; b.collisionFilterMask = -1; world.addBody(b); things.push(t); return t;
}
function lose(t) { world.removeBody(t.b); const i = things.indexOf(t); if (i >= 0) things.splice(i, 1); if (hand?.t === t) free(); if (t === ball) ball = null; }
const X = t => t.b.position.x * S, Y = t => -t.b.position.y * S, A = t => -2 * Math.atan2(t.b.quaternion.z, t.b.quaternion.w), speed = t => Math.hypot(t.b.velocity.x, t.b.velocity.y);
const tilt = t => Math.abs(Math.atan2(Math.sin(A(t)), Math.cos(A(t))));

// ---- the tops of cards and titles are shelves ----
function survey() {
  ledges.forEach(l => world.removeBody(l.b));
  ledges = [['.warn', 'lane'], ['footer', 'ground'], ['.hero .btn,.end .btn,main h2,main .card,.tv', '']].flatMap(([q, kind]) => [...document.querySelectorAll(q)].filter(e => e.offsetWidth).map(el => {
    const l = { el, kind, inset: el.matches('.bits .card') ? 112 : 0, stocked: false }; edge(l);
    l.b = new C.Body({ type: C.Body.KINEMATIC, mass: 0 }); l.b.addShape(new C.Box(new C.Vec3(l.w / 2 / S, 12 / S, 2))); put(l); world.addBody(l.b); return l;
  }));
}
function edge(l) {
  const r = l.el.getBoundingClientRect(), y = scrollY;
  if (l.kind) { l.x = l.kind === 'lane' ? 0 : -40; l.w = l.kind === 'lane' ? W : W + 80; l.k = 0; l.y = l.kind === 'lane' ? r.bottom + y - 14 : r.top + y + 19; return r; }
  const s = getComputedStyle(l.el), m = new DOMMatrix(); if (s.rotate !== 'none') m.rotateSelf(parseFloat(s.rotate)); if (s.scale !== 'none') m.scaleSelf(parseFloat(s.scale)); if (s.transform !== 'none') m.multiplySelf(new DOMMatrix(s.transform));
  const cx = (r.left + r.right) / 2, cy = (r.top + r.bottom) / 2 + y, w = l.el.offsetWidth / 2, h = l.el.offsetHeight / 2;
  l.x = cx - m.a * w - m.c * h; l.y = cy - m.b * w - m.d * h; l.w = Math.max(1, m.a * w * 2); l.k = m.b * w * 2 / l.w;
  if (l.inset) { const q = l.w * l.inset / l.el.offsetWidth; l.x += q; l.y += q * l.k; l.w -= q; } return r;
}
const goal = l => { const a = Math.atan(l.k); return [(l.x + l.w / 2 - Math.sin(a) * 12) / S, -(l.y + l.k * l.w / 2 + Math.cos(a) * 12) / S, -a]; };
function put(l) { const [x, y, a] = goal(l); l.b.position.set(x, y, 0); l.b.quaternion.setFromEuler(0, 0, a); l.b.velocity.setZero(); l.b.angularVelocity.setZero(); }
function push(l, dt) {                                         // follow the element, and take along what lies on it
  const [x, y, a] = goal(l), p = l.b.position, dx = x - p.x, dy = y - p.y, was = 2 * Math.atan2(l.b.quaternion.z, l.b.quaternion.w), da = a - was;
  if (Math.abs(dx) + Math.abs(dy) < .004 && Math.abs(da) < .0008) { l.b.velocity.setZero(); l.b.angularVelocity.setZero(); return; }
  if (!l.el.getAnimations().length) { for (const t of things) if (t !== hand?.t && Math.abs(X(t) - l.x - l.w / 2) < l.w / 2 + 10 && Math.abs(Y(t) - l.y) < 110) { t.b.position.x += dx; t.b.position.y += dy; t.b.wakeUp(); } put(l); return; }
  l.b.velocity.set(clamp(dx / dt, -26, 26), clamp(dy / dt, -26, 26), 0); l.b.angularVelocity.set(0, 0, clamp(da / dt, -8, 8)); if (Math.abs(dx) + Math.abs(dy) > 1.5) put(l);
  for (const t of things) if (Math.abs(X(t) - l.x - l.w / 2) < l.w / 2 + 30 && Math.abs(Y(t) - l.y) < 160) t.b.wakeUp();
}
const PILES = [['can', 'can', 'top'], ['melon'], ['cone'], ['duck'], ['radio'], ['radio', 'duck!'], ['pin', 'pin'], ['chair'], ['can'], ['cone', 'can'], ['duck', 'duck', 'duck']];
let deck = [];
function stock(l) {                                            // the first time a shelf is on screen
  l.stocked = true; if (l.kind === 'ground') ['can', 'cone', 'pin', 'radio', 'chair', 'melon'].slice(0, small() ? 3 : 6).forEach((n, i, a) => add(n, W * (.3 + .62 * (i + rnd(-.25, .25)) / a.length), l.y - KIND[n].h * k() - 2)); if (l.kind) return; if (!deck.length) deck = PILES.map(p => [Math.random(), p]).sort((a, b) => a[0] - b[0]).map(p => p[1]);
  if (l.el.matches('.hero .btn')) deck.push(['can']); else if (Math.random() < .3) return;
  const z = k(), pile = deck.pop(); let x = l.x + l.w * rnd(.2, .62); const at = (kind, up = 0) => { add(kind, x, l.y + (x - l.x) * l.k - KIND[kind].h * z - up - 3, l.k); };
  for (const n of pile) { if (n === 'top') { x -= 28 * z; const y = x; x = y - 9 * z; at('can', 25 * z); x = y + 40; } else if (n.endsWith('!')) { x -= 44 * z; at(n.slice(0, -1), 26 * z); } else { at(n); x += (n === 'radio' ? 44 : n === 'can' ? 18 : 30) * z; } }
}

// ---- the lane ----
const lane = () => ledges.find(l => l.kind === 'lane');
function rack() { const l = lane(); if (!l) return; things.filter(t => t.pin).forEach(lose); const z = k(), n = small() ? 5 : 7; for (let i = 0; i < n; i++) add('pin', W * (small() ? .58 : .66) + i * 24 * z, l.y - KIND.pin.h * z - (state === 'ready' && !throws && clock < 1 ? 2 : 170 + i * 26)).pin = true; throws = 0; }
function home() { if (T > H) return; if (ball && ball !== hand?.t) lose(ball); if (ball) return; const l = lane(); if (!l) return; ball = add('ball', small() ? 30 : 52, l.y - KIND.ball.h * k() - (clock < 1 ? 1 : 150)); state = 'ready'; wait = 0; }
function judge() {
  const pins = things.filter(t => t.pin), l = lane(), up = pins.filter(t => tilt(t) < .5 && Math.abs(Y(t) - l.y) < 40 && X(t) > 0 && X(t) < W).length; throws++;
  const x = W * .5, y = l.y; if (!up) { strikes++; say(throws === 1 ? pick(['STRIKE.', 'STRIKE. TELL KEVIN.', 'STRIKE. ON A WEBSITE.']) : throws === 2 ? 'SPARE.' : 'FINALLY.', x, y, 2400); wait = 1.5; state = 'rack'; }
  else { say(up === pins.length ? pick(['GUTTER.', 'THE PINS ARE FINE, THANKS.']) : `${up} LEFT. ${pick(['KEVIN GETS 3.', 'THEY ARE LAUGHING.', 'SO CLOSE. NOT REALLY.'])}`, x, y, 2200); home(); }
}
function smack(dt) {                                           // the page is flat, a lane is not: a fast ball goes through the pins and sends them flying
  const v = ball.b.velocity, s = speed(ball), fast = s > 4 && ball.b.collisionResponse, bx = X(ball), by = Y(ball), R = KIND.ball.r * ball.z;
  for (const t of things) if (t.kind === 'pin') {
    t.b.collisionFilterMask = fast ? ~4 : -1; if (!fast || t === hand?.t) continue; const dx = X(t) - bx, dy = Y(t) - by, w = R + 6 * t.z;
    if (Math.abs(dx) > w || Math.abs(dy) > w + 12) { t.hit = false; continue; } if (t.hit) continue; t.hit = true; spark(X(t) - Math.sign(v.x) * 5, Y(t) - 6, 5);
    if (s < 30 && Math.random() < (s < 12 ? .3 : .07)) continue;                                  // some pins are lucky
    t.b.wakeUp(); t.b.velocity.set(v.x * rnd(.3, .85), Math.abs(v.x) * rnd(.12, .5) + rnd(2, 7), 0); t.b.angularVelocity.set(0, 0, -Math.sign(v.x || 1) * rnd(5, 20)); v.x *= .975;
  }
}
let gone = 0;
function visit(dt) {                                           // at the bottom of the page the ball rolls in from the left, because the duck lives there
  const l = ledges.find(q => q.kind === 'ground'), z = k(); if (T < H || l.y > T + H - 10 || ball && ball === hand?.t) { gone = 0; return; }
  if (ball?.enter && X(ball) > (small() ? 34 : 70)) { ball.b.velocity.x *= .8; ball.b.angularVelocity.z *= .8; if (speed(ball) < .3) ball.enter = false; }
  const y = ball ? Y(ball) : 0; if (ball && X(ball) > -60 && X(ball) < W + 30 && y > T - 200 && y < T + H + 20) { gone = 0; return; }
  gone += dt; if (gone < .8) return; gone = 0; if (ball) lose(ball); state = 'ready'; ball = add('ball', -22, l.y - KIND.ball.h * z - 1); ball.enter = true; ball.b.velocity.x = 4.5; ball.b.angularVelocity.z = -4.5 * S / (KIND.ball.r * z);
}
let trot = 0;
function peck(dt) {                                            // the walking duck, and things that land on it or lie in its way
  const r = document.querySelector('#duck').getBoundingClientRect(), mid = (r.left + r.right) / 2, step = mid - trot; trot = mid; if (window.duckBusy() || !r.width || r.top > H) return;
  for (const t of [...things]) {
    const v = speed(t), q = KIND[t.kind].h * t.z, x = X(t), y = Y(t) - T, vy = t.b.velocity.y; t.kick = Math.max(0, (t.kick || 0) - dt); if (t === hand?.t || x < r.left - q * .5 || x > r.right + q * .5 || y + q < r.top + 2 || y - q > r.bottom) continue;
    if (t === ball) { if (v < 5) continue; t.enter = false; const b = window.duckHit('ball') === 'bounce'; t.b.velocity.x *= b ? -.7 : .8; t.b.velocity.y = 8; return; }
    if (t.age < 1.2 || t.kick) continue; const above = y < r.top + 16 && vy < -2.5;
    if (v > 6 || above) { t.kick = 1.5; spark(x, y + T); if (window.duckGets(t.kind)) lose(t); else { t.b.velocity.x *= -.5; t.b.velocity.y = 6; } return; }
    if (v < 2 && Math.abs(step) > .1 && Math.abs(step) < 12 && (x - mid) * step > 0) { t.kick = 1.6; t.b.wakeUp(); t.b.velocity.set(Math.sign(step) * rnd(2.5, 5), rnd(3, 6), 0); t.b.angularVelocity.set(0, 0, -Math.sign(step) * rnd(2, 7)); }
  }
}
function spark(x, y, n = 7) { const a = rnd(0, 6); for (let i = 0; i < n; i++) bits.push({ x, y, r: rnd(3, 6), star: true, a: rnd(0, 6), s: rnd(-9, 9), vx: Math.cos(a + i * 6.28 / n) * rnd(120, 300), vy: Math.sin(a + i * 6.28 / n) * rnd(120, 300) - 90, col: pick(['#ffe600', '#fff', '#ff9a1f']) }); }
function crush(t) { if (t.crushed) return; t.crushed = true; t.b.removeShape(t.b.shapes[0]); t.b.addShape(new C.Box(new C.Vec3(9.5 * t.z / S, 6 * t.z / S, .5))); spark(X(t), Y(t), 4); }
function referee(dt) {
  if (scrollY > H) return; if (state === 'rack') { wait -= dt; if (wait <= 0) { rack(); home(); } return; }
  if (!ball) { home(); return; } if (ball === hand?.t) return;
  const x = X(ball), y = Y(ball), l = lane(); if (state === 'ready') { if (Math.abs(ball.b.velocity.x) > 3 && y < l.y + 20) { state = 'rolling'; wait = 0; } return; }
  wait += dt; if (x > W + 40 || x < -40 || y > l.y + 60 || (speed(ball) < .5 && wait > .6) || wait > 7) { if (wait > 100) return; state = 'count'; wait = 1000; setTimeout(() => { if (state === 'count') { state = 'ready'; judge(); } }, 900); }
}

// ---- hands, the same as with the snow ----
function what(x, y, more) { let best = null, d = 1e9; for (const t of things) { const K = KIND[t.kind], r = Math.max(K.r || 0, K.h) * t.z + more, q = Math.hypot(X(t) - x, Y(t) - y); if (q < r && q < d) { d = q; best = t; } } return best; }
function grab(x, y, more) { if (!running || hand) return false; const t = what(x, y, more); if (!t) return false; hand = { t, x, y: y - scrollY, sx: x, sy: y - scrollY, ox: X(t) - x, oy: Y(t) - y, at: clock }; bubble?.remove(); keep('gf-rolled', 1); root.classList.add('grabbing'); return true; }
const free = () => { if (hand) hand.t.b.collisionResponse = true; hand = null; root.classList.remove('grabbing'); };
function drop() {
  if (!hand) return; const { t } = hand, tap = clock - hand.at < .25 && Math.abs(hand.x - hand.sx) + Math.abs(hand.y - hand.sy) < 8; free(); t.b.wakeUp();
  if (tap && t === ball) { const v = Math.max(17, W / S * .72) * (X(t) < W * .6 ? 1 : -1); t.b.velocity.set(v, 0, 0); t.b.angularVelocity.set(0, 0, -v * S / (KIND.ball.r * t.z)); }
  else if (tap) { t.b.velocity.set(rnd(-4, 4), 14, 0); t.b.angularVelocity.set(0, 0, rnd(-9, 9)); if (t.kind === 'duck') say('QUACK.', X(t), Y(t) - 16); }
}
function carry(dt) {
  const { t } = hand, b = t.b, dx = (hand.x + hand.ox) / S - b.position.x, dy = -(hand.y + scrollY + hand.oy) / S - b.position.y, d = Math.hypot(dx, dy), v = Math.min(42, d * 17) / (d || 1);
  b.wakeUp(); b.velocity.set(dx * v, dy * v, 0); if (d > 2.4) b.collisionResponse = false; else if (d < .5) b.collisionResponse = true;
  if (!KIND[t.kind].r) { const a = Math.atan2(Math.sin(A(t)), Math.cos(A(t))); b.angularVelocity.set(0, 0, a * 9); }
}
let ate = false, finger = null; const here = e => [e.clientX, e.clientY + scrollY], off = e => e.target.closest?.('#mode,#mini,#duck');
addEventListener('mousedown', e => { ate = false; if (e.button === 0 && !off(e) && grab(...here(e), 4)) { ate = true; e.preventDefault(); } }, true);
addEventListener('mousemove', e => { if (hand && finger === null) { hand.x = e.clientX; hand.y = e.clientY; if (!e.buttons) drop(); } else if (running) root.classList.toggle('grab', !!what(...here(e), 4) && !off(e)); });
addEventListener('mouseup', () => { if (finger === null) drop(); });
addEventListener('click', e => { if (ate && e.detail) { ate = false; e.preventDefault(); e.stopPropagation(); } }, true);
addEventListener('touchstart', e => { const t = e.changedTouches[0]; if (e.touches.length === 1 && !off(e) && grab(...here(t), 9)) { finger = t.identifier; e.preventDefault(); } }, { passive: false, capture: true });
addEventListener('touchmove', e => { if (finger === null) return; e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === finger && hand) { hand.x = t.clientX; hand.y = t.clientY; } }, { passive: false });
for (const n of ['touchend', 'touchcancel']) addEventListener(n, e => { for (const t of e.changedTouches) if (t.identifier === finger) { finger = null; drop(); } });
addEventListener('blur', drop);

let bubble = null;
function say(text, x, y, ms = 1700) {
  if (y < scrollY - 60 || y > scrollY + H + 60) return; bubble?.remove(); const e = bubble = document.createElement('div'); e.className = 'wish out snowsay'; e.setAttribute('aria-hidden', 'true'); e.textContent = window.tr?.(text) ?? text; document.body.append(e);
  e.style.left = clamp(x - e.offsetWidth / 2, 8, innerWidth - e.offsetWidth - 8) + 'px'; e.style.top = Math.max(8, y - scrollY - e.offsetHeight - 14) + 'px';
  e.animate([{ scale: 0 }, { scale: 1.12, offset: .08 }, { scale: 1, offset: .14 }, { scale: 1, offset: .9 }, { scale: 0 }], { duration: ms }).onfinish = () => e.remove();
}
function splat(t) {                                            // a melon has limits
  const x = X(t), y = Y(t), vx = t.b.velocity.x * S, vy = -t.b.velocity.y * S, r = KIND.melon.r * t.z; lose(t); let a = rnd(0, 6);
  for (let i = 0; i < 6; i++) { const w = Math.PI / 3; bits.push({ x, y, r, a: a + w * i, w, vx: vx * .4 + Math.cos(a + w * i + w / 2) * rnd(90, 260), vy: vy * .3 + Math.sin(a + w * i + w / 2) * 190 - rnd(120, 330), s: rnd(-9, 9) }); }
  for (let i = 0; i < 16; i++) bits.push({ x, y, r: rnd(2, 4.5), vx: vx * .4 + rnd(-260, 260), vy: -rnd(40, 460) }); say(pick(['MELON DOWN.', 'THAT WAS LUNCH.', 'SPLAT.']), x, y - 10);
}

// ---- drawing ----
const box = (x, y, w, h, col, r = 0) => { g.fillStyle = col; g.beginPath(); r && g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); g.fill(); g.stroke(); };
const poly = (p, col) => { g.fillStyle = col; g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.closePath(); g.fill(); g.stroke(); };
const disc = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const DRAW = {
  can(t) { if (t.crushed) g.scale(1.18, .5); box(-8, -12, 16, 24, '#dfe6f2', 2.5); g.fillStyle = t.col; g.fillRect(-7, -7, 14, 14); g.fillStyle = '#ffffffb0'; g.fillRect(-5, -11, 2.5, 22); g.fillStyle = INK; g.fillRect(-7, -8, 14, 1.4); g.fillRect(-7, 6.6, 14, 1.4); },
  pin() { g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-5, 21); g.bezierCurveTo(-10, 6, -8, 2, -4, -6); g.bezierCurveTo(-3, -10, -6, -13, -5, -17); g.bezierCurveTo(-4, -23, 4, -23, 5, -17); g.bezierCurveTo(6, -13, 3, -10, 4, -6); g.bezierCurveTo(8, 2, 10, 6, 5, 21); g.closePath(); g.fill(); g.save(); g.clip(); g.fillStyle = '#ff1f4f'; g.fillRect(-9, -10.5, 18, 2.6); g.fillRect(-9, -6, 18, 2.6); g.fillStyle = '#d5c9ee'; g.fillRect(3, -24, 8, 46); g.restore(); g.stroke(); },
  cone() { poly([[-6.5, 9], [-2, -13], [2, -13], [6.5, 9]], '#ff7a1a'); poly([[-4.6, 0], [-3.4, -6], [3.4, -6], [4.6, 0]], '#fff'); box(-14, 9, 28, 6, '#ff7a1a', 1.5); },
  duck() { poly([[8, -5], [15, -3], [8, 0]], '#ff7a1a'); g.fillStyle = '#ffd21a'; g.beginPath(); g.moveTo(-12, -2); g.quadraticCurveTo(-7, 1, -2, -2); g.bezierCurveTo(-3, -14, 11, -14, 9, -3); g.bezierCurveTo(14, 4, 8, 10, 0, 10); g.bezierCurveTo(-9, 10, -12, 5, -12, -2); g.fill(); g.stroke(); disc(5, -6, 1.5, INK); },
  radio(t) { g.beginPath(); g.moveTo(-12, -12); g.lineTo(-12, -17); g.lineTo(12, -17); g.lineTo(12, -12); g.stroke(); box(-20, -12, 40, 24, t.col, 2.5); for (const d of [-1, 1]) { disc(d * 11, 2, 7, INK); disc(d * 11, 2, 3 + Math.sin(clock * 11) * .8, '#ffe600'); } g.fillStyle = INK; g.fillRect(-4, -9, 8, 5); },
  chair() { for (const x of [-12.5, 7.6]) box(x, 4, 4.6, 18, '#c9762e'); box(-12.5, -24, 5, 27, '#c9762e'); box(-13, -.5, 26, 5, '#e3202f', 1); },
  melon(t) { const r = 16; g.fillStyle = '#2f9e44'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.save(); g.clip(); g.fillStyle = '#14602a'; for (let i = -2; i < 3; i++) { g.beginPath(); g.ellipse(i * 7.4, 0, 1.9, r, 0, 0, 7); g.fill(); } g.restore(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); shine(t, r); },
  ball(t) { const r = 23; g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip(); ['#7a2bff', '#12d8f5', '#ff1f8f', '#ff9a1f'].forEach((q, i) => { g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r + 1, i * 1.571, i * 1.571 + 1.6); g.quadraticCurveTo(r * .5 * Math.cos(i * 1.571 + .7), r * .5 * Math.sin(i * 1.571 + .7), 0, 0); g.fill(); }); for (const [x, y] of [[5, -11], [12, -9], [9, -17]]) disc(x, y, 2.6, INK); g.restore(); shine(t, r); g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); },
};
function shine(t, r) { g.save(); g.rotate(-A(t)); const f = g.createRadialGradient(-r * .34, -r * .42, r * .05, -r * .16, -r * .2, r * 1.25); f.addColorStop(0, '#ffffff66'); f.addColorStop(.5, '#ffffff00'); f.addColorStop(1, '#120818c0'); disc(0, 0, r - .5, f); g.fillStyle = '#ffffffd9'; g.beginPath(); g.ellipse(-r * .4, -r * .48, r * .2, r * .11, -.7, 0, 7); g.fill(); g.restore(); }
function draw() {
  const top = clamp(T - EDGE, 0, Math.max(0, document.body.offsetHeight - H - EDGE * 2)); c.style.transform = `translateY(${top}px)`; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); g.setTransform(dpr, 0, 0, dpr, 0, -top * dpr);
  g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round'; const show = t => { const x = X(t), y = Y(t); if (y < top - 60 || y > top + H + EDGE * 2 + 60) return; g.save(); g.translate(x, y); g.rotate(A(t)); g.scale(t.z, t.z); if (t.flat) { const f = t.flat > .6 ? 1 : t.flat / .6 * Math.cos((.6 - t.flat) * 22); g.translate(0, 10); g.scale(1 + .45 * f, 1 - .68 * f); g.translate(0, -10); } g.lineWidth = 1.9 / t.z; DRAW[t.kind](t); g.restore(); };
  things.forEach(t => t !== hand?.t && show(t)); if (hand) up(X(hand.t), Y(hand.t), () => { g.strokeStyle = INK; g.lineJoin = g.lineCap = 'round'; show(hand.t); }); else lift.style.display = 'none';
  for (const p of bits) { g.save(); g.translate(p.x, p.y); if (p.w) { g.rotate(p.a); g.lineWidth = 1.9; g.fillStyle = '#ff4f5e'; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, p.r, 0, p.w); g.closePath(); g.fill(); g.strokeStyle = '#2f9e44'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, p.r - 1.5, 0, p.w); g.stroke(); g.strokeStyle = INK; g.lineWidth = 1.7; g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, p.r, 0, p.w); g.closePath(); g.stroke(); disc(p.r * .5, p.r * .2, 1.2, INK); disc(p.r * .55, p.r * .42, 1.2, INK); } else if (p.star) { g.rotate(p.a); g.fillStyle = p.col; g.lineWidth = 1.6; g.beginPath(); for (let i = 0; i < 10; i++) { const q = p.r * (i % 2 ? .48 : 1.15), a = i * Math.PI / 5; g.lineTo(Math.cos(a) * q, Math.sin(a) * q); } g.closePath(); g.stroke(); g.fill(); } else if (p.note) { g.font = '26px sans-serif'; g.lineWidth = 4; g.strokeText(p.note, 0, 0); g.fillStyle = p.col; g.fillText(p.note, 0, 0); } else disc(0, 0, p.r, p.col || '#ff4f5e'); g.restore(); }
}

// ---- the loop ----
function size() { W = root.clientWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, W * H > 1.6e6 ? 1 : 2); c.width = Math.round(W * dpr); c.height = Math.round((H + EDGE * 2) * dpr); c.style.width = W + 'px'; c.style.height = H + EDGE * 2 + 'px'; }
function reset() { free(); size(); [...things].forEach(lose); bits = []; deck = []; ball = null; clock = 0; throws = 0; state = 'ready'; survey(); rack(); home(); }
let late = 0; addEventListener('resize', () => { if (!running) return; clearTimeout(late); late = setTimeout(() => { if (running) Math.abs(root.clientWidth - W) > 1 ? reset() : size(); }, 200); });
function tick(dt) {
  clock += dt; T = scrollY; const roll = document.querySelector('#roll'), rr = roll.style.display === 'block' && roll.getBoundingClientRect();
  for (const l of ledges) { const r = edge(l); if (r.bottom < -400 || r.top > H + 400) continue; push(l, dt); if (!l.stocked && r.bottom > -40 && r.top < H + 40) stock(l); }
  if (hand) carry(dt); if (ball) smack(dt); const n = clamp(Math.round(dt * 120), 1, 4); for (let i = 0; i < n; i++) world.step(dt / n);
  for (const t of [...things]) {
    t.age += dt; if (t.flat) t.flat = Math.max(0, t.flat - dt * 1.1); const b = t.b, v = speed(t), y = Y(t), x = X(t); if (v > 45) b.velocity.scale(45 / v, b.velocity); b.position.z = 0;
    if (t.hurt) { const h = t.hurt; t.hurt = 0; if (t.kind === 'melon' && h > 13.5 && t !== hand?.t) { splat(t); continue; } if ((t.kind === 'duck' || t.kind === 'cone') && h > 6) t.flat = 1; if (t.kind === 'can' && h > 13) crush(t); if (t.kind === 'radio' && h > 8 && clock > (t.jam || 0)) { t.jam = clock + 1.5; for (let i = 0; i < 4; i++) bits.push({ x, y: y - 12, r: 20, note: pick(['♪', '♫']), vx: rnd(-150, 150), vy: -rnd(320, 620), col: pick(COLOR) }); } if (h > 7 && clock > quiet && t !== ball) { const s = { duck: 'QUACK.', chair: 'PUT IT BACK.' }[t.kind]; if (s) { say(s, x, y - 20); quiet = clock + 3; } } }
    if (rr && x > rr.left && x < rr.right && y - T > rr.top - 20 && y - T < rr.bottom + 20) { b.wakeUp(); b.velocity.set(rnd(12, 26), rnd(8, 20), 0); b.angularVelocity.set(0, 0, rnd(-14, 14)); }
    if (t !== hand?.t && t !== ball && (x < -80 || x > W + 80 || y > document.body.offsetHeight + 60)) { if (t.pin) { b.sleep(); b.position.set(-9, 90, 0); } else lose(t); }
    else if (!Number.isFinite(x + y)) lose(t);
  }
  if (ball && ball !== hand?.t && state === 'ready' && ball.b.sleepState === 2 && Math.abs(Y(ball) - lane().y) > 60 && scrollY < 60) home();
  for (let i = bits.length; i--;) { const p = bits[i]; p.vy += 1700 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.w || p.star) p.a += p.s * dt; if (p.y > T + H + 200) bits.splice(i, 1); }
  visit(dt); peck(dt); referee(dt); next -= dt; if (next < 0) { next = rnd(4, 8); if (T > H * .7 && things.length < 48) add(pick(['can', 'can', 'pin', 'melon', 'duck', 'cone', 'can']), rnd(.06, .94) * W, T - 40, rnd(-1, 1)); }
}
function frame(t) {
  if (root.classList.contains('xmas')) { running = false; lift.style.display = 'none'; free(); root.classList.remove('grab'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height); c.style.transform = ''; return; }
  const dt = clamp((t - last) / 1000, .001, .033); last = t; tick(dt); draw(); requestAnimationFrame(frame);
}
let loading = false;
window.dropJunk = async () => {
  if (running || loading) return; loading = true;
  try { C ||= await import('./lib/cannon-es.js'); await document.fonts?.ready; } catch { loading = false; return; }        // no physics, no junk. The website does not mind
  loading = false; if (running || root.classList.contains('xmas')) return;
  if (!world) { world = new C.World({ gravity: new C.Vec3(0, -46, 0), allowSleep: true }); world.solver.iterations = 14; world.defaultContactMaterial.friction = .42; world.defaultContactMaterial.restitution = .22; world.defaultContactMaterial.contactEquationStiffness = 4e7; world.defaultContactMaterial.contactEquationRelaxation = 4; }
  running = true; reset(); last = performance.now(); requestAnimationFrame(frame);
  setTimeout(() => { if (running && ball && !keep('gf-rolled') && scrollY < 60) say('ROLL ME', X(ball), Y(ball) - 24, 4200); }, 2200);
};
window.junkGive = (kind, x, y, vx) => { if (!running) return; const t = add(kind, x, y); t.kick = 2; t.b.velocity.set(vx, 9, 0); t.b.angularVelocity.set(0, 0, rnd(-6, 6)); };
window.junkPuff = (x, y, n, col) => { for (let i = 0; i < n; i++) bits.push({ x: x + rnd(-24, 24), y: y - rnd(0, 14), r: rnd(2, 5), vx: rnd(-230, 230), vy: -rnd(90, 460), col: col || pick(['#8a5a30', '#a87040', '#6b4322']) }); };
window.junkJolt = () => { if (running) for (const t of things) if (t !== hand?.t && Math.abs(Y(t) - T - H / 2) < H) { t.b.wakeUp(); t.b.velocity.y += rnd(9, 17); t.b.velocity.x += rnd(-3, 3); t.b.angularVelocity.z += rnd(-8, 8); } };
window.junkState = () => ({ things, ledges, ball, hand, bits, state, throws, strikes, X, Y, A, C, add });
if (!root.classList.contains('xmas') && !matchMedia('(prefers-reduced-motion:reduce)').matches) window.dropJunk();
})();
