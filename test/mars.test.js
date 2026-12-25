import test from 'node:test';
import assert from 'node:assert/strict';
import { msd, season, sol } from '../build/mars.js';

test('the check date in the requirements', () => {
  const at = '2000-01-06T00:00:00Z', { ls, my } = season(at);
  assert.equal(msd(at).toFixed(1), '44796.0'); assert.equal(ls.toFixed(1), '277.2'); assert.equal(my, 24);
});
test('Martian years begin on their known dates', () => {
  for (const [day, year] of [['1955-04-11', 1], ['1998-07-14', 24], ['2000-05-31', 25], ['2021-02-07', 36], ['2022-12-26', 37], ['2024-11-12', 38], ['2026-09-30', 39]]) {
    const d = Date.parse(day); assert.equal(season(d - 864e5).my, year - 1, `before ${day}`); assert.equal(season(d + 2 * 864e5).my, year, `after ${day}`);
  }
});
test('solar longitude stays between 0 and 360 and moves forward', () => { let last = null; for (let d = Date.parse('1990-01-01'); d < Date.parse('2060-01-01'); d += 7 * 864e5) { const { ls, my } = season(d); assert.ok(ls >= 0 && ls < 360); if (last) assert.ok(my * 360 + ls > last); last = my * 360 + ls; } });
test('sols count from the first entry', () => {
  const first = '2026-12-26T18:30:00+05:30'; assert.equal(sol(first, first), 1);
  const start = Date.parse(first), solMs = 1.0274912517 * 864e5; for (const n of [1, 10, 668]) assert.equal(sol(start + n * solMs, first), n + 1);
  assert.ok(sol(start - 2 * solMs, first) < 1);
});
test('the UTC offset is respected', () => assert.equal(msd('2026-12-26T18:30:00+05:30'), msd('2026-12-26T13:00:00Z')));
