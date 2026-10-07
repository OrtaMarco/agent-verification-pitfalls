import test from 'node:test';
import assert from 'node:assert/strict';
import { makeTracker } from './tracker.mjs';
import { closeOldRows } from './naive.mjs';
import { closeOldRowsVerified } from './robust.mjs';

test('naive: reports "0 failures" while rows are still open', () => {
  const tracker = makeTracker();
  const report = closeOldRows(tracker);
  assert.equal(report.failures, 0);
  // the script looks perfect...
  assert.ok(report.closed > 0);
  // ...and the state says otherwise: the unstable pagination skipped rows
  assert.ok(tracker.openIds().length > 0, 'expected leftovers from the unstable listing');
});

test('robust: the same run is judged incomplete from a re-read of the state', () => {
  const tracker = makeTracker();
  const result = closeOldRowsVerified(tracker);
  assert.equal(result.verdict, 'incomplete');
  assert.ok(result.remainingOpen.length > 0);
  // the enumeration itself shows the smell: duplicates and/or gaps vs. the declared total
  assert.notEqual(result.enumeration.uniqueRows, result.enumeration.declaredTotal);
});

test('mutation: with a stable listing the robust check passes (it is not just always red)', () => {
  const tracker = makeTracker({ stable: true });
  const result = closeOldRowsVerified(tracker);
  assert.equal(result.verdict, 'complete');
  assert.deepEqual(result.remainingOpen, []);
});

test('mutation: a silently skipped close is caught even though nothing threw', () => {
  const tracker = makeTracker({ stable: true });
  const realClose = tracker.close;
  tracker.close = (id) => {
    if (id === 5) return; // swallowed write: no exception, no effect
    realClose(id);
  };
  const result = closeOldRowsVerified(tracker);
  assert.equal(result.verdict, 'incomplete');
  assert.deepEqual(result.remainingOpen, [5]);
});
