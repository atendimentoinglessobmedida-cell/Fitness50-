import test from 'node:test';
import assert from 'node:assert/strict';
import {summarizeEffort, validEffort} from '../src/effortInput.ts';

test('séries legadas continuam válidas e a proposta usa o esforço mais conservador', () => {
  assert.deepEqual(summarizeEffort([{}, {}]), {});
  assert.deepEqual(summarizeEffort([{rpe: 6, rir: 3}, {}, {rpe: 9, rir: 1}]), {rpe: 9, rir: 1});
  assert.deepEqual([0, 10, -1, 11, 7.5, '8', NaN].map(validEffort), [true, true, false, false, false, false, false]);
});
