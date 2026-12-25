import test from 'node:test';
import assert from 'node:assert/strict';
import { createLeaderboard, explain } from '../web/leaderboard.js';
import * as real from '../web/leaderboard.js';
import { HOUSE } from '../web/house.js';
import { S, MIN, STRIKES, FIVES, OPEN, server, play, fakeSdk, fakeStorage } from './helpers.js';

const firebase = { apiKey: 'test', projectId: 'test' };
function setup({ db = server(), skew = 0, storage = fakeStorage(), wait = 300, giveUp = 600, uid = 'ann' } = {}) {
  const net = fakeSdk(db, { uid }), make = () => createLeaderboard({ config: { firebase }, load: net.load, storage, now: () => db.time + skew, wait, giveUp });
  return { db, net, storage, make, lb: make() };
}
async function match(x, { rival = 0, frames = OPEN, bonus = 0, name = 'Ann' } = {}) { const b = await x.lb.begin(rival); x.db.time += 3 * MIN; for (let i = 0; i < 12; i++) x.lb.mark(); return { b, s: await x.lb.submit({ name, frames, bonus }) }; }
const real_ = r => r.rows.filter(q => !q.house);

test('switched off without settings: no loading, no errors, regulars on the board, personal best works', async () => {
  let loads = 0; const lb = createLeaderboard({ config: { firebase: null }, load: async () => { loads++; }, storage: fakeStorage() });
  assert.equal(lb.enabled(), false); assert.deepEqual(await lb.begin(3), { ok: false, reason: 'off' }); lb.mark();
  assert.equal(lb.finish({ frames: OPEN, bonus: 5 }).score, 75); assert.equal(lb.best().score, 75); assert.equal((await lb.submit({ name: 'Ann', frames: OPEN })).reason, 'off'); assert.equal((await lb.retry()).reason, 'off');
  assert.equal((await lb.board('day')).rows.length, HOUSE.length); assert.equal(loads, 0); assert.equal(real.enabled(), true);
});
test('a normal match, three boards, rank and best', async () => {
  const x = setup(); play(x.db, { uid: 'zed', frames: STRIKES, name: 'Zed' }); const { b, s } = await match(x, { frames: FIVES, bonus: 8 });
  assert.equal(b.ok, true); assert.equal(s.ok, true); assert.deepEqual(s.best.all, { score: 158, rank: 2, improved: true }); assert.deepEqual(s.best.day, { score: 158, rank: 2, improved: true });
  const all = await x.lb.board('all'); assert.deepEqual(real_(all).map(r => [r.name, r.rank, r.me]), [['Zed', 1, false], ['Ann', 2, true]]);
  assert.deepEqual(all.rows.slice(0, 2).map(r => r.name), ['Zed', 'THE LANDLORD']); assert.equal(x.lb.pending(), null); assert.equal(x.lb.best().score, 158);
});
test('a board view is cached for a minute, also after a reload, and refreshed after a new score', async () => {
  const x = setup(), lists = () => x.net.calls.filter(c => c.startsWith('list')).length;
  await Promise.all([x.lb.board('all'), x.lb.board('all')]); await x.lb.board('all'); await x.make().board('all'); assert.equal(lists(), 1); assert.ok(!x.net.calls.includes('signIn'), 'looking needs no account');
  x.db.time += 61e3; await x.lb.board('all'); assert.equal(lists(), 2); await match(x); assert.equal(real_(await x.lb.board('all')).length, 1); assert.equal(lists(), 3);
});
test('top 100: 130 players, 100 rows, best first, equal scores share a rank', async () => {
  const x = setup(); for (let i = 0; i < 130; i++) { const a = i % 10, frames = [[a, 0], ...OPEN.slice(1)]; x.db.docs.set(`boards/all/s/p${i}`, { name: 'P' + i, score: S.scoreFrames(frames) + i, r: 0, at: 1 }); }
  const rows = real_(await x.lb.board('all')); assert.equal(rows.length, 100); for (let i = 1; i < 100; i++) assert.ok(rows[i - 1].score >= rows[i].score && rows[i - 1].rank <= rows[i].rank);
  const { s } = await match(x, { frames: S.packRolls(OPEN) && [...OPEN.slice(0, 9), [0, 0]] }); assert.equal(s.ok, true); assert.equal(s.best.all.rank, null); assert.equal(s.best.day.rank, 1);
});
test('a lower score keeps the old one', async () => { const x = setup(); await match(x, { frames: FIVES }); const { s } = await match(x, { frames: OPEN }); assert.equal(s.ok, true); assert.deepEqual(s.best.all, { score: 150, rank: 1, improved: false }); assert.equal(x.lb.best().score, 150); });
test('refused before anything is sent', async () => {
  const x = setup(); await x.lb.begin(0); x.db.time += 3 * MIN; const n = x.net.calls.length;
  assert.deepEqual(await x.lb.submit({ name: 'x', frames: OPEN }), { ok: false, reason: 'name', detail: 'short' }); assert.equal((await x.lb.submit({ name: 'Ann', frames: OPEN, bonus: 999 })).detail, 'bonus');
  assert.equal((await x.lb.submit({ name: 'Ann', frames: [] })).detail, 'frames'); assert.equal((await x.lb.submit()).reason, 'name'); assert.equal((await x.lb.submit(null)).ok, false); assert.equal(x.net.calls.length, n);
  assert.equal((await setup().lb.submit({ name: 'Ann', frames: OPEN })).detail, 'no-match');
});
test('a banned name: choose another one, the game is not lost', async () => {
  const x = setup(); x.db.docs.set('bans/kelvin', {}); const { s } = await match(x, { name: 'Kelvin' }); assert.deepEqual(s, { ok: false, reason: 'name', detail: 'server' }); assert.equal(x.lb.pending(), null);
  assert.equal((await x.lb.submit({ name: 'Bob', frames: OPEN })).ok, true);
});
for (const [mode, reason] of [['offline', 'offline'], ['blocked', 'offline'], ['hang', 'slow'], ['closed', 'closed']]) test(`service ${mode}: the game goes on`, async () => {
  const x = setup({ wait: 40, giveUp: 60 }); x.net.mode = mode; const { b, s } = await match(x); assert.equal(b.reason, reason); assert.equal(s.ok, false); assert.equal(s.reason, reason); const r = await x.lb.board('all');
  assert.equal(r.reason, reason); assert.equal(r.rows.length, HOUSE.length); assert.ok(explain(r).length > 5); assert.equal(x.lb.best().score, 70);
});
test('connection lost at the end: kept, sent later, also after a reload', async () => {
  const x = setup(); await x.lb.begin(2); x.db.time += 3 * MIN; x.net.mode = 'offline'; const s = await x.lb.submit({ name: 'Ann', frames: FIVES, bonus: 8 }); assert.deepEqual(s, { ok: false, reason: 'offline', kept: true });
  assert.equal(x.lb.pending().score, 158); assert.equal((await x.lb.retry()).kept, true); x.net.mode = 'ok'; x.net.user = null; const again = x.make(); assert.equal((await again.retry()).ok, true); assert.equal(again.pending(), null); assert.equal((await again.retry()).reason, 'none');
});
for (const step of ['update', 'batch']) test(`the answer to "${step}" gets lost: the retry does not send twice`, async () => {
  const x = setup(); await x.lb.begin(0); x.db.time += 3 * MIN; x.net.failAfter = step; assert.equal((await x.lb.submit({ name: 'Ann', frames: OPEN })).kept, true);
  const r = await x.lb.retry(); assert.equal(r.ok, true); assert.equal(r.best.all.score, 70); assert.equal(x.net.calls.filter(c => c === step).length, 1);
});
test('a waiting score goes first when the next match starts, and expires after three hours', async () => {
  const x = setup(); await x.lb.begin(0); x.db.time += 3 * MIN; x.net.mode = 'offline'; await x.lb.submit({ name: 'Ann', frames: FIVES }); assert.equal((await x.lb.begin(1)).reason, 'offline'); assert.equal(x.lb.pending().score, 150);
  x.net.mode = 'ok'; assert.equal((await x.lb.begin(1)).ok, true); assert.equal(x.lb.pending(), null); assert.equal(x.db.data('boards/all/s/ann').score, 150);
  x.db.time += 3 * MIN; x.net.mode = 'offline'; await x.lb.submit({ name: 'Ann', frames: STRIKES }); x.db.time += 181 * MIN; x.net.mode = 'ok'; assert.equal(x.lb.pending(), null); assert.equal((await x.lb.retry()).detail, 'expired');
});
test('start failed, connection back at the first throw', async () => { const x = setup(); x.net.mode = 'offline'; await x.lb.begin(0); x.net.mode = 'ok'; x.lb.mark(); await new Promise(r => setTimeout(r, 20)); x.db.time += 3 * MIN; assert.equal((await x.lb.submit({ name: 'Ann', frames: OPEN })).ok, true); });
test('a wrong clock on the device does not matter', async () => { for (const skew of [-40 * MIN, 25 * MIN]) { const { s } = await match(setup({ skew })); assert.equal(s.ok, true); } });
test('midnight between looking and sending', async () => {
  const x = setup(); x.db.time = Date.UTC(2026, 11, 28) - 3 * MIN - 5; await x.lb.begin(0); x.db.time += 3 * MIN; const commit = x.db.commit.bind(x.db); let n = 0;
  x.db.commit = (u, ops) => { if (ops.length > 1 && !n++) x.db.time += 10; return commit(u, ops); }; const s = await x.lb.submit({ name: 'Ann', frames: OPEN }); assert.equal(s.ok, true); assert.ok(x.db.data(`boards/${S.boardIds(x.db.time).week}/s/ann`));
});
test('a newer match in another tab', async () => { const x = setup(); await x.lb.begin(0); x.db.time += 3 * MIN; const tab = x.make(); await tab.begin(0); assert.equal((await x.lb.submit({ name: 'Ann', frames: OPEN })).detail, 'expired'); });
test('storage blocked or damaged', async () => {
  const boom = () => { throw new Error('SecurityError'); }; const { s } = await match(setup({ storage: { getItem: boom, setItem: boom, removeItem: boom } })); assert.equal(s.ok, true);
  for (const junk of ['{', '7', '"x"', '{}', '[]', 'null', '{"list":5}']) { const storage = fakeStorage(); for (const k of ['best', 'me', 'pending', 'boards', 'board-all']) storage.setItem('gf-lb-' + k, junk); const x = setup({ storage }); assert.equal((await x.lb.board('all')).rows.length, HOUSE.length, junk); x.lb.best(); x.lb.pending(); assert.equal((await match(x)).s.ok, true, junk); }
});
test('regulars and sharing', () => {
  assert.equal(HOUSE.length, 9); for (const h of HOUSE) assert.ok(h.house && h.note.length <= 40 && h.rank === null); assert.equal(HOUSE.find(h => h.name === 'KEVIN').score, 83); assert.deepEqual([HOUSE.at(-1).name, HOUSE.at(-1).score, HOUSE.at(-1).note], ['THE CHAIR', 0, 'was in the way']);
  assert.match(real.shareText({ score: 187, rival: 4 }), /187 against OIL SLICK RICK .*https:\/\/remcoconsten\.github\.io\/GutterFunk\//); assert.match(real.shareText({ score: 90, rival: 8 }), /KEVIN/); assert.ok(real.shareText());
});
test('a phone that goes round the table: every name its own row, best game per name', async () => {
  const x = setup(), rows = async () => real_(await x.lb.board('all')).map(r => [r.name, r.score, r.me]);
  assert.equal((await match(x, { name: 'Remco', frames: STRIKES })).s.ok, true); const { s } = await match(x, { name: 'Mum', frames: OPEN }); assert.deepEqual(s.best.all, { score: 70, rank: 2, improved: true });
  assert.deepEqual(await rows(), [['Remco', 300, true], ['Mum', 70, true]]); await match(x, { name: 'mum', frames: FIVES }); await match(x, { name: 'REMCO', frames: OPEN });
  assert.deepEqual(await rows(), [['Remco', 300, true], ['mum', 150, true]]); for (const n of ['Three', 'Four', 'Five']) assert.equal((await match(x, { name: n })).s.ok, true);
  assert.deepEqual((await match(x, { name: 'Six' })).s, { ok: false, reason: 'name', detail: 'full' }); assert.ok(explain({ reason: 'name', detail: 'full' }).includes('5')); assert.equal((await x.lb.submit({ name: 'Mum', frames: STRIKES })).ok, true);
  assert.equal(x.lb.names().length, 5); assert.equal((await rows()).length, 5);
});
test('a name of somebody else gets a number, and keeps it', async () => {
  const x = setup(); play(x.db, { uid: 'zed', name: 'Jan' }); play(x.db, { uid: 'yan', name: 'JAN 2' }); await x.lb.prepare(); assert.deepEqual([x.lb.place('jan').name, x.lb.place('jan').taken], ['jan 3', true]); assert.equal(x.lb.place('Janna').taken, false);
  const { s } = await match(x, { name: 'jan' }); assert.equal(s.name, 'jan 3'); assert.deepEqual([x.lb.place('Jan').name, x.lb.place('Jan').slot, x.lb.place('jan 3').slot], ['jan 3', 0, 0]); await match(x, { name: 'JAN', frames: STRIKES });
  assert.deepEqual(real_(await x.lb.board('all')).map(r => [r.name, r.score]), [['jan 3', 300], ['Jan', 70], ['JAN 2', 70]]); assert.equal(x.lb.place('Kevin').name, 'Kevin 2');
  play(x.db, { uid: 'wil', name: 'SIXTEEN LETTERS!' }); x.db.time += 61e3; await x.lb.prepare(); const long = x.lb.place('Sixteen Letters!'); assert.equal(long.name, 'Sixteen Letter 2'); assert.equal((await match(x, { name: 'Sixteen Letters!' })).s.ok, true);
});
test('somebody who was on the board before names had their own row', async () => {
  const x = setup(); await match(x, { name: 'Remco', frames: FIVES }); x.storage.removeItem('gf-lb-names'); const y = { ...x, lb: x.make() }; await y.lb.prepare(); assert.deepEqual(y.lb.names(), ['Remco']);
  await match(y, { name: 'BadB' }); assert.deepEqual(real_(await y.lb.board('all')).map(r => [r.name, r.score]), [['Remco', 150], ['BadB', 70]]);
  x.storage.removeItem('gf-lb-names'); const z = { ...x, lb: x.make() }; assert.equal((await match(z, { name: 'Third' })).s.ok, true, 'also without the question first'); assert.equal(z.db.data('boards/all/s/ann').name, 'Remco');
});
test('a waiting score keeps its name and its row', async () => {
  const x = setup(); await match(x, { name: 'Remco' }); await x.lb.begin(0); x.db.time += 3 * MIN; x.net.mode = 'offline'; assert.equal((await x.lb.submit({ name: 'Mum', frames: FIVES })).kept, true); assert.deepEqual(x.lb.names(), ['Remco']);
  x.net.mode = 'ok'; assert.equal((await x.lb.retry()).ok, true); assert.deepEqual(x.lb.names(), ['Remco', 'Mum']); assert.equal(x.db.data('boards/all/s/ann_1').name, 'Mum');
});
test('the answer got lost and the player types another name: the game stays where it is', async () => {
  const x = setup(); await match(x, { name: 'Remco' }); await x.lb.begin(0); x.db.time += 3 * MIN; x.net.failAfter = 'batch'; await x.lb.submit({ name: 'Mum', frames: FIVES }); const s = await x.lb.submit({ name: 'Dad', frames: FIVES });
  assert.deepEqual([s.ok, s.name, s.best.all.score], [true, 'Mum', 150]); assert.deepEqual(x.lb.names(), ['Remco', 'Mum']); assert.equal(real_(await x.lb.board('all')).length, 2);
});
