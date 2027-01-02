import test from 'node:test';
import assert from 'node:assert/strict';
import { checkHrv } from '../src/lib/hrvChecker.js';

test('HRV checker compares a reading with the right study group', () => {
  assert.deepEqual(checkHrv('44', '30'), { age: 44, hrv: 30, group: '35–44', ageInStudy: true, women: 45, men: 45, low: 25, high: 66, position: 'within' });
  assert.equal(checkHrv(45, 30).group, '45–54');
  assert.equal(checkHrv(44, 16).position, 'below');
  assert.equal(checkHrv(70, 60).position, 'above');
  assert.equal(checkHrv(44, 25).position, 'within');
  assert.equal(checkHrv(44, 66).position, 'within');
});

test('HRV checker uses the RMSSD figures for RMSSD readings', () => {
  const r = checkHrv(30, 62, 'rmssd');
  assert.deepEqual([r.women, r.men, r.low, r.high, r.position], [43, 40, 20, 66, 'within']);
});

test('HRV checker flags ages the study did not include', () => {
  assert.deepEqual([checkHrv(20, 60).group, checkHrv(20, 60).ageInStudy], ['25–34', false]);
  assert.deepEqual([checkHrv(80, 20).group, checkHrv(80, 20).ageInStudy], ['65–74', false]);
  assert.equal(checkHrv(74, 20).ageInStudy, true);
});

test('HRV checker rejects missing and impossible values', () => {
  for (const age of ['', '17', '111', '40.5', 'abc']) assert.equal(checkHrv(age, 30).error, 'age');
  for (const hrv of ['', '0', '-5', '301', 'abc']) assert.equal(checkHrv(40, hrv).error, 'hrv');
});
