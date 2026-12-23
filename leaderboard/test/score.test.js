import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../shared/score.js';
import { STRIKES, FIVES, GUTTER, OPEN } from './helpers.js';

const nine = f => [...Array(9)].map(() => [0, 0]).concat([f]);
test('known games', () => {
  assert.equal(S.scoreFrames(STRIKES), 300); assert.equal(S.scoreFrames(FIVES), 150); assert.equal(S.scoreFrames(GUTTER), 0); assert.equal(S.scoreFrames(OPEN), 70);
  assert.equal(S.scoreFrames([[10], [7, 3], [9, 0], [10], [0, 8], [8, 2], [0, 6], [10], [10], [10, 8, 1]]), 167);   // the textbook example
  assert.equal(S.scoreFrames(nine([10, 3, 7])), 20); assert.equal(S.scoreFrames([...STRIKES.slice(0, 9), [9, 0]]), 267);
});
test('frames that can happen', () => { for (const f of [STRIKES, FIVES, GUTTER, OPEN, nine([10, 10, 3]), nine([10, 3, 7]), nine([0, 10, 10]), nine([9, 0])]) assert.equal(S.validateFrames(f).ok, true); });
test('frames that cannot', () => {
  const first = f => [f, ...GUTTER.slice(1)];
  for (const f of [null, undefined, 'x', {}, [], GUTTER.slice(1), [...GUTTER, [0, 0]], first([10, 0]), first([5]), first([6, 5]), first([0, 0, 0]), first([]), first([-1, 0]), first([11]), first([1.5, 0]), first(['5', 0]),
    first([NaN, 0]), first(null), first([, 1]), nine([10, 5]), nine([10, 5, 6]), nine([5, 5]), nine([5, 4, 1]), nine([5, 6, 1]), nine([10]), nine([10, 10, 11]), nine([10, 10, 10, 10])]) assert.equal(S.validateFrames(f).ok, false, JSON.stringify(f));
});
test('packed rolls are always 21 numbers', () => { for (const f of [STRIKES, FIVES, OPEN]) assert.equal(S.packRolls(f).length, 21); assert.deepEqual(S.packRolls(STRIKES).slice(-5), [10, 0, 10, 10, 10]); });
test('bonus per rival', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 40].map(S.eventCount), [3, 3, 4, 4, 5, 5, 6, 6, 6]);
  assert.deepEqual([0, 2, 4, 6, 9999].map(S.maxBonus), [29, 36, 41, 48, 48]);          // for example 8+5+3, 8 again for the double, 5 for the cool one
  for (const b of [0, 3, 5, 8, 16, 29]) assert.ok(S.validBonus(b, 0), String(b));
  for (const b of [1, 2, 4, 7, 28, 30, -3, 5.5, NaN, '5', null, 9999999]) assert.ok(!S.validBonus(b, 0), String(b));
  assert.ok(!S.validBonus(0, -1) && !S.validBonus(0, 1.5) && !S.validBonus(0, 10000));
});
test('board keys: UTC days, weeks from Monday, over the new year and the clock change', () => {
  const at = (...a) => Date.UTC(...a), ids = (...a) => S.boardIds(at(...a));
  assert.notEqual(ids(2026, 11, 23, 23, 59, 59).day, ids(2026, 11, 24).day);
  assert.equal(ids(2026, 11, 28).week, ids(2027, 0, 3, 23, 59).week);                  // Monday 28 December to Sunday 3 January
  assert.notEqual(ids(2027, 0, 3, 23, 59).week, ids(2027, 0, 4).week);
  assert.equal(ids(1970, 0, 5).week, 'week_1'); assert.equal(ids(1970, 0, 4).week, 'week_0'); assert.equal(ids(1970, 0, 2).day, 'day_1');
  for (const [a, b] of [[at(2026, 2, 29), at(2026, 2, 30)], [at(2026, 9, 25), at(2026, 9, 26)]]) assert.equal(S.dayNumber(b) - S.dayNumber(a), 1);
  const amsterdam = new Date('2026-07-01T01:59:00+02:00').getTime(); assert.equal(S.dayNumber(amsterdam), S.dayNumber(at(2026, 5, 30)));   // new day at 02:00 in summer
});
