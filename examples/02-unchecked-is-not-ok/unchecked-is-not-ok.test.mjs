import test from 'node:test';
import assert from 'node:assert/strict';
import { naiveReport } from './naive.mjs';
import { robustReport } from './robust.mjs';

const ok = { result: 'supported' };
const bad = { result: 'unsupported' };
const blocked = { result: 'unreachable' }; // source answered 403
const stale = { result: 'unchecked' }; // fixed in the last round, never re-audited

const pieces = [
  { claims: [ok, ok] },
  { claims: [ok] },
  { claims: [bad, ok] },
  { claims: [blocked] },
  { claims: [stale, ok] },
  { claims: [] }, // no sources at all
  { claims: [] },
  { claims: [ok, ok, ok] },
];

test('naive: counts unverifiable and unchecked pieces as clean', () => {
  const r = naiveReport(pieces);
  assert.equal(r.clean, 7); // only the one with an unsupported claim is excluded
  assert.equal(r.cleanPct, 88);
});

test('robust: same data, honest numbers and a named denominator', () => {
  const r = robustReport(pieces);
  assert.deepEqual(
    { clean: r.clean, failed: r.failed, unverifiable: r.unverifiable, unchecked: r.unchecked },
    { clean: 3, failed: 1, unverifiable: 3, unchecked: 1 },
  );
  assert.equal(r.cleanPct, 38);
  assert.match(r.summary, /3\/8 verified clean/);
});

test('mutation: adding a piece with no sources must NOT improve the robust score', () => {
  const before = robustReport(pieces);
  const after = robustReport([...pieces, { claims: [] }]);
  assert.equal(after.clean, before.clean);
  assert.equal(after.unverifiable, before.unverifiable + 1);
  // the naive report is fooled: its clean count goes up
  assert.equal(naiveReport([...pieces, { claims: [] }]).clean, naiveReport(pieces).clean + 1);
});

test('mutation: a blocked source never turns into a pass', () => {
  const r = robustReport([{ claims: [ok, blocked] }]);
  assert.equal(r.clean, 0);
  assert.equal(r.unverifiable, 1);
});

test('robust: zero checks is an error, not a green', () => {
  assert.throws(() => robustReport([]), /0\/0 is not a pass/);
});
