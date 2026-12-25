import test from 'node:test';
import assert from 'node:assert/strict';
import { S, NOW, MIN, STRIKES, FIVES, GUTTER, OPEN, server, start, hand, publish, play } from './helpers.js';
import { Float, Timestamp } from './rules-engine.js';

const yes = r => assert.equal(r.ok, true, JSON.stringify(r.why)), no = (r, m) => assert.equal(r.ok, false, m);
const ready = (frames = OPEN, bonus = 0, rival = 0) => { const db = server(); yes(start(db, 'ann', rival)); db.time += 3 * MIN; yes(hand(db, frames, bonus)); return db; };
const begun = (rival = 0) => { const db = server(); yes(start(db, 'ann', rival)); db.time += 3 * MIN; return db; };
const row = (db, b, uid = 'ann') => db.data(`boards/${S.boardIds(db.time)[b]}/s/${uid}`);

test('an honest game gets on all three boards', () => {
  const db = server(); yes(play(db, { frames: STRIKES, bonus: 48, rival: 6 }));
  for (const b of ['all', 'day', 'week']) { assert.equal(row(db, b).score, 348); assert.deepEqual(Object.keys(row(db, b)).sort(), ['at', 'name', 'r', 'score']); }
});
test('invented scores', () => {
  for (const score of [9999999, 71, 69, -1, '70', null, 70.5, new Float(70), Infinity, NaN, [70]]) no(hand(begun(), OPEN, 0, 'ann', { score }), String(score));
  no(hand(begun(), STRIKES, 0, 'ann', { score: 301 }));
});
test('bonus: only totals that this rival can give', () => {
  for (const rival of [0, 1, 2, 3, 4, 5, 6, 7, 8, 500, 9999]) { const max = S.maxBonus(rival), can = S.bonusTotals(rival), db = begun(rival), saved = new Map(db.docs);
    for (let b = -2; b <= max + 5; b++) { db.docs = new Map(saved); assert.equal(hand(db, OPEN, b).ok, can.includes(b), `rival ${rival} bonus ${b}`); } }
  for (const bonus of ['5', 5.5, new Float(5), null]) no(hand(begun(), OPEN, 0, 'ann', { bonus, score: 75 }));
});
test('rolls that cannot happen', () => {
  const good = S.packRolls(OPEN), put = (...c) => { const r = [...good]; for (const [i, v] of c) r[i] = v; return r; };
  const bad = [put([0, 8]), put([16, 9]), put([0, 11], [1, 0]), put([0, -1]), put([0, 2.5]), put([0, '3']), put([0, null]), put([20, 5]), put([18, 5], [19, 5], [20, 11]), put([18, 10], [19, 5], [20, 6]),
    put([18, 7], [19, 4]), good.slice(1), [...good, 0], [], 'x', null, {}];
  for (const rolls of bad) { const sum = Array.isArray(rolls) ? rolls.reduce((a, b) => a + Number(b), 0) : 0; for (const score of [70, sum, sum + 10]) no(hand(begun(), OPEN, 0, 'ann', { rolls, score }), JSON.stringify(rolls)); }
});
test('too many pins in any frame, with the total that the rules themselves would work out', () => {
  const add = r => { let t = r[18] + r[19] + r[20]; for (let i = 0; i < 18; i += 2) { const [a, b, c, d, e = d] = r.slice(i, i + 5), last = i === 16 ? d : e; t += a + b + (a === 10 ? c + (c === 10 ? last : d) : a + b === 10 ? c : 0); } return t; };
  assert.equal(add(S.packRolls(STRIKES)), 300); assert.equal(add(S.packRolls(FIVES)), 150);
  for (let f = 0; f < 10; f++) for (const pair of [[9, 9], [10, 10], [10, 1], [6, 5]]) { if (f === 9 && pair[0] === 10) continue; const rolls = S.packRolls(OPEN); [rolls[2 * f], rolls[2 * f + 1]] = pair; no(hand(begun(), OPEN, 0, 'ann', { rolls, score: add(rolls) }), `frame ${f + 1}: ${pair}`); }
});
// The rules add up without a loop. Compare with the normal way, for real games, broken games and wrong totals.
test('4,000 random games: the rules and the normal scoring always agree', () => {
  let seed = 7; const rnd = n => (seed = seed * 48271 % 2147483647) % n, db = begun(), saved = new Map(db.docs); let fine = 0, broken = 0, most = 0;
  const pins = left => rnd(3) ? rnd(left + 1) : left;
  for (let k = 0; k < 4000; k++) {
    const frames = [...Array(9)].map(() => { const a = pins(10); return a === 10 ? [10] : [a, pins(10 - a)]; }), a = pins(10), b = pins(a === 10 ? 10 : 10 - a);
    frames.push(a === 10 || a + b === 10 ? [a, b, pins(a === 10 && b < 10 ? 10 - b : 10)] : [a, b]); assert.ok(S.validateFrames(frames).ok);
    const rolls = S.packRolls(frames); let score = S.scoreFrames(frames), ok = true;
    if (k % 2) {                                                      // change one place, and work out separately whether that can still be a game
      rolls[rnd(21)] = rnd(11); const f = [...Array(9)].map((_, i) => rolls[2 * i] === 10 && !rolls[2 * i + 1] ? [10] : rolls.slice(2 * i, 2 * i + 2)), [x, y, z] = rolls.slice(18);
      f.push(x === 10 || x + y === 10 ? [x, y, z] : z ? [x, y, z] : [x, y]); ok = S.validateFrames(f).ok; score = ok ? S.scoreFrames(f) : score;
    }
    ok ? fine++ : broken++;
    db.docs = new Map(saved); assert.equal(hand(db, OPEN, 0, 'ann', { rolls, score }).ok, ok, JSON.stringify(rolls)); most = Math.max(most, db.stats.expressions);
    if (ok) { db.docs = new Map(saved); no(hand(db, OPEN, 0, 'ann', { rolls, score: score + 1 + rnd(9) })); }
  }
  assert.ok(fine > 2000 && broken > 500, `${fine} ${broken}`); assert.ok(most < 700, String(most));
});
test('time: not under a minute, not after three hours', () => {
  const after = s => { const db = server(); start(db); db.time += s * 1000; return hand(db); };
  no(after(0)); no(after(59.9)); yes(after(60)); yes(after(3 * 3600)); no(after(3 * 3600 + 1));
  const db = ready(); db.time += 3 * 60 * MIN; no(publish(db), 'published too late');
});
test('the start time cannot be made up, or changed later', () => {
  for (const t of [new Timestamp(0), 0, null, 'now']) no(start(server(), 'ann', 0, { t }));
  for (const r of [-1, 10000, 1.5, '0', null, new Float(2)]) no(start(server(), 'ann', r));
  no(start(server(), 'ann', 0, { extra: 1 }));
  const db = begun(); no(hand(db, OPEN, 0, 'ann', { t: new Timestamp(db.time - 9 * MIN) })); no(hand(db, OPEN, 41, 'ann', { r: 6 }));
  no(db.commit('ann', [{ path: 'tickets/ann', data: { t: new Timestamp(1), r: 0 } }]));
});
test('one ticket, one game, one publication', () => {
  let db = ready(OPEN); no(hand(db, STRIKES), 'second game on the same ticket'); yes(publish(db)); no(publish(db), 'again'); no(hand(db, STRIKES)); no(publish(db, 'Bob'));
  db = ready(OPEN); for (const ticket of [{ score: 300 }, { r: 6 }, { rolls: [] }, { bonus: 5 }, { t: NOW }]) no(publish(db, 'Ann', { ticket, row: ticket.score ? { score: 300 } : {} }), JSON.stringify(ticket));
  db = begun(); no(db.commit('ann', [{ path: 'tickets/ann', merge: true, data: { rolls: S.packRolls(OPEN), bonus: 0, score: 70, name: 'Ann', at: NOW, d: S.dayNumber(db.time), w: S.weekNumber(db.time) } }]), 'both steps at once');
});
test('a row needs a ticket that is published in the same request', () => {
  const data = { name: 'Ann', score: 70, r: 0, at: NOW }, path = 'boards/all/s/ann';
  no(server().commit('ann', [{ path, data }])); no(begun().commit('ann', [{ path, data }])); no(ready().commit('ann', [{ path, data }]));
  const db = ready(); yes(publish(db, 'Ann', { boards: ['all'] })); db.time += 5; no(db.commit('ann', [{ path: `boards/${S.boardIds(db.time).day}/s/ann`, data }]));
  no(db.commit('ann', [{ path: 'tickets/ann', data: { t: NOW, r: 0 } }, { path: `boards/${S.boardIds(db.time).day}/s/ann`, data }]));
});
test('no second life for a published game: not after midnight, not with the old time, not by hand', () => {
  let db = server(); db.time = Date.UTC(2026, 11, 24) - 4 * MIN; yes(play(db)); db.time += 2 * MIN; no(publish(db, 'Ann', { boards: [S.boardIds(db.time).day] }), 'the same game on the board of the next day'); no(publish(db, 'Ann', { boards: [] }));
  db = ready(); yes(publish(db, 'Ann', { boards: ['all'] })); const at = db.data('tickets/ann').at; db.time += 9; for (const t of [at, NOW]) no(db.commit('ann', [{ path: `boards/${S.boardIds(db.time).day}/s/ann`, data: { name: 'Ann', score: 70, r: 0, at: t } }]));
  no(db.commit('ann', [{ path: 'boards/all/s/ann', data: { name: 'Ann', score: 300, r: 0, at: NOW } }]), 'a better score written over the own row');
  for (const at of [new Timestamp(0), new Timestamp(db.time + 1e6), null]) no(publish(ready(), 'Ann', { ticket: { at }, boards: [] }));
});
test('a row is an exact copy of the game', () => {
  for (const row of [{ score: 71 }, { score: 300 }, { name: 'Other' }, { r: 5 }, { at: new Timestamp(5) }, { extra: 'x' }, { score: new Float(70) }, { score: '70' }]) no(publish(ready(), 'Ann', { row }), JSON.stringify(row));
});
test('only the boards of now', () => {
  const { day, week } = S.boardIds(ready().time), n = +day.slice(4), w = +week.slice(5);
  for (const b of [`day_${n - 1}`, `day_${n + 1}`, `week_${w + 1}`, `week_${w - 1}`, 'day_', 'week_x', 'month_1', 'ALL']) no(publish(ready(), 'Ann', { boards: [b] }), b);
  for (const ticket of [{ d: n - 1 }, { d: n + 1 }, { w: w + 1 }, { w: w - 1 }, { d: n + 0.5 }, { d: String(n) }, { w: null }, { d: new Float(n) }, { w: new Float(w) }]) no(publish(ready(), 'Ann', { ticket, boards: ['all'] }), JSON.stringify(ticket));
  for (const iso of ['2026-12-27T23:59:59.999Z', '2026-12-28T00:00:00Z', '2026-12-31T23:59:59Z', '2027-01-01T00:00:00Z', '2027-01-03T23:59:59Z', '2027-01-04T00:00:00Z', '2026-10-25T01:00:00Z', '2027-03-28T01:00:00Z']) {
    const db = server(); db.time = Date.parse(iso) - 3 * MIN; yes(play(db)); }
});
test('only your own things', () => {
  let db = ready(); no(publish(db, 'Ann', { as: 'bob' })); no(publish(db, 'Ann', { as: null })); no(publish(db, 'Ann', { rowOwner: 'bob' }));
  no(start(server(), null)); no(server().commit('bob', [{ path: 'tickets/ann', data: { t: NOW, r: 0 } }])); no(hand(begun(), OPEN, 0, 'ann', { extra: 1 }));
  no(begun().commit('bob', [{ path: 'tickets/ann', data: { t: NOW, r: 0 } }]), 'wiping the ticket of somebody else');
  assert.equal(db.get('ann', 'tickets/ann').ok, true); assert.equal(db.get('bob', 'tickets/ann').ok, false); assert.equal(db.get(null, 'tickets/ann').ok, false);
});
test('only a better score replaces the old one', () => {
  const db = server(); yes(play(db, { frames: FIVES })); no(play(db, { frames: OPEN })); no(play(db, { frames: FIVES })); assert.equal(row(db, 'all').score, 150);
  yes(play(db, { frames: STRIKES, name: 'Annie' })); assert.deepEqual([row(db, 'all').score, row(db, 'all').name], [300, 'Annie']);
  db.time += 24 * 60 * MIN; yes(play(db, { frames: GUTTER, boards: [S.boardIds(db.time + 3 * MIN).day] })); assert.equal(row(db, 'all').score, 300); assert.equal(row(db, 'day').score, 0);
});
test('nobody deletes', () => { const db = server(); play(db); for (const p of ['boards/all/s/ann', 'tickets/ann']) assert.equal(db.remove('ann', p), false); });
test('reading: 100 rows at most, and nothing else', () => {
  const db = server(); play(db); for (const who of ['bob', null]) { assert.equal(db.list(who, 'boards/all/s', 100).rows.length, 1); for (const n of [101, 100000, undefined]) assert.equal(db.list(who, 'boards/all/s', n).ok, false); }
  for (const c of ['tickets', 'bans', 'boards', 'settings']) assert.equal(db.list('ann', c, 10).ok, false); for (const p of ['bans/ann', 'other/x', 'boards/all']) assert.equal(db.get('ann', p).ok, false);
  assert.equal(db.get('bob', 'boards/all/s/ann').ok, false);
});
test('everything else is closed for writing', () => { for (const path of ['bans/bob', 'boards/all', 'other/x', 'boards/all/s/ann/more/x']) no(server().commit('ann', [{ path, data: { a: 1 } }]), path); });
test('bans: a player, or a name however it is typed', () => {
  let db = ready(); db.docs.set('bans/ann', {}); no(publish(db, 'Somebody'));
  db = ready(); db.docs.set('bans/kevin', {}); for (const n of ['Kevin', 'K.e.v.i.n', 'KÉVIN!!']) no(publish(db, n), n); yes(publish(db, 'Kelvin'));
});
test('two tabs with one player: only the newest ticket counts', () => { const db = begun(); yes(start(db)); no(hand(db), 'the clock started again'); });
test('cost: far enough below the limit of 1,000 expressions, 20 documents', () => {
  const db = server(); start(db, 'ann', 6); db.time += 3 * MIN; yes(hand(db, STRIKES, 48)); assert.ok(db.stats.expressions < 700, `game ${db.stats.expressions}`);
  yes(publish(db, 'Søren Łukasz Zoë')); assert.ok(db.stats.expressions < 700 && db.stats.documents <= 10, `publish ${JSON.stringify(db.stats)}`);
});
test('five names per player, each with its own row', () => {
  const db = server(), at = i => db.data(`boards/all/s/${S.rowId('ann', i)}`);
  for (let i = 0; i < S.NAMES; i++) { start(db); db.time += 3 * MIN; yes(hand(db, i % 2 ? FIVES : OPEN)); yes(publish(db, 'Name ' + i, { ticket: i ? { s: i } : {}, rowOwner: S.rowId('ann', i) })); }
  for (let i = 0; i < S.NAMES; i++) assert.deepEqual([at(i).name, at(i).score], ['Name ' + i, i % 2 ? 150 : 70]);
  for (const s of [S.NAMES, 9, 0, -1, 1.5, '1', null, new Float(1)]) no(publish(ready(), 'Ann', { ticket: { s }, rowOwner: 'ann_' + s }), String(s));
  no(play(db, { frames: OPEN }), 'a lower score on the first row'); assert.ok(db.stats.expressions < 700, String(db.stats.expressions));
});
test('one game, one row: not two names with the same game, and not the row of somebody else', () => {
  const T = { s: 1 }; no(publish(ready(), 'Ann', { ticket: T })); no(publish(ready(), 'Ann', { rowOwner: 'ann_1' })); no(publish(ready(), 'Ann', { ticket: T, rowOwner: 'ann_2' })); no(publish(ready(), 'Ann', { ticket: T, rowOwner: 'bob_1' }));
  for (const other of ['ann', 'ann_2']) { const db = ready(), at = NOW, row = { name: 'Ann', score: 70, r: 0, at };
    no(db.commit('ann', [{ path: 'tickets/ann', merge: true, data: { name: 'Ann', at, d: S.dayNumber(db.time), w: S.weekNumber(db.time), s: 1 } }, { path: 'boards/all/s/ann_1', data: row }, { path: 'boards/all/s/' + other, data: row }])); }
  const db = ready(); yes(publish(db, 'Ann', { ticket: T, rowOwner: 'ann_1' })); no(publish(db, 'Bob', { ticket: { s: 2 }, rowOwner: 'ann_2' }), 'the same game again under another name');
  assert.equal(db.get('ann', 'boards/all/s/ann_1').ok, true); assert.equal(db.get('bob', 'boards/all/s/ann_1').ok, false); assert.equal(db.get('ann', 'boards/all/s/ann_5').ok, false); assert.equal(db.get(null, 'boards/all/s/ann_1').ok, false);
});
